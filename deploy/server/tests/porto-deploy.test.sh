#!/usr/bin/env bash
# Tests for porto-deploy.sh with stand-ins for docker, curl, and flock.
# A container is a directory with its image ID, port, and running state.
set -u

SCRIPT="$(cd "$(dirname "$0")/.." && pwd)/porto-deploy.sh"
ROOT="$(mktemp -d)"
trap 'rm -rf "$ROOT"' EXIT
mkdir "$ROOT/bin"

cat >"$ROOT/bin/docker" <<'MOCK'
#!/usr/bin/env bash
M="$MOCK"
echo "$*" >>"$M/calls.log"
ref_file() { echo "$M/refs/$(echo "$1" | tr '/:' '__')"; }
image_id() {
  if [ -f "$M/images/$1" ]; then echo "$1"; else cat "$(ref_file "$1")" 2>/dev/null; fi
}
case "$1" in
  pull)
    [ -f "$M/pull-fails" ] && exit 1
    cp "$M/registry" "$(ref_file "$2")" ;;
  image)
    case "$2" in
      inspect)
        id="$(image_id "$3")"; [ -n "$id" ] || exit 1
        case "$5" in *Architecture*) cat "$M/images/$id" ;; *) echo "$id" ;; esac ;;
      rm) exit 0 ;;
    esac ;;
  container)
    c="$M/containers/$3"; [ -d "$c" ] || exit 1
    case "${5:-}" in
      *Running*) cat "$c/running" ;;
      *) cat "$c/image" ;;
    esac ;;
  run)
    name=''; port=''; prev=''; last=''
    for a in "$@"; do
      [ "$prev" = --name ] && name="$a"
      [ "$prev" = -p ] && port="$(echo "$a" | cut -d: -f2)"
      prev="$a"; last="$a"
    done
    [ -f "$M/run-fails/$name" ] && exit 1
    [ -d "$M/containers/$name" ] && exit 1
    mkdir "$M/containers/$name"
    echo "$last" >"$M/containers/$name/image"
    echo "$port" >"$M/containers/$name/port"
    echo true >"$M/containers/$name/running" ;;
  rename) [ -d "$M/containers/$2" ] && mv "$M/containers/$2" "$M/containers/$3" ;;
  stop) [ -d "$M/containers/$2" ] && echo false >"$M/containers/$2/running" ;;
  start) [ -f "$M/start-fails-once" ] && { rm "$M/start-fails-once"; exit 1; }
    [ -d "$M/containers/$2" ] && echo true >"$M/containers/$2/running" ;;
  rm) rm -rf "$M/containers/${*: -1}" ;;
  tag) id="$(image_id "$2")"; [ -n "$id" ] && echo "$id" >"$(ref_file "$3")" ;;
  *) exit 2 ;;
esac
MOCK

cat >"$ROOT/bin/curl" <<'MOCK'
#!/usr/bin/env bash
url="${*: -1}"
port="$(echo "$url" | sed 's#.*127\.0\.0\.1:\([0-9]*\).*#\1#')"
for c in "$MOCK"/containers/*; do
  [ -d "$c" ] || continue
  [ "$(cat "$c/port")" = "$port" ] || continue
  [ "$(cat "$c/running")" = true ] || continue
  [ -f "$MOCK/unhealthy/$(cat "$c/image")-$port" ] && exit 22
  exit 0
done
exit 7
MOCK

printf '#!/usr/bin/env bash\n[ ! -f "$MOCK/locked" ]\n' >"$ROOT/bin/flock"
chmod +x "$ROOT"/bin/*

REPO=ghcr.io/owner/site
PROD=moreno-portfolio
PREV=moreno-portfolio-previous
CAND=moreno-portfolio-candidate

# --- helpers ---------------------------------------------------------------
setup() {
  export MOCK="$ROOT/$1"
  mkdir -p "$MOCK"/{images,refs,containers,unhealthy,run-fails,state}
  : >"$MOCK/calls.log"
  image old; image new
  echo old >"$MOCK/registry"
  failed=0
}
image() { echo "${2:-arm64}" >"$MOCK/images/$1"; }
publish() { echo "$1" >"$MOCK/registry"; }
container() { # name image port running
  mkdir "$MOCK/containers/$1"
  echo "$2" >"$MOCK/containers/$1/image"
  echo "$3" >"$MOCK/containers/$1/port"
  echo "$4" >"$MOCK/containers/$1/running"
}
ref() { cat "$MOCK/refs/$(echo "$1" | tr '/:' '__')" 2>/dev/null; }
deploy() {
  PATH="$ROOT/bin:$PATH" IMAGE_REPO="${REPO_OVERRIDE-$REPO}" \
    STATE_DIR="$MOCK/state" RETRY_DELAY=0 bash "$SCRIPT" >"$MOCK/out.log" 2>&1
  status=$?
}
fail() { echo "    $1"; failed=1; }
is() { [ "$1" = "$2" ] || fail "${3:-value}: expected '$2', got '$1'"; }
prod_image() { cat "$MOCK/containers/$PROD/image" 2>/dev/null; }
running() { cat "$MOCK/containers/$1/running" 2>/dev/null; }
exists() { [ -d "$MOCK/containers/$1" ]; }
called() { grep -qE -- "$1" "$MOCK/calls.log"; }
not_called() { called "$1" && fail "unexpected docker call: $1"; }
failed_id() { cat "$MOCK/state/failed-id" 2>/dev/null; }

# --- tests -----------------------------------------------------------------
no_change_does_nothing() {
  container $PROD old 8080 true
  deploy
  is "$status" 0 exit
  not_called '^(run|stop|rename) '
  [ -f "$MOCK/state/history.log" ] && fail "history.log written"
}

deploys_new_version() {
  container $PROD old 8080 true
  publish new
  deploy
  is "$status" 0 exit
  is "$(prod_image)" new production
  exists $PREV && fail "previous container left behind"
  exists $CAND && fail "candidate left behind"
  is "$(ref $REPO:current)" new current-tag
  is "$(ref $REPO:previous)" old previous-tag
  line="$(grep -- "--name $PROD " "$MOCK/calls.log")"
  for flag in '--memory 128m' '--memory-swap 128m' '--log-driver json-file' \
    '--log-opt max-size=10m' '--log-opt max-file=3' '--restart unless-stopped' \
    '-p 127.0.0.1:8080:8080'; do
    case "$line" in *"$flag"*) ;; *) fail "production run is missing $flag" ;; esac
  done
  called "^run .*--name $CAND .*-p 127.0.0.1:18081:8080" || fail "candidate port"
}

first_install_without_container() {
  publish new
  deploy
  is "$status" 0 exit
  is "$(prod_image)" new production
}

bad_candidate_keeps_site() {
  container $PROD old 8080 true
  publish new
  touch "$MOCK/unhealthy/new-18081"
  deploy
  is "$status" 1 exit
  is "$(prod_image)" old production
  not_called "^(rename|stop) "
  exists $CAND && fail "candidate left behind"
  is "$(failed_id)" new failed-id
}

wrong_arch_is_rejected() {
  container $PROD old 8080 true
  image x86 amd64
  publish x86
  deploy
  is "$status" 1 exit
  not_called '^run '
  is "$(failed_id)" x86 failed-id
}

rolls_back_after_swap() {
  container $PROD old 8080 true
  publish new
  touch "$MOCK/unhealthy/new-8080"
  deploy
  is "$status" 1 exit
  is "$(prod_image)" old production
  is "$(running $PROD)" true running
  exists $PREV && fail "previous container left behind"
  is "$(failed_id)" new failed-id
}

skips_failed_then_accepts_newer() {
  container $PROD old 8080 true
  publish new
  echo new >"$MOCK/state/failed-id"
  deploy
  is "$status" 0 exit
  not_called '^run '
  image newer
  publish newer
  deploy
  is "$status" 0 second-exit
  is "$(prod_image)" newer production
}

pull_failure_keeps_site() {
  container $PROD old 8080 true
  publish new
  touch "$MOCK/pull-fails"
  deploy
  is "$status" 1 exit
  is "$(prod_image)" old production
  is "$(running $PROD)" true running
  is "$(failed_id)" '' failed-id
}

candidate_start_error_is_retryable() {
  container $PROD old 8080 true
  publish new
  touch "$MOCK/run-fails/$CAND"
  deploy
  is "$status" 1 exit
  is "$(prod_image)" old production
  is "$(failed_id)" '' failed-id
}

recovers_interrupted_swap() {
  container $PREV old 8080 false
  touch "$MOCK/pull-fails"
  deploy
  is "$(prod_image)" old production
  is "$(running $PROD)" true running
  exists $PREV && fail "previous container left behind"
}

owner_stop_is_respected() {
  container $PROD old 8080 false
  deploy
  is "$status" 0 exit
  not_called '^(start|run) '
}

cleanup_only_touches_own_images() {
  container $PROD old 8080 true
  image older; image broken; image unrelated
  echo older >"$MOCK/refs/ghcr.io_owner_site_previous"
  echo broken >"$MOCK/state/failed-id"
  publish new
  deploy
  is "$status" 0 exit
  is "$(grep '^image rm ' "$MOCK/calls.log" | awk '{print $3}' | sort | tr '\n' ' ')" \
    'broken older ' removed-images
  not_called 'prune|--force|^image rm -f'
}

missing_image_repo_fails() {
  REPO_OVERRIDE='' deploy
  is "$status" 1 exit
  is "$(wc -l <"$MOCK/calls.log" | tr -d ' ')" 0 docker-calls
}

honors_name_and_port_overrides() {
  publish new
  SITE_NAME=drill SITE_PORT=28080 CANDIDATE_PORT=28081 deploy
  is "$status" 0 exit
  called '^run .*--name drill-candidate .*-p 127.0.0.1:28081:8080' || fail "candidate override"
  called '^run .*--name drill .*-p 127.0.0.1:28080:8080' || fail "site override"
}

failed_rollback_is_finished_by_next_run() {
  container $PROD old 8080 true
  publish new
  touch "$MOCK/unhealthy/new-8080" "$MOCK/start-fails-once"
  deploy
  is "$status" 1 exit
  is "$(failed_id)" new failed-id
  touch "$MOCK/pull-fails"
  deploy
  is "$(prod_image)" old production
  is "$(running $PROD)" true running
}

TESTS="no_change_does_nothing deploys_new_version first_install_without_container
bad_candidate_keeps_site wrong_arch_is_rejected rolls_back_after_swap
skips_failed_then_accepts_newer pull_failure_keeps_site
candidate_start_error_is_retryable recovers_interrupted_swap
owner_stop_is_respected cleanup_only_touches_own_images
missing_image_repo_fails honors_name_and_port_overrides
failed_rollback_is_finished_by_next_run"

# Each test runs in its own directory, so they can run side by side.
for t in $TESTS; do
  (
    setup "$t"
    "$t"
    if [ "$failed" = 0 ]; then echo "PASS $t"; else echo "FAIL $t"; fi
  ) >"$ROOT/$t.result" &
done
wait

total=0; bad=0
for t in $TESTS; do
  cat "$ROOT/$t.result"
  total=$((total + 1))
  grep -q "^PASS $t" "$ROOT/$t.result" || bad=$((bad + 1))
done
echo "$((total - bad))/$total passed"
[ "$bad" = 0 ]
