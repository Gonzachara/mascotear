# Mascotear

A platform that connects pets and people in Argentina: adoption, lost-pet alerts, community and messaging.

> Personal project (2025). Built to explore a product idea end to end; it's a working prototype, not a production service.

## Features

- Pet profiles and an "add pet" flow
- Adoption listings
- Lost-pet alerts with geolocation
- Community feed
- Map view of Argentina
- "Match to play" between pets
- Real-time messages and notifications over WebSockets

## Tech stack

React · TypeScript · Vite · TanStack Query · Tailwind CSS · shadcn/ui · Express · PostgreSQL (Neon) · Drizzle ORM · Firebase Auth · WebSockets

## Getting started

```bash
npm install
cp .env.example .env   # DATABASE_URL and Firebase keys
npm run db:push        # create the tables
npm run dev
```

## Environment variables

- `DATABASE_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`

## Author

Gonzalo Chiaradia · [GitHub](https://github.com/Gonzachara) · [LinkedIn](https://www.linkedin.com/in/gonzalochiaradia/)
