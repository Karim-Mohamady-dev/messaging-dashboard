# Ping — Messaging Dashboard

An original team messaging app, written from scratch in React 19 +
TypeScript + Vite + Tailwind CSS v4. All code, copy, and demo content
in this project is original. It is deliberately distinct from the
social-media-dashboard project (#30, "Postwise", posting/scheduling):
this one is **chat**, not posting.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel whose partial
title was "Messaging Dashboard Animation". Only the partial title was
visible — Facebook's login wall blocked watching the video itself — so
this is **not a frame-by-frame copy**. It is a faithful interpretation
of that kind of app (a team messaging dashboard) rebuilt in a clean
modern house style under the original brand name "Ping".

## What it does

- **Conversation list** — 5 channels (#general, #design, #engineering,
  #random, #product-launch, the last one private) and 4 direct messages
  (Sara Kim, Omar Haddad, Lena Fischer, Diego Alvarez). Each row shows
  the last message preview, time, and a live unread badge. Opening a
  conversation marks it read (its badge drops to 0 and the header
  unread total drops with it). Seeded unread total is **14**
  (3 + 1 + 2 + 0 + 5 + 2 + 0 + 1 + 0 — verified by script).
- **Chat view** — message list with sender, coloured avatar initials
  (no photos) and timestamps. The send box works: sent messages appear
  immediately and persist in `localStorage`. Seeded message total is
  **39** (general 6, design 5, engineering 5, random 4, product-launch
  4, Sara 5, Omar 3, Lena 3, Diego 4 — verified by script).
- **Emoji reactions** — every message has a reaction picker
  (👍 ❤️ 😄 🎉). Clicking an emoji toggles your reaction and updates
  the count live; your own reactions are highlighted.
- **Search across messages** — the search box filters messages in all
  conversations (from 2 characters), shows up to 10 results with the
  conversation name, sender and time, highlights the match, and
  clicking a result opens that conversation. Matches are also
  highlighted inside the open chat.
- **Channel creation** — a form for name + description + public/private
  with validation (empty name rejected; duplicate channel names
  rejected case-insensitively). Creating a channel adds a real channel
  to the list and opens it.
- **Online members list** — 8 fictional teammates with online / away /
  offline status. The online count is computed live: **5 online**
  (Alex, Sara, Omar, Diego, Nadia), 2 away, 1 offline.
- **File attachments** — an "Attach file" button inserts a labeled demo
  attachment card into the chat (cycles through demo files such as
  `launch-brief.pdf · 2.4 MB`); clearly labeled as demo — no real file
  is uploaded.
- **Typing indicator + demo auto-reply** — after you send a message in
  a direct message, the teammate shows a "typing…" indicator for about
  2 seconds and then replies with a canned answer. The UI labels this
  as a demo auto-reply, both in the DM header and under the composer.
- **Stats row** — unread (14 at seed), total messages (39 at seed),
  online now (5 / 8) and channels (5 + 4 DMs), all recomputed live
  from the data as you chat, react and create channels.
- **Bilingual EN / عربي** — full language toggle (saved in
  `localStorage` under `messaging-dashboard-lang`); switches the whole
  UI to Arabic with RTL layout.
- **Reset demo data** — restores the original demo state.

Conversations, messages (including sent messages, reactions and
attachments) and the open conversation persist in `localStorage`
(keys prefixed `messaging-dashboard-`); changes are stored only in the
visitor's own browser — nothing is sent anywhere.

## Demo data

All teammates, channels and messages are **fictional sample data** for
a made-up team ("Ping"), dated 27 November 2026. The footer labels the
page as demo data.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
