# M14 inc Website

Next.js website for M14 inc, a nearshore software development company. The app includes public marketing pages, email OTP authentication, jobs/applications, and an OpenRouter-powered website chat assistant.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Prisma 7 with libSQL/Turso
- Tailwind CSS
- shadcn-style UI components
- OpenRouter SDK for AI chat

## Getting Started

Install dependencies:

```bash
npm install
```

Create your local env file:

```bash
cp .env.example .env
```

Update `.env` with your database URL and OpenRouter key:

```bash
DATABASE_URL=file:./dev.db
TURSO_DATABASE_URL=libsql://example.turso.io
TURSO_AUTH_TOKEN=your_turso_token
OPENROUTER_API_KEY=your_openrouter_key
OPENROUTER_MODEL=~openai/gpt-latest
```

Sync or migrate the database:

```bash
npm run db:push
```

Generate Prisma client:

```bash
npm run prisma:generate
```

Start the dev server:

```bash
npm run dev
```

The app runs at `http://localhost:5000`.

## Scripts

- `npm run dev` - start the Next.js dev server on port 5000
- `npm run build` - create a production build
- `npm run start` - start the production server
- `npm run lint` - run ESLint
- `npm run db:push` - push the Prisma schema to the database
- `npm run db:migrate` - apply existing Prisma migrations
- `npm run prisma:generate` - generate Prisma client

## AI Chat

The chat widget is available globally. It uses OpenRouter through `app/api/chat/route.ts`.

Behavior:

- The assistant only answers questions about the current M14 inc website.
- The current page path is sent with each message so the API can add page-specific context.
- On `/jobs`, authenticated users get active job listings sent as chat context.
- Authenticated users can create conversations, view the latest 5 conversations, and resume old chats.
- Authenticated conversations are limited to 15 user messages each.
- Guest users must provide name and email before starting chat. Phone is optional.
- Guest users get one preview message and do not see chat history.

## Database

Prisma models cover:

- Users, sessions, and email OTP auth
- Jobs and job applications
- Authenticated chat conversations/messages
- Guest chat conversations/messages with guest contact details
- Potential client discovery records

For local development, `npm run db:push` is the fastest way to sync the schema to the local libSQL/SQLite database. For deployed environments, use:

```bash
npm run db:migrate
```

### Turso

Prisma uses the libSQL adapter in `lib/prisma.ts`.

- In development, Prisma reads `DATABASE_URL`, typically `file:./dev.db`.
- In production, Prisma reads `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.

The app should use `prisma` from `@/lib/prisma` for database access, including Turso-backed production access.

## Notes

- OTP codes are currently logged to the server console for local development.
- The chat assistant depends on `OPENROUTER_API_KEY`.
- Keep `.env` private and use `.env.example` for shared configuration shape.
