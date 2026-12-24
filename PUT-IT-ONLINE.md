# Put the holiday app online

You need a computer with Chrome or Edge, a Google account, and the file `holiday-app.zip`. You won't type any code, only paste one line in step 5.

It's free on Google's Spark plan, and that plan asks for no card. If a page offers **Upgrade** or **Blaze**, you don't need it.

1. **Make the project.** Open https://console.firebase.google.com and sign in. Press **Create a project** and name it, for example `our-holidays`. The name becomes part of the web address. Google shows its terms for you to read and accept. You can switch Google Analytics off.

2. **Turn on email login.** In the left menu open **Security**, then **Authentication**, and press **Get started** if you see it. On the **Sign-in method** tab choose **Email/Password**, switch on the first option only, and press **Save**.

3. **Make the database.** In the left menu open **Databases & Storage**, then **Firestore**, and press **Create database**. If it asks for an edition, choose **Standard**. For the location choose **Mumbai (asia-south1)**. This can't be changed later. Choose **Production mode** and press **Create**.

4. **Send the app up.** Press the **Cloud Shell** button at the top right of the Firebase page (it looks like `>_`). A black box opens at the bottom. In its three-dot **More** menu choose **Upload** and pick `holiday-app.zip`.

5. **Paste this line** into the black box and press Enter:

   ```
   unzip -o holiday-app.zip && bash holiday-app/setup.sh
   ```

   It shows your project's name and waits for you to type `yes`. If Google asks you to authorise Cloud Shell, that is for this step.

6. **Open the address** it gives you at the end, like `https://our-holidays.web.app`. Press **I'm new here**, sign up with your email, and press the link in the email you get. Check the junk folder if it doesn't show up.

7. **Try it with one other person first.** Make a trip, tap the row of faces at the top, add them with their email, and send them their invite. The link in it already knows their email, so they only choose a password.

On a phone, open the address, press Share, then **Add to Home Screen**, and it opens like any other app.

## If something goes wrong

- **"There is no database yet":** do step 3, then paste the line from step 5 again. Running it twice does no harm.
- **It asks for a project ID:** it's under the gear, in **Project settings**.
- **Someone can't see the trip:** the email they signed up with has to match the one you added them with, and they have to press the link in their confirmation email.
- **A page looks different from these steps:** Google moves its menus now and then. Tell Claude what you see.

## Good to know

- Everyone on a trip who has a login can do everything on it: change it, add and remove people, change someone's login email, delete anyone's photo or message, and delete the trip. The person who made it can do no more than the others, and can be removed too. So add only people you trust with that.
- A removed person, or a changed login email, can be put back by anyone still on the trip, from **Who did what**. The removed person can't do that themselves. Nobody can remove themselves or change their own login email, so there is always someone who can open the trip.
- A deleted trip closes for everyone but keeps everything. Anyone who was on it can bring it back from **Deleted trips** on the first page. After 30 days they can also delete it for good, which frees its space. Its name and its log stay even then.
- Deleted photos, thoughts, bills, bookings and chat messages can't be brought back. Deleted plans, list items and costs can.
- The chat is for the people on the trip. It doesn't ring anyone's phone: a red dot on **Chat** shows new messages when the app is open. A message can be deleted by anyone on the trip, but never changed.
- A busy chat fits the free plan. Each new message counts as one read for every phone that has the trip open, and opening the trip reads the newest 40. Six people who send 200 messages a day between them and each open the app 30 times use about 8,400 of the 50,000 free reads a day for the chat. A search looks through the newest 300 messages of each trip, and that counts too.
- Bookings can be opened by everyone on the trip. Never put passport, Aadhaar or card numbers in them.
- A ticket can be a photo or a PDF up to 3 MB. They share the free space with the photos.
- A cost can hold up to 3 photos of its bill. They share the free 1 GB too, at up to about 0.9 MB each, so 100 bills take less than a tenth of it. Anyone on the trip can swap or remove one, and the log says who did. A removed photo can't be brought back.
- Every add, change and delete is written in the trip's log. The chat shows its own names and times, so the log lists only deleted messages. Nobody can change the log, you included.
- Anyone can make a login, but they only see trips they were added to. The rules in `firestore.rules` decide this on Google's side, not in the app.
- The free plan's daily limits are far above what one family uses. If a limit is ever reached, the app stops until the next day and costs nothing.
- Photos are made smaller before they're saved, so keep the originals on your phones. The free space holds roughly 3,000 of them.
- Some people in India have reported trouble reaching Google's Firebase on BSNL. Ask someone there to open the app before the trip.
