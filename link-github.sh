#!/usr/bin/env bash
# Lets one GitHub repository put new versions of the app online. Run it once in Google Cloud Shell.
# No key or password is made: Google checks that the request really comes from that repository's "live" branch.
# The helper account it makes may only replace the app's files. It can't read trips, photos or logins.
set -Eeuo pipefail
PROJECT="${GOOGLE_CLOUD_PROJECT:-${DEVSHELL_PROJECT_ID:-our-holidays-ac086}}"
REPO="${1:-sanketandtushar-coder/our-holidays-app}"
[[ "$REPO" =~ ^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$ ]] || { echo "Give the repository as name/repository."; exit 1; }
echo; echo "This lets  github.com/$REPO  put new versions of the app online in  $PROJECT"
read -r -p "Is that right? Type yes: " OK; [ "$OK" = "yes" ] || { echo "Stopped. Nothing was changed."; exit 1; }
trap 'echo; echo "It stopped before the end. Send Claude a photo of this page. Your app and trips are not affected, and it is safe to run again."' ERR
g() { gcloud --quiet --project "$PROJECT" "$@"; }
SA="app-updates@$PROJECT.iam.gserviceaccount.com"

echo "1 of 4  Turning on Google's sign-in checks for the project"
g services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com firebasehosting.googleapis.com
NUMBER=$(g projects describe "$PROJECT" --format='value(projectNumber)')
POOL="projects/$NUMBER/locations/global/workloadIdentityPools/app-updates"

echo "2 of 4  Making the helper account"
g iam service-accounts describe "$SA" >/dev/null 2>&1 || g iam service-accounts create app-updates --display-name="App updates from GitHub"
for i in 1 2 3 4 5 6; do g iam service-accounts describe "$SA" >/dev/null 2>&1 && break; sleep 5; done

echo "3 of 4  Allowing only this repository"
g iam workload-identity-pools describe app-updates --location=global >/dev/null 2>&1 || g iam workload-identity-pools create app-updates --location=global --display-name="App updates"
RULE="assertion.repository=='$REPO' && assertion.ref=='refs/heads/live'"
MAP="google.subject=assertion.sub,attribute.repository=assertion.repository"
if g iam workload-identity-pools providers describe github --location=global --workload-identity-pool=app-updates >/dev/null 2>&1; then DO=update-oidc; else DO=create-oidc; fi
g iam workload-identity-pools providers $DO github --location=global --workload-identity-pool=app-updates --issuer-uri="https://token.actions.githubusercontent.com" --attribute-mapping="$MAP" --attribute-condition="$RULE"
g iam service-accounts add-iam-policy-binding "$SA" --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/$POOL/attribute.repository/$REPO" >/dev/null

echo "4 of 4  Letting the helper replace the app's files, and nothing else"
g projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$SA" --role=roles/firebasehosting.admin --condition=None >/dev/null
echo; echo "Done. New versions can now come from GitHub. Tell Claude it says Done."
