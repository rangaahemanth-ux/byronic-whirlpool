FROM node:20-alpine AS builder
WORKDIR /app

# Copy package descriptors
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/db/package*.json ./packages/db/

# Install dependencies for API and DB
RUN npm install --workspace=apps/api --workspace=packages/db

# Copy source code
COPY apps/api ./apps/api
COPY packages/db ./packages/db

# Generate Prisma client
WORKDIR /app/packages/db
RUN npx prisma generate

WORKDIR /app/apps/api
EXPOSE 5000
CMD ["npm", "start"]
