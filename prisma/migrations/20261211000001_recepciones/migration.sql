CREATE TABLE "recepciones" (
    "id" SERIAL NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "proveedor" VARCHAR(150) NOT NULL,

    CONSTRAINT "recepciones_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "detalle_recepciones" (
    "id" SERIAL NOT NULL,
    "recepcion_id" INTEGER NOT NULL,
    "producto_id" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "estado_producto" VARCHAR(30) NOT NULL DEFAULT 'recibido',

    CONSTRAINT "detalle_recepciones_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "detalle_recepciones_cantidad_check" CHECK ("cantidad" > 0)
);

ALTER TABLE "detalle_recepciones"
ADD CONSTRAINT "detalle_recepciones_recepcion_id_fkey"
FOREIGN KEY ("recepcion_id") REFERENCES "recepciones"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "detalle_recepciones"
ADD CONSTRAINT "detalle_recepciones_producto_id_fkey"
FOREIGN KEY ("producto_id") REFERENCES "productos"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
