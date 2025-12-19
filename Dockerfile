# Stage to set up base image with pnpm
FROM node:20-slim AS base

RUN npm install -g pnpm


# Stage to install dependencies
FROM base AS dependencies

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

# Stage to build the application
FROM base AS build

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

COPY . .

RUN pnpm run build

RUN pnpm install --prod --frozen-lockfile


# Stage for production image
FROM node:20-slim AS production

WORKDIR /app

RUN npm install -g pnpm

COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs && \
    chown -R nestjs:nodejs /app

USER nestjs

EXPOSE 3000

CMD ["pnpm", "run", "start:prod"]
