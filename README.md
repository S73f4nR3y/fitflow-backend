# FitFlow - Fitness Class Booking Platform

Plataforma de reservas de clases de fitness con instructores independientes.

## Stack Tecnológico

- **Backend**: NestJS + TypeScript
- **Base de Datos**: MySQL 8.0
- **Autenticación**: JWT
- **Pagos**: Stripe
- **Contenedores**: Docker + Docker Compose

## Requisitos

- Node.js 20+
- Docker y Docker Compose
- Stripe Account (para pagos)

## Estructura del Proyecto

```
fitflow/
├── backend/              # NestJS API
│   ├── src/
│   │   ├── modules/      # Módulos de la aplicación
│   │   ├── common/       # Guards, Decorators, Filters
│   │   └── main.ts       # Entry point
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── package.json
├── frontend/              # Flutter App (futuro)
└── docker-compose.yml     # Orquestación
```

## Configuración

1. Crear archivo `.env` en `backend/`:
```env
PORT=3000
NODE_ENV=development
DB_HOST=mysql
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=fitflow
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

## Iniciar Proyecto

```bash
# Iniciar backend + MySQL
docker-compose up -d

# Ver logs
docker-compose logs -f api

# Detener
docker-compose down
```

## API Endpoints

### Autenticación
- `POST /api/v1/auth/register` - Registro
- `POST /api/v1/auth/login` - Login

### Instructores
- `GET /api/v1/instructors` - Listar instructores
- `GET /api/v1/instructors/:id` - Detalle instructor

### Clases
- `GET /api/v1/classes` - Listar clases
- `GET /api/v1/classes/upcoming?startDate=&endDate=` - Horarios
- `POST /api/v1/classes` - Crear clase

### Reservas
- `POST /api/v1/bookings` - Crear reserva
- `GET /api/v1/bookings/my-bookings` - Mis reservas

### Membresías
- `GET /api/v1/subscriptions/plans` - Ver planes
- `GET /api/v1/subscriptions/my-subscription` - Mi suscripción

### Documentación
- Swagger UI: `http://localhost:3000/api/docs`