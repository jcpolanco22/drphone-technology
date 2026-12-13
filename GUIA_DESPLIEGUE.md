# 🚀 Guía de Despliegue para DrPhone Technology (Next.js + PostgreSQL)

Tu sitio web utiliza **Next.js (App Router)** con **PostgreSQL + Drizzle ORM** y un panel de administración en `/admin`.

## 1. Requisitos previos (Base de Datos PostgreSQL)

La aplicación necesita una base de datos PostgreSQL activa (por ejemplo **Neon**, **Supabase** o **Vercel Postgres**) y la variable de entorno `DATABASE_URL`.

1. Crea una base de datos PostgreSQL (en Vercel Storage / Neon / Supabase).
2. Copia la cadena de conexión `DATABASE_URL` (ejemplo: `postgresql://usuario:password@host/db?sslmode=require`).

## 2. Publicar en Vercel (Recomendado)

1. Conecta el repositorio de GitHub `jcpolanco22/drphone-technology` en [Vercel](https://vercel.com/).
2. En **Project Settings → Environment Variables**, agrega:
   - `DATABASE_URL` = tu URL de PostgreSQL.
3. Despliega el proyecto (Vercel detecta Next.js automáticamente).
4. Crea las tablas en tu base de datos ejecutando localmente con tu `DATABASE_URL`:
   ```bash
   npx drizzle-kit push
   ```
5. Al visitar la página principal (`/`) o `/api/health`, el catálogo inicial y la configuración se cargarán automáticamente si la base de datos está vacía.

## 3. Panel de Administración (`/admin`)

- Accede a `https://tu-dominio.com/admin`
- Contraseña inicial por defecto: `admin123` (cámbiala inmediatamente desde la pestaña **Ajustes**).

> [!NOTE]
> Las imágenes subidas desde el navegador a `/api/upload` se guardan localmente en `public/uploads` cuando se ejecuta en servidor propio. En Vercel (serverless), utiliza URLs externas de imágenes o configura almacenamiento persistente para cargas personalizadas.
