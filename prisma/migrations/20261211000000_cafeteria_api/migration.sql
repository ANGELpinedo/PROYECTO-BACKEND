CREATE TABLE "Alumno" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Alumno_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Curso" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Curso_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'usuario',

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "categorias" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "productos" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "precio" DECIMAL(10,2) NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "categoria_id" INTEGER,

    CONSTRAINT "productos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "clientes" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT,
    "email" TEXT,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "_AlumnoToCurso" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_AlumnoToCurso_AB_pkey" PRIMARY KEY ("A", "B")
);

CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");
CREATE UNIQUE INDEX "categorias_nombre_key" ON "categorias"("nombre");
CREATE INDEX "productos_categoria_id_idx" ON "productos"("categoria_id");
CREATE UNIQUE INDEX "clientes_email_key" ON "clientes"("email");
CREATE INDEX "_AlumnoToCurso_B_index" ON "_AlumnoToCurso"("B");

ALTER TABLE "productos"
ADD CONSTRAINT "productos_categoria_id_fkey"
FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "_AlumnoToCurso"
ADD CONSTRAINT "_AlumnoToCurso_A_fkey"
FOREIGN KEY ("A") REFERENCES "Alumno"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "_AlumnoToCurso"
ADD CONSTRAINT "_AlumnoToCurso_B_fkey"
FOREIGN KEY ("B") REFERENCES "Curso"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
