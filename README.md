# API de cafetería

API REST con Express, Prisma y PostgreSQL para administrar productos y categorías de una cafetería.

## Requisitos

- Node.js LTS y npm
- PostgreSQL (local o un servicio como Neon)
- Una `DATABASE_URL` (conexión pooled), `DATABASE_URL_UNPOOLED` (conexión directa para migraciones) y un `JWT_SECRET` de al menos 32 bytes

## Desarrollo local

1. Instala dependencias con `npm install`.
2. Copia `.env.example` a `.env` y configura la base de datos. No publiques `.env`.
3. En una base de desarrollo vacía, aplica el esquema con `npx prisma migrate deploy` y carga el cliente con `npx prisma generate`.
4. Inicia la API con `npm run dev`; Swagger está en `/api-docs` y la comprobación de salud en `/health`.
5. Ejecuta las pruebas con `npm test`.

La migración crea las tablas de usuarios, categorías, productos y clientes. Si la base ya contiene tablas con esos nombres, respáldala y revisa cómo marcar la migración antes de aplicarla; no ejecutes migraciones a ciegas sobre datos existentes.
`schema.sql` contiene inserts opcionales de ejemplo para categorías, productos y clientes; ejecútalos después de la migración desde el editor SQL de tu base de desarrollo.

## Rutas principales

### Autenticación

- `POST /api/auth/register`: crea una cuenta de rol `usuario`; no acepta roles desde el cliente.
- `POST /api/auth/login`: devuelve un JWT válido por dos horas.
- `GET /api/auth/perfil`: perfil protegido con `Authorization: Bearer <token>`.

Para crear un administrador, registra primero la cuenta y asigna su rol desde una sesión segura de la base de datos:

```sql
UPDATE "Usuario" SET "rol" = 'admin' WHERE email = 'admin@cafeteria.example';
```

Inicia sesión otra vez después de cambiar el rol, porque el rol está incluido en el JWT.

### Productos y categorías

- `GET /api/productos?page=1&limit=10&categoriaId=1&nombre=café`: devuelve `{ data, meta }`, con un máximo de 50 elementos por página e incluye la categoría.
- `GET /api/productos/:id`: consulta un producto y su categoría.
- `POST /api/productos`: requiere JWT; un usuario puede crear productos.
- `PUT`, `PATCH` y `DELETE /api/productos/:id`: requieren rol `admin`. `PUT` reemplaza los campos requeridos; `PATCH` modifica solo los campos enviados.
- `GET /api/categorias` y `GET /api/categorias/:id`: muestran la relación 1:N categoría-productos.
- Las escrituras de categorías requieren rol `admin`. Una categoría con productos no se puede borrar (409).

Los schemas de Zod validan nombre, precio positivo con hasta dos decimales, stock entero no negativo, fecha, filtros y relaciones. Los IDs de categoría inexistentes responden 400; validaciones responden 400, una sesión faltante 401, permisos insuficientes 403, registros inexistentes 404 y conflictos 409.

## Swagger, Postman y Render

- Swagger UI: `/api-docs`; usa **Authorize** para ingresar un JWT.
- Colección Postman y entornos: `postman/`. Completa las credenciales locales y de Render antes de ejecutar el Runner; los archivos de entorno no contienen contraseñas ni tokens.
- Render: `render.yaml` configura el servicio, migraciones y comprobación `/health`. Añade `DATABASE_URL`, `DATABASE_URL_UNPOOLED` y `JWT_SECRET` como variables secretas en el panel de Render. La URL pública y las credenciales de despliegue deben configurarse en las cuentas del propietario.
