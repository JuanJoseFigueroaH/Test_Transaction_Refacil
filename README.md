# Transaction Processing System

Sistema de procesamiento de transacciones financieras con Backend (NestJS) y Frontend (Vue 3).

## Requisitos

- Docker
- Docker Compose

## Iniciar con Docker Compose

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd Test_Transaction_Refacil
```

### 2. Configurar variables de entorno

Crear archivo `.env` en `Test_Transaction_Refacil_Backend/`:

```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/transactions_db?schema=public
REDIS_HOST=redis
REDIS_PORT=6379
PORT=3000
NODE_ENV=production
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1d
ALLOWED_ORIGINS=http://localhost:5173
```

### 3. Iniciar todos los servicios

```bash
cd Test_Transaction_Refacil_Backend
docker-compose up --build
```

### 4. Iniciar el Frontend

En otra terminal:

```bash
cd Test_Transaction_Refacil_Frontend
npm install
npm run dev
```

## Acceso

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Swagger Docs | http://localhost:3000/api/docs |

## Detener servicios

```bash
docker-compose down
```

Para eliminar volúmenes (base de datos):

```bash
docker-compose down -v
```

---

## Preguntas Técnicas

### 1. ¿Cómo manejarías picos altos de transacciones para garantizar escalabilidad?

Para manejar picos altos de transacciones, diseñaría la plataforma para escalar horizontalmente y desacoplar el "aceptar transacción" del "procesar transacción": API stateless detrás de load balancer, autoscaling (Kubernetes/ECS/Lambda), y persistencia con capacidad de escalar (particionado/replicas). En el camino aplicaría rate limiting y backpressure para proteger dependencias, además de colas (SQS/Kafka/PubSub) para absorber picos y procesar asíncrono con workers idempotentes. Usaría caching donde aplique (p. ej. catálogos, límites), circuit breakers y timeouts, y para consistencia transaccional distribuiría el flujo con Saga / outbox pattern y idempotency keys para evitar duplicados. Todo esto con observabilidad (métricas, tracing) y pruebas de carga para dimensionar.

### 2. ¿Qué estrategias usarías para prevenir fraudes en un sistema de billetera digital?

Para prevenir fraudes en una billetera digital, implementaría defensa en capas: KYC/AML (validación de identidad, listas de sanciones), autenticación fuerte (MFA, biometría, device binding), y controles de riesgo en tiempo real con reglas + modelos (velocidad, geolocalización, cambio de dispositivo, patrones anómalos, IP reputation). A nivel de transacciones aplicaría límites dinámicos por usuario y contexto, scoring por operación, y step-up authentication cuando sube el riesgo. En la capa técnica, protegería contra abuso con rate limiting, detección de bots, firmas y integridad de requests, además de auditoría inmutable (event logs), alertas y monitoreo. Y cerraría el ciclo con procesos: revisión manual para casos grises, listas negras, y retroalimentación al motor antifraude.

### 3. Si detectas lentitud en el procesamiento de transacciones por alta concurrencia, ¿cómo procederías para mejorar el rendimiento?

Si detecto lentitud por alta concurrencia, primero mido y ubico el cuello de botella (APM/tracing: latencia p95/p99, saturación de CPU, pool de conexiones, colas, locks, IO, BD). Luego atacaría por prioridad: optimizar consultas (índices, evitar N+1, batch), ajustar pooling y límites de concurrencia, y reducir trabajo síncrono moviendo pasos pesados a procesamiento asíncrono con colas. Revisaría contención (bloqueos, transacciones largas) y aplicaría idempotencia, caching, y/o sharding/replicas si la BD es el límite. En el servicio, aplicaría timeouts, circuit breaker, y patrones como bulkhead para aislar componentes; si hace falta, escalo horizontalmente y ajusto autoscaling basado en métricas reales. Finalmente valido con pruebas de carga comparando antes/después y dejo alertas para prevenir regresiones.
