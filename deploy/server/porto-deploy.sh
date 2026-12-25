#!/usr/bin/env bash
# One deploy cycle: pull the released image, test it, swap, or keep the old one.
set -euo pipefail

SITE_NAME="${SITE_NAME:-moreno-portfolio}"
SITE_PORT="${SITE_PORT:-8080}"
CANDIDATE_PORT="${CANDIDATE_PORT:-18081}"
STATE_DIR="${STATE_DIR:-$HOME/moreno-portfolio/state}"
RETRY_DELAY="${RETRY_DELAY:-1}"

PREVIOUS_NAME="$SITE_NAME-previous"
CANDIDATE_NAME="$SITE_NAME-candidate"

log() { echo "porto-deploy: $*"; }
record() { echo "$(date -Is) $1 $2" >>"$STATE_DIR/history.log"; }
mark_failed() {
  echo "$1" >"$STATE_DIR/failed-id"
  record failed "$1"
}

image_id() { docker image inspect "$1" --format '{{.Id}}' 2>/dev/null || true; }
container_image() { docker container inspect "$1" --format '{{.Image}}' 2>/dev/null || true; }
exists() { docker container inspect "$1" >/dev/null 2>&1; }
remove_container() { docker rm -f "$1" >/dev/null 2>&1 || true; }

check_http() { # port
  local try
  for try in 1 2 3 4 5 6 7 8 9 10; do
    curl -fsS --max-time 5 -o /dev/null "http://127.0.0.1:$1/" && return 0
    [ "$try" = 10 ] || sleep "$RETRY_DELAY"
  done
  return 1
}

run_site() { # name host-port image-id [extra flags...]
  local name="$1" port="$2" image="$3"
  shift 3
  docker run -d --name "$name" \
    --memory 128m --memory-swap 128m \
    --log-driver json-file --log-opt max-size=10m --log-opt max-file=3 \
    -p "127.0.0.1:$port:8080" "$@" "$image" >/dev/null
}

restore_previous() {
  remove_container "$SITE_NAME"
  exists "$PREVIOUS_NAME" || return 0
  # Start before renaming: if this is interrupted, "-previous" is still there
  # and the next run finishes the job.
  docker start "$PREVIOUS_NAME" >/dev/null
  docker rename "$PREVIOUS_NAME" "$SITE_NAME"
}

# The new version is serving: keep one rollback image and drop what it replaced.
finish() { # new-image-id
  local new="$1" old older failed
  old="$(container_image "$PREVIOUS_NAME")"
  older="$(image_id "$IMAGE_REPO:previous")"
  failed="$(cat "$STATE_DIR/failed-id" 2>/dev/null || true)"
  if [ -n "$old" ] && [ "$old" != "$new" ]; then
    docker tag "$old" "$IMAGE_REPO:previous"
  else
    older=''
  fi
  docker tag "$new" "$IMAGE_REPO:current"
  remove_container "$PREVIOUS_NAME"
  # Never forced: an image that is still tagged or in use stays.
  for stale in "$older" "$failed"; do
    if [ -n "$stale" ] && [ "$stale" != "$new" ] && [ "$stale" != "$old" ]; then
      docker image rm "$stale" >/dev/null 2>&1 || true
    fi
  done
  record deployed "$new"
  log "deployed $new"
}

# Clean up after a run that was interrupted, so the site is never left down.
recover() {
  remove_container "$CANDIDATE_NAME"
  exists "$PREVIOUS_NAME" || return 0
  if exists "$SITE_NAME" && check_http "$SITE_PORT"; then
    finish "$(container_image "$SITE_NAME")"
  else
    restore_previous
    record recovered "$(container_image "$SITE_NAME")"
    log "recovered the previous version"
  fi
}

swap() { # new-image-id
  local new="$1"
  if exists "$SITE_NAME"; then
    docker rename "$SITE_NAME" "$PREVIOUS_NAME"
    docker stop "$PREVIOUS_NAME" >/dev/null
  fi
  if ! run_site "$SITE_NAME" "$SITE_PORT" "$new" --restart unless-stopped; then
    restore_previous
    log "could not start the new version"
    return 1
  fi
  if ! check_http "$SITE_PORT"; then
    mark_failed "$new"
    restore_previous
    log "new version failed after the swap, rolled back"
    return 1
  fi
  finish "$new"
}

main() {
  local new
  if [ -z "${IMAGE_REPO:-}" ]; then
    log "IMAGE_REPO is not set"
    return 1
  fi
  mkdir -p "$STATE_DIR"
  exec 9>"$STATE_DIR/lock"
  flock -n 9 || return 0

  recover

  if ! docker pull "$IMAGE_REPO:main" >/dev/null; then
    log "pull failed, the site is unchanged"
    return 1
  fi
  new="$(image_id "$IMAGE_REPO:main")"
  [ -n "$new" ] || return 1
  [ "$new" != "$(container_image "$SITE_NAME")" ] || return 0
  [ "$new" != "$(cat "$STATE_DIR/failed-id" 2>/dev/null || true)" ] || return 0

  if [ "$(docker image inspect "$new" --format '{{.Architecture}}')" != arm64 ]; then
    mark_failed "$new"
    log "image is not arm64"
    return 1
  fi
  if ! run_site "$CANDIDATE_NAME" "$CANDIDATE_PORT" "$new"; then
    remove_container "$CANDIDATE_NAME"
    log "could not start the candidate"
    return 1
  fi
  if ! check_http "$CANDIDATE_PORT"; then
    remove_container "$CANDIDATE_NAME"
    mark_failed "$new"
    log "candidate failed, the site is unchanged"
    return 1
  fi
  remove_container "$CANDIDATE_NAME"
  swap "$new"
}

main "$@"
