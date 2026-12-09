# syntax=docker/dockerfile:1
FROM node:18-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@8
COPY app/package.json app/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY app/ ./
RUN pnpm exec tsc -p tsconfig.build.json

FROM node:18-alpine AS runtime
WORKDIR /app
RUN npm install -g pnpm@8 \
  && wget -q -O /usr/local/bin/supercronic \
    https://github.com/aptible/supercronic/releases/download/v0.2.29/supercronic-linux-amd64 \
  && chmod +x /usr/local/bin/supercronic

COPY app/package.json app/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod --ignore-scripts

COPY --from=build /app/dist ./dist

# 42 API rate limit(2req/sec)을 감안해 15분 간격 기본값
ARG CRON_SCHEDULE="*/15 * * * *"
ENV CRON_SCHEDULE=${CRON_SCHEDULE}
RUN printf '%s node /app/dist/runLocal.js\n' "${CRON_SCHEDULE}" > /app/crontab

ENTRYPOINT ["supercronic", "/app/crontab"]
