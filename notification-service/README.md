# Notification Service

Microservicio de notificaciones que escucha eventos de Redis Pub/Sub, los encola con **Bull** y los despacha vía **email (Nodemailer)** y **WebSockets (Socket.IO)**.

## Stack

- **Runtime:** Node.js 22
- **Framework:** Express 5
- **Lenguaje:** TypeScript
- **Colas:** Bull (backed by Redis)
- **Pub/Sub:** Redis 7
- **Email:** Nodemailer
- **WebSockets:** Socket.IO
- **Validación:** Zod
- **Package Manager:** pnpm

## Arquitectura

```
Redis Pub/Sub (notify:events)
        │
        ▼
  listenerServices.ts   ← Suscribe y parsea eventos
        │
        ├──▶ Bull Queue: welcome-email  ─▶ emailService.ts (Nodemailer)
        │
        └──▶ Bull Queue: ws-notify      ─▶ websocketService.ts (Socket.IO)
```

## Estructura del proyecto

```
src/
├── app.ts                          # Entry point
└── services/
    ├── listener.schema.ts          # Zod schema para eventos
    ├── listenerServices.ts         # Redis subscriber
    ├── queueService.ts             # Bull queues + workers
    ├── emailService.ts             # Nodemailer transport
    └── websocketService.ts         # Socket.IO server
```

## Requisitos previos

- Node.js >= 22
- pnpm >= 10
- Redis 7

## Instalación

```bash
# Clonar el repositorio
git clone <repo-url>
cd notification-service

# Instalar dependencias
pnpm install

# Copiar variables de entorno
cp .env.example .env
# Editar .env con tus valores
```

## Variables de entorno

| Variable      | Descripción                        | Ejemplo                 |
| ------------- | ---------------------------------- | ----------------------- |
| `PORT`        | Puerto del servidor HTTP/WS        | `4000`                  |
| `REDIS_URL`   | Connection string de Redis         | `redis://localhost:6379`|
| `SMTP_HOST`   | Host del servidor SMTP             | `smtp.example.com`      |
| `SMTP_PORT`   | Puerto SMTP                        | `587`                   |
| `SMTP_SECURE` | TLS (`true`/`false`)               | `false`                 |
| `SMTP_USER`   | Usuario SMTP                       | `user@example.com`      |
| `SMTP_PASS`   | Contraseña SMTP                    | `secret`                |
| `MAIL_FROM`   | Dirección de remitente             | `noreply@example.com`   |

## Desarrollo

```bash
# Ejecutar en modo desarrollo (hot reload)
pnpm dev

# Compilar TypeScript
pnpm build

# Ejecutar en producción
pnpm start
```

## Docker

### Imagen standalone

```bash
docker build -t notification-service .
docker run -p 4000:4000 --env-file .env notification-service
```

### Con Docker Compose (recomendado)

Desde la raíz del proyecto (`microservicio/`):

```bash
# Levantar todos los servicios
docker compose up -d

# Ver logs
docker compose logs -f notification-service

# Detener
docker compose down
```

## Eventos soportados

### `user.registered`

Publicado por `auth-services` cuando se registra un usuario.

**Payload esperado (Redis channel `notify:events`):**

```json
{
  "v": 1,
  "type": "user.registered",
  "userId": "uuid",
  "email": "user@example.com",
  "ts": 1708456789000
}
```

**Acciones:**
- Encola un email de bienvenida (`welcome-email`)
- Envía notificación WebSocket al usuario (`ws-notify`)

## Endpoints

### `GET /health`

Health check básico.

**Respuesta (200):**

```json
{ "ok": true }
```

### WebSocket

Conectar a `ws://localhost:4000` con query param `userId`:

```js
const socket = io("http://localhost:4000", { query: { userId: "uuid" } });
socket.on("user.registered", (data) => console.log(data));
```

## Licencia

ISC