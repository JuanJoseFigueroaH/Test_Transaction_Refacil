# Transaction Processing Microservice - Backend

## Requisitos

- Node.js 18+
- Docker & Docker Compose

## Iniciar con Docker Compose

```bash
docker-compose up --build
```

## Iniciar en Desarrollo (sin Docker)

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Crear archivo `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/transactions_db?schema=public
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1d
ALLOWED_ORIGINS=http://localhost:5173
```

### 3. Iniciar PostgreSQL y Redis

```bash
docker-compose up postgres redis -d
```

### 4. Ejecutar migraciones

```bash
npx prisma db push
```

### 5. Iniciar el servidor

```bash
npm run start:dev
```

## Acceso

| Servicio | URL |
|----------|-----|
| API | http://localhost:3000 |
| Swagger Docs | http://localhost:3000/api/docs |

## Detener servicios

```bash
docker-compose down
```
