CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "telefono" VARCHAR(20),
    "rol" VARCHAR(20) NOT NULL DEFAULT 'usuario',
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "categorias" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(80) NOT NULL,
    "descripcion" TEXT,
    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "productos" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "descripcion" TEXT,
    "precio" DECIMAL(10,2) NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "imagen_url" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "categoria_id" INTEGER,
    CONSTRAINT "productos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "formas_pago" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT "formas_pago_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "carritos" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER,
    "actualizado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "carritos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "carrito_items" (
    "id" SERIAL NOT NULL,
    "carrito_id" INTEGER,
    "producto_id" INTEGER,
    "cantidad" INTEGER NOT NULL,
    CONSTRAINT "carrito_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "carrito_items_cantidad_check" CHECK ("cantidad" > 0)
);

CREATE TABLE "pedidos" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER,
    "forma_pago_id" INTEGER,
    "total" DECIMAL(10,2) NOT NULL,
    "estado" VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "pedido_detalles" (
    "id" SERIAL NOT NULL,
    "pedido_id" INTEGER,
    "producto_id" INTEGER,
    "cantidad" INTEGER NOT NULL,
    "precio_unitario" DECIMAL(10,2) NOT NULL,
    CONSTRAINT "pedido_detalles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "pedido_detalles_cantidad_check" CHECK ("cantidad" > 0)
);

CREATE TABLE "envios" (
    "id" SERIAL NOT NULL,
    "pedido_id" INTEGER,
    "direccion" TEXT NOT NULL,
    "ciudad" VARCHAR(100) NOT NULL,
    "referencia" TEXT,
    "estado_envio" VARCHAR(30) NOT NULL DEFAULT 'en_preparacion',
    "fecha_entrega" TIMESTAMP(3),
    CONSTRAINT "envios_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");
CREATE UNIQUE INDEX "categorias_nombre_key" ON "categorias"("nombre");
CREATE INDEX "productos_categoria_id_idx" ON "productos"("categoria_id");
CREATE UNIQUE INDEX "formas_pago_nombre_key" ON "formas_pago"("nombre");
CREATE UNIQUE INDEX "carritos_usuario_id_key" ON "carritos"("usuario_id");
CREATE UNIQUE INDEX "carrito_items_carrito_id_producto_id_key" ON "carrito_items"("carrito_id", "producto_id");
CREATE UNIQUE INDEX "envios_pedido_id_key" ON "envios"("pedido_id");

ALTER TABLE "productos"
ADD CONSTRAINT "productos_categoria_id_fkey"
FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "carritos"
ADD CONSTRAINT "carritos_usuario_id_fkey"
FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "carrito_items"
ADD CONSTRAINT "carrito_items_carrito_id_fkey"
FOREIGN KEY ("carrito_id") REFERENCES "carritos"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "carrito_items"
ADD CONSTRAINT "carrito_items_producto_id_fkey"
FOREIGN KEY ("producto_id") REFERENCES "productos"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "pedidos"
ADD CONSTRAINT "pedidos_usuario_id_fkey"
FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "pedidos"
ADD CONSTRAINT "pedidos_forma_pago_id_fkey"
FOREIGN KEY ("forma_pago_id") REFERENCES "formas_pago"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "pedido_detalles"
ADD CONSTRAINT "pedido_detalles_pedido_id_fkey"
FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "pedido_detalles"
ADD CONSTRAINT "pedido_detalles_producto_id_fkey"
FOREIGN KEY ("producto_id") REFERENCES "productos"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "envios"
ADD CONSTRAINT "envios_pedido_id_fkey"
FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
