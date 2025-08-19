# EduVanta

EduVanta is an education platform with gamification features, built as a monorepo with pnpm workspaces.

## Project Structure

```
eduvanta/
├── apps/
│   ├── backend/   # NestJS + Prisma API
│   ├── web/       # Next.js (Vercel)
│   └── mobile/    # Expo React Native
├── packages/
│   ├── ui/        # Shared React UI
│   ├── config/    # Shared env/config
│   └── utils/     # Shared helpers
├── infra/
│   ├── docker-compose.yml   # Local Postgres + Redis + MinIO
│   └── seeds/               # Sample seed data
└── package.json             # with pnpm workspaces
```

## Tech Stack

### Backend (apps/backend)
- Framework: NestJS
- ORM: Prisma → PostgreSQL
- Cache: Redis (Upstash free)
- Storage: Supabase Storage
- Email: SendGrid free (100/day)
- Push Notifications: Firebase Admin SDK
- Auth: JWT + Refresh Tokens
- Docs: Swagger
- Gamification module → XP, Leaderboards (Redis sorted sets), Badges

### Frontend (apps/web)
- Framework: Next.js + Tailwind
- Hosted on Vercel Free Tier

### Mobile (apps/mobile)
- Framework: Expo React Native
- Dev: Expo Go (free)

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm >= 8
- Docker and Docker Compose (for local development)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Start local development services:
   ```bash
   cd infra
   docker-compose up -d
   ```
4. Start development servers:
   ```bash
   pnpm dev
   ```

## Deployment

### Backend
- Railway free tier (includes free Postgres + hosting dyno)

### Web
- Vercel Free Tier

### Mobile
- Expo Go (free for development)
- Later → Build APK/IPA when publishing

## Environment Variables

Each application has its own `.env` file. Templates are provided in each app directory.

## License

This project is proprietary and confidential.