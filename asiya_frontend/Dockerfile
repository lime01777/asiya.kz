# ==============================================================================
# Многоэтапный Dockerfile для фронтенда Next.js (asiya_frontend)
# Базовый образ: node:18-alpine
# ==============================================================================

# ------------------------------------------------------------------------------
# Этап 1: Установка зависимостей
# ------------------------------------------------------------------------------
FROM node:18-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ------------------------------------------------------------------------------
# Этап 2: Сборка приложения
# ------------------------------------------------------------------------------
FROM node:18-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Выполняем сборку проекта
RUN npm run build

# ------------------------------------------------------------------------------
# Этап 3: Запуск продакшн-сервера
# ------------------------------------------------------------------------------
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Создаем системного пользователя nextjs для безопасности
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Копируем статику, манифесты PWA и скомпилированные артефакты
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 3000

CMD ["npm", "start"]
