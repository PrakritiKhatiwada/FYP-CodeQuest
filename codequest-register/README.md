# CodeQuest Register

A standalone register page. No backend or database needed.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## How it works

- `/register` is the sign-up form (name, email, password, confirm password, strength bar, show/hide).
- `/api/register` validates the form and saves the user (password hashed with scrypt) in `data/users.json`.
- `/welcome` is shown after a successful sign-up.
- Registering the same email twice shows an error.
