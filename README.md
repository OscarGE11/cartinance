# Cartinance

App web para registrar mantenimientos de tu coche. Actualiza los km y consulta cuándo toca el próximo servicio (aceite, filtros, ruedas, correas, ITV...).

> **Aviso:** Todos los datos e intervalos son orientativos. Consulta siempre el manual del fabricante.

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | Next.js 15 + Tailwind v4 + TanStack Query |
| Backend | Bun + Elysia (Controller/Service/Repository) |
| Base de datos | PostgreSQL (Supabase en prod) |
| Monorepo | pnpm + Turborepo |

## Requisitos

- Node.js 20+
- Bun 1.x
- pnpm 9+
- Proyecto en [Supabase](https://supabase.com) (PostgreSQL; no hace falta Docker)

## Setup local

```bash
# Instalar dependencias
pnpm install

# Variables de entorno
cp .env.example apps/api/.env
# En apps/web/.env.local:
# NEXT_PUBLIC_API_URL=http://localhost:3001

# En apps/api/.env pon la connection string de Supabase (NO la URL https://xxx.supabase.co):
# Project Settings → Database → Connection string → URI → Transaction pooler
# DATABASE_URL=postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres

# Migraciones contra Supabase
pnpm db:migrate

# Desarrollo (web :3000 + api :3001)
pnpm dev
```

## Estructura

```
apps/web     → Next.js (features + Tailwind)
apps/api     → Bun + Elysia API
packages/shared → Schemas Zod, tipos, constantes
```

## Deploy

### Supabase (PostgreSQL)

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Copiar connection string (Transaction pooler)
3. Configurar `DATABASE_URL` en Render

### Render (API Bun)

- Root directory: `apps/api`
- Runtime: Docker
- Env vars: `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`

### Vercel (Next.js)

- Root directory: `apps/web`
- Env: `NEXT_PUBLIC_API_URL` → URL de Render

## Límites

- Máximo **3 vehículos** por usuario
- Intervalos de mantenimiento editables por vehículo
