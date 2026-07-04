# Heaven Come Church — Website

This is the working website for Heaven Come Church, built in React + Tailwind.

## ⚠️ Important: read this before sharing the deployed link widely

This project currently stores data (families, updates, community posts, admin
accounts) using the browser's local storage as a stopgap. That means:

- It works great for **you, alone, testing on your own device** — sign up, post
  an update, log into admin, and it'll all be there next time you open it
  **on that same browser**.
- It will **NOT** share data between different people's phones/computers.
  If a family signs up on their phone and you check the admin dashboard on
  your laptop, you won't see their entry. Each device has its own separate
  storage.

**Translation:** this is safe and ready to deploy for private preview and
UI/UX review with leaders — but before real families start signing up from
their own phones and you need to see it all in one place, this needs a real
shared backend (Supabase or Firebase are the recommended next step — ask
Claude to help wire this in when you're ready).

## Site lock (private preview gate)

The whole site is currently gated behind a passcode screen so it's safe to
deploy without going public. To change the passcode or turn the gate off
when you're ready to launch, open `src/App.jsx` and find these two lines
near the top:

```js
const SITE_LOCK_ENABLED = true;      // set to false to go fully public
const SITE_LOCK_PASSCODE = "PRESENCE2027"; // change this any time
```

## Local development

```bash
npm install
npm run dev
```

## Deploying

See the step-by-step walkthrough provided separately for getting this onto
GitHub, deployed on Vercel, and connected to heavencomechurch.org.
