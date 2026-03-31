# MegaSport Villadela — Backend (Node + Express + Sequelize)

## Requisitos
- Node 18+
- MySQL 8+ (base `megagym` ya creada)
- Archivo `.env` (copiar `.env.example` y completar)

## Pasos
```bash
npm i
cp .env.example .env   # en Windows: copia manual
# editar .env con tus credenciales
npm run dev            # inicia en http://localhost:4000
```

> Para crear un ADMIN inicial: edita `src/seeds/createAdmin.js` con email y password y corré:
```bash
npm run seed:admin
```

## Estructura
- `src/config` → sequelize & conexión
- `src/models` → modelos y asociaciones
- `src/middlewares` → auth/roles
- `src/controllers` → lógica de negocio (CRUD)
- `src/routes` → endpoints agrupados
- `src/services` → WhatsApp y cron
- `src/utils` → helpers
- `src/app.js` / `src/server.js` → bootstrap servidor

## Notas
- En desarrollo se usa `sequelize.sync()` con `underscored + timestamps` (created_at/updated_at).
- Para **recordatorios automáticos**, activá `SCHEDULER_ENABLED=true` en `.env`.
