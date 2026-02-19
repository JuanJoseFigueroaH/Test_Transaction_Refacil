FROM node:18-slim AS builder

RUN apt-get update -y && apt-get install -y \
    openssl \
    libssl-dev \
    ca-certificates \
    python3 \
    make \
    g++ \
    build-essential

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

COPY . .

RUN npm run prisma:generate
RUN npm run build

FROM node:18-slim

RUN apt-get update -y && apt-get install -y openssl libssl-dev ca-certificates postgresql-client

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/
COPY wait-for-postgres.sh ./

RUN npm install --omit=dev
RUN chmod +x wait-for-postgres.sh

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

RUN mkdir -p /app/logs

EXPOSE 3000

CMD ["sh", "-c", "sleep 5 && npx prisma migrate deploy && npm run start:prod"]
