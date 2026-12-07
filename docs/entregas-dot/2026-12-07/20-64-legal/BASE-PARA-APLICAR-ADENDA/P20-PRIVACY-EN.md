# Come Feliz · Privacy Policy

> PRODUCTION DRAFT FOR LEGAL REVIEW. DO NOT PUBLISH.

Effective: [EFFECTIVE DATE].

**Come Feliz** ("the app") is a food and exercise tracking app. The data controller (“we”) is **[LEGAL OPERATOR]**, at [ADDRESS AND COUNTRY]. Contact privacy at [PRIVACY EMAIL] and support at [SUPPORT EMAIL]. This policy explains what data the app uses, why, who it is shared with and how long it is kept.

## Summary

- You do not need an account: we never ask for an email or a password. If you want, you can link your purchases with Apple or Google (optional); even then we do not store your email or name. The app may ask for an optional first name, which stays only on your phone.
- Your food diary, weight, water, profile and settings are stored on your device, not on our servers.
- Before your first AI photo we ask for your permission to send it to Anthropic. Come Feliz does not retain submitted images on its server; Anthropic's service terms apply separately.
- We do not sell your personal data.

## 1. Data stored on your device

Your first name (if you choose to enter it), food diary, weight and water logs, profile (the details used to calculate your goal, such as height, weight or target) and settings are stored on your phone. They are not sent to our servers. If you uninstall the app, this data is deleted. The app lets you export it or make a backup; you choose where to keep that file. In Advanced mode you can save body measurements (also only on your phone and in your backups) and progress photos: those photos are saved only on your phone, without the location, are not sent to anyone and are not in Come Feliz backups. The same goes for the photos you take to log a meal later: they are only sent for analysis if you ask (with the notice in section 2) and are deleted when you mark the meal as logged.
Your phone's own backup is a different thing: Apple or Google make it in your account, if it is on, and we don't see it. On iPhone, **[VERIFY: iCloud and computer-backup exclusions]**. We cannot yet confirm how your diary and photos transfer through those backups. On Android, Google backup or device-to-device transfer depends on your settings and transfer method. Export your data through Come Feliz and save your progress photos separately if you want to keep them. On both, you can save any progress photo wherever you like with its share button. The app's food list is not in those backups: the app creates it again. What only applies to the old phone (the linked account, the purchases saved on the phone, your AI consent and the scheduled reminders) does not move to the new one: there it is checked or asked again.

## 2. Photos analyzed with artificial intelligence

Before your first AI photo, the app asks for your permission to send your photos to Anthropic. When you use this feature, the photo is sent to our server and from there to **Anthropic** (the Claude AI model), solely to estimate the foods on the plate and their calories and nutrients. Anthropic receives only the photo and the analysis instructions: not your name, your diary or your identifiers. We do not store the photos: they are processed and discarded. If we ever change AI provider, the app will ask for your permission again before sending any photo. You can withdraw this permission at any time in Settings → “AI photos”: your next photos won’t be sent until you agree again. Anthropic handles them as a service provider under its [privacy policy](https://www.anthropic.com/legal/privacy).
To enforce the daily photo limit and avoid duplicate charges, our server keeps, linked to your pseudonymous purchase identifier: how many photos you analyzed each day, and a record of each analysis with the nutrition result (the estimated foods and amounts), whether it succeeded or why it failed, the model used and the number of "tokens" consumed. That record never includes the photo.
If you use “Report a problem with this result” after an AI photo, our server keeps, linked to your pseudonymous purchase identifier: the reason you chose, your comment if you write one and what the app showed you (the foods, their grams and calories). Never the photo. We use it only to review and improve the AI photo, and it is deleted after 180 days or when you delete your linked account.

## 3. Product search and barcodes

Searching foods by name works inside the app. When you scan a barcode, the code is first sent to our server, which looks it up in its product list and does not store it. If it is not found, or when you ask to search grocery products by name, the code or the search text is sent to [Open Food Facts](https://world.openfoodfacts.org/privacy), an open food database. In neither case do we send data that identifies you, although, as with any internet connection, your connection's IP address is received. The sources of the food data are listed in Food data.
If you log meals by voice, you use your phone keyboard’s dictation: Apple or Google turn your voice into text according to your phone’s settings and their own policies. In this flow, Come Feliz does not record audio or ask for microphone access; it only receives the text, which is interpreted on the phone without sending it to our server.

## 4. Purchases

Purchases are processed by Apple (App Store) or Google (Google Play); we never receive your card details. We use [RevenueCat](https://www.revenuecat.com/privacy) to manage and restore purchases through an pseudonymous app user ID, which does not contain your name or email. The app derives it from a random key it creates on your phone and keeps in the phone's secure storage (it is not copied to other devices or to backups); with that key it proves to our server that requests come from your phone, and the private key never leaves it. Using that ID, our server asks RevenueCat for your tier and your list of purchases (which products you bought, when, and whether they were refunded) to check whether you have access to paid features and to calculate your AI photo credits and your Coach plan months. It keeps the answer for a short time and, for each purchase that gives credits (identified by the store's transaction number), how many credits it gives and how many have been used; this way, restoring your purchases on another phone does not duplicate the credits (see "How long we keep data").

### Linking your purchases with Apple or Google (optional)

In Settings you can link your purchases with Sign in with Apple or with Google, so you can use your purchases, your AI photo credits and your Coach months on another phone. It is optional: without linking, the app works the same, and linking does not send your food diary to the server. When you link, Apple or Google give the app a signed proof of your sign-in, which our server verifies. We keep only the opaque identifier Apple or Google assign to your account for this app (not your email, name or photo, even if Google includes them in the proof), the pseudonymous purchase ID of the linked account and, for each linked phone, a hash of its public key with the date it was linked and when it was last used. We do not keep the proof itself: only a hash of it until it expires, so it cannot be used twice. We use this data only to check that a phone belongs to the same person before giving it access to those purchases. In Settings you can unlink a phone or delete the linked account (we will ask you to sign in again). When you delete it, we erase the Apple or Google identifier, the linked phones and their link to the purchase ID; your purchases stay with Apple, Google and RevenueCat. When you remove a phone from the account, or leave it from that phone, we record that the phone was removed (the hash of its key, the account's purchase ID and the date), so it cannot use those purchases again without signing in again; this record is kept even if you delete the account. With Apple you can also remove access in your iPhone settings (your name → Sign in with Apple).

Challenges and plans with Marcos Feliz, when available: buying them needs an account linked with Apple or Google. Our server keeps the record of each purchase (transaction number, product, date and, if there was one, the refund), the state of each challenge or plan (the day it started, when it ends and whether you paused it) and the progress marks you make in the app (which meals, sets and days you marked). We use them only to give you access to your challenge or plan on your phones. They are deleted with "Delete my plan data" or when you delete the account; the minimal purchase record is kept so the same purchase never counts twice.

## 5. Ads

The free version shows ads from Google AdMob. When the app opens, Google's SDK first checks whether a consent form is needed in your country and, when applicable for the configuration and territory, shows it to you; only then do ads start. AdMob may use your device's advertising identifier and similar technical data to show and measure ads. On iPhone you are asked for permission through App Tracking Transparency (ATT): if you don't allow it, the app asks AdMob for non-personalized ads only. Android has no such permission: where the form isn't required, AdMob may use the Advertising ID unless you delete or turn it off in the phone's settings (Settings → Google → Ads, or Privacy → Ads). Where available, review or change your choice in Settings → “Ad privacy”; your choice and applicable configuration determine what ads can be requested. Paid plans show no ads and don't start AdMob. Learn more about [how Google uses data](https://policies.google.com/technologies/partner-sites).

## 6. Coach plan and coach codes

The codes your coach gives you are official Apple codes (offer codes) or Google codes (promo codes) and are redeemed in the App Store or Google Play. Each code gives you one month of the Coach plan. Apple or Google process the redemption like any purchase; through RevenueCat we only learn that the product was purchased and when: we do not receive your name or email. The app's former own codes (format MF-XXXX-XXXX) are disabled.
With the Coach plan you can send your coach a summary of your day or week: your name if you entered it, the dates, calories and macros, the days logged and water; weight, only if you turn it on. You choose which data goes in and read the message before sending it. It is sent only if you choose to: the app opens WhatsApp with the message ready and you send it from your own account. The summary does not go through our server; the coach receives it on WhatsApp to follow up with you.
Your coach can write short messages that the app shows you on Today (for everyone or only for clients on the Coach plan). If you turn on “Messages from the coach as notifications”, we keep your phone’s notification identifier on our server together with your pseudonymous purchase ID and your language, and the message is delivered through Expo’s notification service and Apple or Google. If you turn it off, we delete it.

### Chat with your coach and files (PDF)

If your plan includes the chat with Marcos Feliz, your messages, voice notes and PDF files (for example your plan) travel **end-to-end encrypted**: our server only stores encrypted text and cannot read it. Text messages are kept on the server for up to 12 months, and voice notes and PDFs for 90 days; after that they are deleted. Once that time has passed you can no longer download a PDF from the server, so save it first. Your phone and Marcos Feliz’s computer also keep a decrypted copy so you can read them: what you do with files you save or share from the app is up to you. If Marcos Feliz uses the artificial-intelligence assistant of the coach’s program to prepare a reply or a summary, the text of that chat, already decrypted in that program, is sent to Anthropic (Claude) to draft a reply, the program is designed to replace recognized names and contact details, but free text may still include identifying details you supplied. Draft input is not stored on the Come Feliz server; Anthropic's terms apply separately. The assistant may also summarize messages or classify conversations to select a previously approved basic reply; the coach may include their notes or tags only if selected. Voice notes and PDFs are not sent to this assistant. Automatic replies, if Marcos Feliz turns them on, only send texts the coach approved beforehand, and they are not an emergency service: if you are in danger, call 911 or your local emergency number.

### Personalized plans and coaching records

If you purchase a personalized plan, you may choose to send the coach your goals, food preferences, exercise experience, and any wellness information you choose to provide, such as allergies, pain or injuries. Intake responses and the delivered plan are stored end-to-end encrypted for you and your coach. Intake data is kept for the service period and can be deleted with “Delete my plan data” or account deletion. A plan may remain until the coach withdraws it, or until you delete the data for its purchase or your account, as applicable. Copies downloaded or shared outside the app are managed separately.

## 7. Technical data

Our server runs on Cloudflare. Like any web service, it processes technical data such as the IP address to respond to the app and protect the service. To prevent abuse, we count purchase checks sent to RevenueCat and the sessions opened by new phones per IP address, the sessions each phone opens per phone (a hash of its key, not its number or name), and the refreshes the app requests per purchase ID. So that a session cannot be reused, we keep the time of the last session of each ID. Our technical logs never include your photos or Apple or Google proofs or identifiers. All connections are encrypted (HTTPS).

## 8. How long we keep data

- Meal photos submitted for analysis: Come Feliz does not retain the image on its server; the provider's terms apply separately.
- Records of each AI analysis (nutrition result, model and tokens, never the photo): deleted 2 to 3 days later.
- Daily photo counters: deleted after 45 days.
- Reports of an AI photo result (reason, comment and what the app showed, never the photo): 180 days, or until you delete your linked account.
- RevenueCat check result (calculated tier, credits and Coach months): valid for at most 1 hour (60 seconds if you have no access) and deleted within 24 hours.
- Per-purchase credit record (store transaction number, product, date, credits it gives and credits used; it does not include your purchase ID, except for access granted directly from RevenueCat): kept with no deletion date, because if we deleted it, restoring purchases would give the same credits again. If a purchase is refunded, its credits stop counting.
- Purchase check and session counters (per IP address, per phone and per purchase ID): deleted 48 to 72 hours later.
- Time of the app's last session (with your pseudonymous ID): deleted 1 to 2 days after that session.
- Chat with your coach (encrypted server copy): text messages, 12 months; voice notes and PDF files, 90 days. Your phone and the coach’s computer may keep their own copy.
- Linked account, only if you choose to link (Apple or Google identifier, purchase ID and the key hash of each linked phone, with their dates): kept while the account exists and deleted when you delete it in the app. Unlinking a phone deletes only that phone's data.
- Phones removed from a linked account (the hash of the phone's key, the account's purchase ID and the date): kept with no deletion date, also after the account is deleted, so a removed phone cannot get those purchases back. If that phone signs in to the account again, its record is deleted.
- Single-use linking codes (10 minutes) and hashes of used proofs (until they expire, at most 1 hour): deleted within 24 hours after they expire.
- Technical record of each AI call (model, tokens, estimated cost and outcome; without your identifiers or your data): 90 days.
- RevenueCat purchase notices (only the notice number, so it isn't processed twice): 30 days.
- Your phone’s notification identifier, only if you turn on the coach’s messages as notifications: until you turn it off, or 60 days without opening the app.
- Coach messages (they carry no data about you): 30 days after they stop being shown.
- Cloudflare request logs: Cloudflare may keep them for a few days, depending on its plan.

## 9. Sale of data

We do not sell or rent your personal data.

## 10. Age

The app is intended for people aged [MINIMUM AGE] and over. Contact [PRIVACY EMAIL] if you believe we received data from someone below the applicable age.

## 11. Deleting your data

The data on your device is deleted when you uninstall the app (or clear the app's data in your phone settings). To ask us to delete the data our server links to your pseudonymous purchase ID (analysis records, counters, cache and time of the last session), message us on WhatsApp at [SUPPORT WHATSAPP]. The per-purchase credit record does not contain that ID and is kept so that restoring purchases does not duplicate credits. If you linked your purchases with Apple or Google, delete the linked account in Settings → “Delete linked account,” including from a new phone after linking again. To request deletion outside the app use [PUBLIC ACCOUNT DELETION REQUEST URL]. Copies you or your coach saved outside the server are not deleted this way, and the minimum purchase and revocation records described above may remain. Contact [PRIVACY EMAIL] to request access, correction, deletion or other rights available under applicable law; we may verify your identity. Do not send passwords, photos or medical information to support.

## 12. Changes to this policy

If we change this policy, we will post the new version on this page with its effective date. If the changes are significant, we will also let you know in the app.

## 13. Contact

**[LEGAL OPERATOR]** · Privacy: [PRIVACY EMAIL] · Support: [SUPPORT EMAIL].

