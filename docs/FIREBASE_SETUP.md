# SkillBridge Firebase Setup Guide

Follow these steps to connect SkillBridge to your own Firebase project for Phase 2 authentication and Firestore user profiles.

## 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Create a project** (or **Add project**), name it `skillbridge`, and complete the wizard.

## 2. Register a Web Application
1. In your Firebase project overview, click the **Web (`</>`)** icon to add a web app.
2. Enter an app nickname (e.g. `skillbridge-web`) and click **Register app**.
3. Copy the `firebaseConfig` values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).

## 3. Enable Email/Password Authentication
1. In the left sidebar, open **Build → Authentication** and click **Get started**.
2. Under **Sign-in method**, select **Email/Password**.
3. Enable **Email/Password** and click **Save**.

## 4. Create a Cloud Firestore Database
1. In the left sidebar, open **Build → Firestore Database**.
2. Click **Create database**, choose a region close to your community, and start in **Production mode**.

## 5. Configure Environment Variables
1. Copy `.env.example` to `.env.local` in the root of your `skillbridge` project:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Paste your Firebase Web App credentials into `.env.local`:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
3. Restart `npm run dev` so Vite picks up `.env.local`.

## 6. Configure Firestore Security Rules
1. In the Firebase Console, open **Firestore Database → Rules**.
2. Paste the contents of [`firestore.rules`](../firestore.rules) from this repository and click **Publish**.

