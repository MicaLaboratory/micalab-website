#!/bin/bash
# Upload the site to the IONOS webspace over SFTP.
#
#   ./deploy.sh          show what would change, then ask before uploading
#   ./deploy.sh --force  also allow uploading with uncommitted changes
#
# Setup (once):
#   brew install lftp
#   cp .deploy.env.example .deploy.env      # then fill in host, user, path
#   security add-generic-password -s micalab-deploy -a <sftp-user> -w   # prompts for the SFTP password
#   sftp <sftp-user>@<host>                 # connect once to accept the server's host key, then type exit
#
# Uploads new or changed files and deletes server files that are no longer in the
# repo, so the server matches the repo. Excluded paths (below) are never touched.
# Everything is listed in a dry run first; nothing happens until you type y.

set -euo pipefail
cd "$(dirname "$0")"

[ -f .deploy.env ] || { echo "Missing .deploy.env (copy .deploy.env.example and fill it in)"; exit 1; }
source .deploy.env
: "${DEPLOY_HOST:?set DEPLOY_HOST in .deploy.env}"
: "${DEPLOY_USER:?set DEPLOY_USER in .deploy.env}"
: "${DEPLOY_PATH:=/}"

command -v lftp >/dev/null || { echo "lftp not found: brew install lftp"; exit 1; }

if [ "${1:-}" != "--force" ]; then
  if [ -n "$(git status --porcelain)" ]; then
    echo "You have uncommitted changes. Commit them first, or run ./deploy.sh --force"
    git status --short
    exit 1
  fi
fi

LFTP_PASSWORD=$(security find-generic-password -s micalab-deploy -a "$DEPLOY_USER" -w 2>/dev/null) || {
  echo "No password in the keychain. Run: security add-generic-password -s micalab-deploy -a $DEPLOY_USER -w"
  exit 1
}
export LFTP_PASSWORD

# Not part of the live site (quoted for lftp, which parses this string itself)
EXCLUDES=''
for g in .git/ .github/ .claude/ .gitignore .DS_Store '*/.DS_Store' \
         .deploy.env .deploy.env.example deploy.sh CLAUDE.md DESIGN.md \
         slideAssets/ 'mica lab Values.docx' mica_lab_values.md jobs/; do
  EXCLUDES+=" --exclude-glob \"$g\""
done

run_mirror() {
  lftp -c "
    set net:max-retries 6; set net:timeout 20; set net:reconnect-interval-base 5;
    open --env-password -u \"$DEPLOY_USER\" \"sftp://$DEPLOY_HOST\";
    mirror --reverse --only-newer --no-perms --delete --parallel=2 $1 $EXCLUDES . \"$DEPLOY_PATH\"
  "
}

# Fail fast on a bad login or path; otherwise the dry run below lists every file as new
echo "Connecting to $DEPLOY_HOST ..."
if ! lftp -c "set net:max-retries 1; set net:timeout 20;
     open --env-password -u \"$DEPLOY_USER\" \"sftp://$DEPLOY_HOST\"; cd \"$DEPLOY_PATH\"" 2>/tmp/micalab-deploy-err; then
  echo "Could not log in or open $DEPLOY_PATH:"; cat /tmp/micalab-deploy-err
  echo "Check the username in .deploy.env and the password in the keychain (see the setup notes at the top)."
  exit 1
fi

echo "Checking what would change on $DEPLOY_HOST:$DEPLOY_PATH ..."
PLAN=$(run_mirror --dry-run | grep -v "^mkdir -p " || true)   # lftp always reports the top folder
if [ -z "$PLAN" ]; then
  echo "Nothing to upload: the server is up to date."
  exit 0
fi
echo "$PLAN"
echo
if echo "$PLAN" | grep -qE '^rm'; then
  echo "WARNING: the lines starting 'rm' DELETE those files from the live server."
fi
read -r -p "Apply these changes to micalab.org? [y/N] " ok
[ "$ok" = "y" ] || [ "$ok" = "Y" ] || { echo "Cancelled."; exit 0; }

run_mirror --verbose
echo "Done. Check https://micalab.org (hard refresh with Cmd+Shift+R)."
