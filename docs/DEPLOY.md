# Deployment

The site is static. A release builds a small nginx image for Linux ARM64, and the server pulls it. The server never builds anything.

```text
push to development -> GitHub Actions: check + build, nothing is published
merge into main     -> nothing runs
tag vX.Y.Z on main  -> GitHub Actions: check + build + smoke test -> ARM64 image on GHCR
server, every 5 min -> new image? -> test candidate -> swap -> verify, or keep the old one
```

Commands use placeholders. Keep real host details out of this repository.

## Release

GitHub Actions checks every push to `development`, but not `main`. Run the checks locally first. Set `version` in `package.json` to the new number without the `v` and commit it; the footer shows it, and the release fails if the tag does not match. Then merge `development` into `main` and tag the release:

```sh
pnpm check && pnpm build
git switch main && git merge --ff-only development && git push origin main
git tag vX.Y.Z && git push origin vX.Y.Z
git switch development
```

Only a `vX.Y.Z` tag on a commit that is on `main` publishes. The image goes live within about five minutes after the `publish` job finishes. Use a new number for every release. The server follows the image tag `:main`, which means "latest release".

## Server installation (one-time)

The server needs Docker, and the deploy user must be allowed to run it. From the project directory:

```sh
ssh "$SERVER_HOST" 'mkdir -p ~/moreno-portfolio/bin ~/.config/porto-deploy ~/.config/systemd/user'
scp deploy/server/porto-deploy.sh "$SERVER_HOST:moreno-portfolio/bin/"
scp deploy/server/porto-deploy.service deploy/server/porto-deploy.timer "$SERVER_HOST:.config/systemd/user/"
scp deploy/server/porto-deploy.env.example "$SERVER_HOST:.config/porto-deploy/env"
```

On the server, set the real image name (lowercase) in the env file, then start the timer:

```sh
chmod 0755 ~/moreno-portfolio/bin/porto-deploy.sh
chmod 0600 ~/.config/porto-deploy/env
nano ~/.config/porto-deploy/env
systemctl --user daemon-reload
systemctl --user start porto-deploy.service   # first run, watch it succeed
systemctl --user enable --now porto-deploy.timer
loginctl enable-linger                        # keeps the timer running after logout
```

These files are not updated by a release. After changing them, copy the script and the two unit files again and run `systemctl --user daemon-reload`. Do not copy the example env over the real one.

## Checking it

```sh
systemctl --user list-timers porto-deploy.timer
journalctl _SYSTEMD_USER_UNIT=porto-deploy.service -n 30
cat ~/moreno-portfolio/state/history.log
```

A version that fails its checks is recorded in `~/moreno-portfolio/state/failed-id` and is not retried. There is no notification, so check the history after a release.

## Rollback

Normal: `git revert` the change on `main`, then release it with a new version tag.

Emergency, on the server. Disable the timer first, or it puts the bad version back:

```sh
systemctl --user disable --now porto-deploy.timer
systemctl --user stop porto-deploy.service
. ~/.config/porto-deploy/env
docker rm -f moreno-portfolio
docker run -d --name moreno-portfolio --restart unless-stopped \
  --memory 128m --memory-swap 128m \
  --log-driver json-file --log-opt max-size=10m --log-opt max-file=3 \
  -p 127.0.0.1:8080:8080 "$IMAGE_REPO:previous"
```

After the fixed release is published: `systemctl --user enable --now porto-deploy.timer`.
