# How new versions go online through GitHub

The steps below were done once, for version 6, on 24 December 2026. They don't need doing again. Since then a new version goes online through this GitHub repository, after its owner has tried it and said yes.

## The steps, done once

One time, on a computer. This put version 6 online with its new access rules.

It goes on top of whichever version you have, 1 to 5, in one go. If you already did these steps for an earlier version, only steps 3 and 4 are needed, because version 6 has new access rules.

1. **Make the place for the app.** Sign in to GitHub and open https://github.com/new. Name it `our-holidays-app`, choose **Public** or **Private** (see below), switch on **Add README**, and press **Create repository**.

2. **Let Claude use only that one.** Open https://github.com/apps/claude/installations/select_target, pick your account, choose **Only select repositories**, pick `our-holidays-app`, and save.

3. **Upload `holiday-app-version6.zip`** in Cloud Shell, the black box you used before (three-dot **More** menu, then **Upload**).

4. **Paste this line** and press Enter:

   ```
   unzip -o holiday-app-version6.zip && bash holiday-app/setup.sh && bash holiday-app/link-github.sh
   ```

   It asks you to type `yes` twice: first to put version 6 online, then to let GitHub send the next ones. It says **Done** after each.

## What the link can and can't do

- It works only from your own `our-holidays-app`, and only from its `live` branch. A copy that someone else makes, or a change that they suggest, can't put anything online.
- It can replace the app's own files. It can't read your trips, photos or logins, and it can't change who may see or do what.
- No key or password is made or stored anywhere.
- To switch it off, open the Google Cloud page for your project, then **IAM & Admin**, **Service Accounts**, and delete `app-updates`.

## What a public repository shows

This one is public, so anyone can read the app's code. They can't change it. Your trips, photos, chat and logins are never in it: they stay in your own Firebase project, and `firestore.rules` decides who sees them. The trip in the try-out is made up. Never put real names, emails, tickets or passwords in these files.

## When a later version changes who may do what

Those rules never go through GitHub, on purpose. If a version needs new rules, Claude tells you before you say yes. Then you upload that version's zip and paste the same line once more.

## Phones that already have the app

The first time, everyone closes the app fully and opens it again. A phone that still shows the old version can look at the trip, but anything it tries to save is refused, because every change now needs its line in the log. Your trips, costs and photos from before stay as they are.

From version 6 on, everyone on a trip can do what the person who made it can, also on trips you already have. The "Good to know" part of `PUT-IT-ONLINE.md` says what that means.

A photo of a bill can be added without a signal: it waits on that phone and goes to the others when the signal is back, so don't sign out before then. The others need a signal the first time they open a bill.

For tickets that open without a signal, open the trip once with a signal after a ticket is added, and wait until Bookings says **Saved on this phone**. On an iPhone, use the app from the Home Screen: Safari may clear a website's saved files after a week without a visit.

From this version on, the app looks for a newer one each time you come back to it, and swaps over by itself when nobody is typing.
