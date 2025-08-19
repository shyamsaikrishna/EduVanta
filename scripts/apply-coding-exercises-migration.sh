#!/bin/bash

# Script to apply the coding exercises migration

echo "Applying coding exercises migration..."

# Navigate to the backend directory
cd "$(dirname "$0")/../apps/backend"

# Run the migration
npx prisma migrate dev --name add_coding_exercises

# Generate Prisma client
npx prisma generate

echo "Migration completed successfully!"
echo "The database schema has been updated with coding exercise support."