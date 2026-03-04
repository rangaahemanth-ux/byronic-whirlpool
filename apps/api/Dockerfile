FROM node:20-alpine AS builder
WORKDIR /app

# Copy root package files for workspace resolution
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/db/package*.json ./packages/db/
COPY packages/db/prisma ./packages/db/prisma/

# Install dependencies
RUN npm install --workspace=apps/api --workspace=packages/db

# Generate Prisma client
RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma

# Copy source code
COPY apps/api ./apps/api
COPY packages/db ./packages/db

WORKDIR /app/apps/api

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/health || exit 1

CMD ["npm", "start"]
