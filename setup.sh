#!/usr/bin/env bash
# Puts the holiday app online. Run it in Google Cloud Shell, opened from your Firebase project.
# It changes only the Firebase project you name, and it never turns on billing.
set -euo pipefail
cd "$(dirname "$0")"
PROJECT="${1:-${GOOGLE_CLOUD_PROJECT:-${DEVSHELL_PROJECT_ID:-}}}"
if [ -z "$PROJECT" ]; then read -r -p "Type your Firebase project ID: " PROJECT; fi
echo; echo "This will put the app online in the project: $PROJECT"
read -r -p "Is that right? Type yes: " OK; [ "$OK" = "yes" ] || { echo "Stopped. Nothing was changed."; exit 1; }
fb() { firebase "$@" --project "$PROJECT"; }
get() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const r=JSON.parse(s.slice(s.indexOf("{"))).result;process.stdout.write(String(eval(process.argv[1])??""))})' "$1"; }

echo; echo "1 of 4  Registering the app"
APP=$(fb apps:list WEB --json | get 'r?.[0]?.appId')
if [ -z "$APP" ]; then APP=$(fb apps:create WEB "Holiday app" --json | get 'r.appId'); fi

echo "2 of 4  Connecting the app to your project"
fb apps:sdkconfig WEB "$APP" --json | node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
  const c=JSON.parse(s.slice(s.indexOf("{"))).result.sdkConfig,k={};
  for(const f of ["apiKey","authDomain","projectId","appId"]){if(!c[f])throw new Error("Missing "+f);k[f]=c[f];}
  require("fs").writeFileSync("public/config.js","// Written by setup.sh. These values are not secrets: firestore.rules decides who may see what.\nexport const firebaseConfig = "+JSON.stringify(k,null,2)+";\n");
});'

echo "3 of 4  Checking the database"
if [ "$(fb firestore:databases:list --json | get '(r||[]).length')" = "0" ]; then
  echo; echo "There is no database yet. In the Firebase page, open Firestore Database, press Create database,"
  echo "choose Mumbai (asia-south1) and production mode. Then run this again."; exit 1
fi

echo "4 of 4  Putting the access rules and the app online"
# a new version number is how phones that already have the app notice the update
sed -i "s/^const VERSION = .*/const VERSION = '$(date -u +%Y%m%d%H%M%S)';/" public/sw.js
fb deploy --only firestore,hosting
echo; echo "Done. Your app is at https://$PROJECT.web.app"
