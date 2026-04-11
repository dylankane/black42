# Black 42

Black 42 is a hub site for a collective of four companies — MKG Digital, Boceto, AVA 10, and AI Labs. Visitors arrive at a single experience and are directed toward the right company through conversation with an AI agent.

---

## What it does

- **AI agent** — a character-driven conversational agent that engages visitors, understands their needs, and directs them to the appropriate company
- **Lead capture** — collects visitor details via the agent or a contact form and stores them in the admin dashboard
- **Admin dashboard** — staff can view leads, update statuses, add notes, and manage team members
- **Multilingual** — full English and Spanish support throughout

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI | Anthropic Claude (claude-sonnet) |
| Embeddings | Voyage AI (voyage-3-lite) |
| Database | SQLite (Prisma ORM) |
| Auth | NextAuth.js |
| Animation | Framer Motion, Three.js |
| Email | Nodemailer (gated behind EMAIL_ENABLED) |

---

## Project structure

```
src/
├── app/                  # Next.js routes
│   ├── (public)/         # Public-facing pages
│   ├── (admin)/          # Staff dashboard
│   └── api/              # API routes
├── components/
│   ├── public/           # Public UI components
│   └── admin/            # Dashboard UI components
├── lib/
│   ├── ai/               # Agent, prompt, vectorstore
│   ├── analytics/        # Google Analytics loader
│   ├── auth.ts           # NextAuth config
│   ├── db/               # Prisma client
│   ├── email/            # Email templates and mailer
│   └── i18n/             # Translations and language context
└── types/                # TypeScript type definitions

prisma/
├── schema.prisma         # Database schema
└── seed-staff.ts         # Script to create initial admin account

src/lib/ai/knowledge/     # Markdown files for the AI knowledge base
```

---

## Environment variables

Copy `.env.example` and fill in your values. Key variables:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Path to SQLite database file |
| `ANTHROPIC_API_KEY` | Claude API key |
| `VOYAGE_API_KEY` | Voyage AI embeddings key |
| `NEXTAUTH_SECRET` | Random secret for session signing |
| `NEXTAUTH_URL` | Full URL of the site |
| `ADMIN_PASSWORD` | Password for seeding the first admin account |
| `EMAIL_ENABLED` | Set to `true` to activate email sending |
| `NEXT_PUBLIC_GA_ID` | Google Analytics measurement ID (optional) |

---

## Knowledge base

The AI agent's knowledge lives in `src/lib/ai/knowledge/` as plain markdown files — one per company plus an FAQ. Edit these files to update what the agent knows. Changes take effect on the next server restart (the vector store rebuilds automatically).
