# UniConnect

Red social sencilla para estudiantes: perfiles, conexiones, feed de publicaciones, likes y comentarios.

El proyecto tiene dos partes independientes:

- `backend/` — API REST con Express y PostgreSQL (puerto por defecto `4000`).
- `frontend/` — interfaz en React con Vite (puerto por defecto `5173`).

## Requisitos previos

- [Node.js](https://nodejs.org/) 18 o superior
- [PostgreSQL](https://www.postgresql.org/) en ejecución localmente

## 1. Base de datos

Crea la base de datos indicada en `backend/.env` (por defecto `uniconnect_db`) y las tablas que usa la API:

```sql
CREATE DATABASE uniconnect_db;

\c uniconnect_db

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL UNIQUE,
  carrera TEXT,
  generacion TEXT,
  bio TEXT,
  habilidades TEXT
);

CREATE TABLE conexiones (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  conectado_id INTEGER NOT NULL REFERENCES usuarios(id),
  estado TEXT NOT NULL DEFAULT 'pendiente'
);

CREATE TABLE publicaciones (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  contenido TEXT NOT NULL,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE likes (
  id SERIAL PRIMARY KEY,
  publicacion_id INTEGER NOT NULL REFERENCES publicaciones(id),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id)
);

CREATE TABLE comentarios (
  id SERIAL PRIMARY KEY,
  publicacion_id INTEGER NOT NULL REFERENCES publicaciones(id),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  contenido TEXT NOT NULL
);
```

Revisa `backend/.env` y ajusta las credenciales (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) según tu instalación de PostgreSQL.

## 2. Backend

```bash
cd backend
npm install
node server.js
```

El servidor queda disponible en `http://localhost:4000` (o el puerto definido en `PORT` dentro de `backend/.env`).

## 3. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite mostrará la URL local (normalmente `http://localhost:5173`). Si el backend corre en un puerto distinto a `4000`, crea un archivo `frontend/.env` con:

```
VITE_API_URL=http://localhost:<puerto-backend>/api
```

## Uso

La aplicación no tiene login: cada persona "inicia sesión" escribiendo su ID de usuario (columna `id` de la tabla `usuarios`) en el campo superior. Para probar el flujo completo de conexiones (buscar, enviar solicitud, aceptar) abre dos pestañas del navegador con IDs de usuario distintos.
