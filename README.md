# API de cafetería

API REST con Express, Prisma y PostgreSQL para autenticación, catálogo y el modelo relacional de ventas de una cafetería.

## Requisitos

- Node.js LTS y npm
- PostgreSQL (local o un servicio como Neon)
- Una `DATABASE_URL` (conexión pooled), `DATABASE_URL_UNPOOLED` (conexión directa para migraciones) y un `JWT_SECRET` de al menos 32 bytes

## Desarrollo local

1. Instala dependencias con `npm install`.
2. Copia `.env.example` a `.env` y configura la base de datos. No publiques `.env`.
3. En una base de desarrollo vacía, ejecuta `npm run db:deploy` para crear las nueve tablas y generar el cliente Prisma.
4. Opcionalmente ejecuta `npm run db:seed` para cargar los datos de ejemplo. Hazlo solo en desarrollo o en una base vacía preparada para demostración.
5. Inicia la API con `npm run dev`; Swagger está en `/api-docs` y la comprobación de salud en `/health`.
6. Ejecuta las pruebas con `npm test`.

El modelo relacional incluye `usuarios`, `categorias`, `productos`, `formas_pago`, `carritos`, `carrito_items`, `pedidos`, `pedido_detalles` y `envios`. La relación usuario-carrito es 1:1; categorías-productos, usuario-pedidos, pedido-detalles y pedido-envío quedan relacionadas mediante claves foráneas. Al eliminar una categoría, sus productos conservan su información con `categoria_id` nulo.

La semilla carga cinco usuarios, categorías, productos, formas de pago, carritos, ítems de carrito, pedidos y envíos. Carga seis detalles de pedido para representar los dos productos del primer pedido y completar también el quinto; el SQL de ejemplo original omitía ese último detalle. Las cuentas se crean con contraseñas aleatorias que no se imprimen ni se publican, por lo que no se pueden usar para iniciar sesión.

El rol de registro público se mantiene como `usuario` para ser compatible con la autenticación y permisos de esta API; no se permite crear administradores desde el endpoint público. Registra una cuenta propia y asígnale el rol `admin` desde una sesión segura de la base si necesitas probar operaciones administrativas.

`schema.sql` es una referencia del DDL. Usa las migraciones Prisma como mecanismo de aplicación y `npm run db:seed` para los datos de ejemplo; no ejecutes ambos mecanismos de creación de tablas sobre la misma base.

## Rutas principales

### Autenticación

- `POST /api/auth/register`: crea una cuenta de rol `usuario`; no acepta roles desde el cliente.
- `POST /api/auth/login`: devuelve un JWT válido por dos horas.
- `GET /api/auth/perfil`: perfil protegido con `Authorization: Bearer <token>`.

Para crear un administrador, registra primero la cuenta y asigna su rol desde una sesión segura de la base de datos:

```sql
UPDATE usuarios SET rol = 'admin' WHERE email = 'admin@cafeteria.example';
```

Inicia sesión otra vez después de cambiar el rol, porque el rol está incluido en el JWT.

### Productos y categorías

- `GET /api/productos?page=1&limit=10&categoriaId=1&nombre=café`: devuelve `{ data, meta }`, con un máximo de 50 elementos por página e incluye la categoría.
- `GET /api/productos/:id`: consulta un producto y su categoría.
- `POST /api/productos`: requiere JWT; un usuario puede crear productos.
- `PUT`, `PATCH` y `DELETE /api/productos/:id`: requieren rol `admin`. `PUT` reemplaza los campos requeridos; `PATCH` modifica solo los campos enviados.
- `GET /api/categorias` y `GET /api/categorias/:id`: muestran la relación 1:N categoría-productos.
- Las escrituras de categorías requieren rol `admin`. Al borrar una categoría, los productos vinculados quedan sin categoría.

### Módulos avanzados

Además del catálogo, la API administra recursos relacionados con la operación de la cafetería:

- `GET/POST/PUT/PATCH/DELETE /api/usuarios`: cuentas y roles, protegidos por JWT de administrador.
- `GET/POST/PUT/PATCH/DELETE /api/ventas`: pedidos registrados como ventas, con usuario y forma de pago.
- `GET/POST/PUT/PATCH/DELETE /api/detalles-venta`: líneas de producto de cada pedido.
- `GET/POST/PUT/PATCH/DELETE /api/envios`: dirección, ciudad y estado de entrega.
- `GET/POST/PUT/PATCH/DELETE /api/recepciones`: ingresos de proveedor.
- `GET/POST/PUT/PATCH/DELETE /api/detalles-recepcion`: productos recibidos y cantidad.
- `GET/POST/PUT/PATCH/DELETE /api/carrito`: artículos asociados a carritos.
- `GET/POST/PUT/PATCH/DELETE /api/pagos`: pagos asociados a pedidos y formas de pago.

Estos módulos requieren un JWT con rol `admin`, aplican paginación en los listados, validación Zod y errores HTTP `400`, `401`, `403`, `404`, `409`.

Los schemas de Zod validan nombre, precio positivo con hasta dos decimales, stock entero no negativo, fecha, filtros y relaciones. Los IDs de categoría inexistentes responden 400; validaciones responden 400, una sesión faltante 401, permisos insuficientes 403, registros inexistentes 404 y conflictos 409.

## Swagger, Postman y Render

- Swagger UI: `/api-docs`; usa **Authorize** para ingresar un JWT.
- Colección Postman y entornos: `postman/`. Completa las credenciales locales y de Render antes de ejecutar el Runner; los archivos de entorno no contienen contraseñas ni tokens.
- Render: `render.yaml` configura el servicio, migraciones y comprobación `/health`. Añade `DATABASE_URL`, `DATABASE_URL_UNPOOLED` y `JWT_SECRET` como variables secretas en el panel de Render. La URL pública y las credenciales de despliegue deben configurarse en las cuentas del propietario.
