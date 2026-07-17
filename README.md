# Kaapi Corner — Full Stack Project

A filter-kaapi & tiffin house website: static front-end + a small Node.js/Express
backend that actually receives the contact form.

## Project structure

```
kaapi-corner/
├── index.html          ← front-end markup
├── style.css           ← front-end styling
├── script.js           ← front-end interactivity (nav, tabs, contact form fetch)
├── preview.html         ← single-file merged version, for quick viewing only
└── server/              ← backend
    ├── server.js         ← Express server + API
    ├── package.json
    ├── .env.example       ← copy to .env and edit
    ├── .gitignore
    └── data/
        └── messages.json  ← contact form submissions get stored here
```

## How the front-end and backend fit together

- `server.js` serves `index.html`, `style.css`, and `script.js` directly — so
  once the server is running, you open **one URL** and get the whole site.
- The contact form in `index.html` is handled by `script.js`, which sends a
  `POST` request to `/api/contact` instead of just faking a success message.
- The backend validates the submission, saves it to `server/data/messages.json`
  with a timestamp, and replies with a success/error message that shows up
  under the form.

## Running it

You need [Node.js](https://nodejs.org) installed (v18 or newer is safest).

```bash
cd server
npm install
cp .env.example .env      # then open .env and set your own ADMIN_KEY
npm start
```

Now open **http://localhost:3000** in your browser — that's the live site,
backed by the real server.

## API reference

| Method | Route            | What it does                                              |
|--------|-------------------|------------------------------------------------------------|
| POST   | `/api/contact`    | Body: `{ name, phone, message }`. Validates and saves it.  |
| GET    | `/api/messages`   | Returns saved messages. Requires `?key=YOUR_ADMIN_KEY`.     |
| GET    | `/api/health`     | Returns `{ ok: true }` if the server is alive.              |

Example of checking submitted messages (replace the key with whatever you set
in `.env`):

```
http://localhost:3000/api/messages?key=your-admin-key
```

## Notes for submission / deployment

- `server/data/messages.json` starts empty (`[]`) and fills up as people submit
  the form — it's a simple JSON file, not a database, which keeps this project
  dependency-free. For a production business site you'd swap this for a real
  database (e.g. SQLite, MongoDB, Postgres) and probably add email notifications
  (e.g. via `nodemailer`) so the owner doesn't have to keep checking `/api/messages`.
- `.env` is intentionally left out of version control (see `.gitignore`) —
  make sure whoever runs this creates their own from `.env.example`.
- If you just open `index.html` directly (double-click, no server running),
  the page still looks and works fine — only the contact form will show
  "Couldn't reach the server" until you start the backend with `npm start`.
