# EduVanta Backend

This is the backend service for the EduVanta e-learning platform, built with NestJS, Prisma, and PostgreSQL.

## Features

- **Authentication**: JWT-based authentication with refresh tokens
- **User Management**: Create, update, and manage user accounts
- **Course Management**: Create and manage courses, lessons, and quizzes
- **Gamification**: XP system, leaderboards, and badges
- **Notifications**: Email and push notifications
- **Storage**: File upload and management with Supabase Storage

## Prerequisites

- Node.js (v16+)
- PostgreSQL
- Redis (for caching and leaderboards)
- Supabase account (for storage)
- SendGrid account (for emails)
- Firebase account (for push notifications)

## Setup

1. Clone the repository

```bash
git clone https://github.com/yourusername/eduvanta.git
cd eduvanta
```

2. Install dependencies

```bash
pnpm install
```

3. Set up environment variables

```bash
cp apps/backend/.env.template apps/backend/.env
```

Edit the `.env` file with your configuration.

4. Run database migrations

```bash
cd apps/backend
pnpm prisma migrate dev
```

5. Start the development server

```bash
pnpm dev
```

The API will be available at http://localhost:3001 by default.

## API Documentation

Swagger documentation is available at http://localhost:3001/api when the server is running.

## Project Structure

```
src/
├── auth/           # Authentication module
├── courses/        # Courses, lessons, and quizzes
├── gamification/   # XP, leaderboards, and badges
├── notifications/  # Email and push notifications
├── prisma/         # Database service and schema
├── storage/        # File storage service
├── users/          # User management
├── app.module.ts   # Main application module
└── main.ts         # Application entry point
```

## Testing

```bash
# Unit tests
pnpm test

# E2E tests
pnpm test:e2e

# Test coverage
pnpm test:cov
```

## Deployment

The application can be deployed using Docker:

```bash
# Build the Docker image
docker build -t eduvanta-backend .

# Run the container
docker run -p 3001:3001 eduvanta-backend
```

Alternatively, you can use the provided Docker Compose configuration in the `infra` directory.

## License

MIT