# Passtool

A simple password saving tool I built. Anyone can open it, create a master password, and save their own entries in their browser.

Live link: coming after Vercel deploy

Passwords stay in your browser only.

## What you can do

- Create your vault with your own master password
- Start with an empty vault and add your own entries
- Add, edit, and delete entries
- Search by service, username, or category
- Mark favorites
- Reveal or copy a password
- Lock and unlock with your master password
- Change your master password

## How it works

- Entries are encrypted in your browser before saving, using Web Crypto AES-GCM with a key made from your master password.
- The master password never leaves your browser.
- Entries stay in your browser local storage, encrypted.
- Locking clears decrypted entries from memory and from the page.

## Tech

- HTML, CSS, and vanilla JavaScript
- Web Crypto API, PBKDF2 and AES-GCM
- Browser local storage
- Vercel static hosting

## Run locally

1. Clone this repo.
2. Open the folder.
3. Run a simple static server, for example `python3 -m http.server 8000`.
4. Open the local link in your browser and create your vault.

## Screenshot

Screenshot coming soon.
