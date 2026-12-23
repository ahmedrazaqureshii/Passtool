# Passtool (Live Demo)

A simple password saving tool I built. This public version is a live demo anyone can open and use, with fake sample entries only. No login needed.

Live demo link: coming after Vercel deploy

Demo only. Do not enter your real passwords. Nothing is saved on our server.

## What you can do in the demo

- See fake sample entries, passwords shown as dots
- Add, edit and delete entries
- Search entries
- Reveal and copy a password
- Mark favorites, they stay on top
- Lock and unlock with a demo master password
- Reset demo button brings back the fake samples

## Security design, in plain words

- Entries stay only in your own browser local storage.
- Entries are encrypted in your browser before saving, using Web Crypto AES-GCM with a key made from your demo master password.
- Your master password and your entries are never sent to any server.
- There is no database behind this demo and no analytics on entries.
- Locking clears the decrypted entries from memory.

Honest note: this demo is for learning and portfolio proof. For real passwords, especially bank and main email, use a dedicated password manager.

## Tech stack

- Web app, HTML, CSS and JavaScript
- Web Crypto API for local encryption
- Browser local storage, no backend
- Deployed on Vercel

## Run it locally

1. Clone this repo.
2. Open the project folder.
3. Serve it with any static server, for example: npx serve .
4. Open the local link in your browser. Fake samples load automatically.

## Screenshots

Screenshot coming soon, fake entries only.

## License

Personal project. All rights reserved.
