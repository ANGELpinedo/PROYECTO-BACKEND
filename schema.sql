-- Esquema de referencia. Para aplicarlo con historial de migraciones usa:
-- npm run db:deploy
-- Los datos de ejemplo se cargan con npm run db:seed.

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL DEFAULT '',
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    telefono VARCHAR(20),
    direccion VARCHAR(200),
    rol VARCHAR(20) NOT NULL DEFAULT 'usuario',
    creado_en TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) UNIQUE NOT NULL,
    descripcion TEXT
);

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    imagen_url TEXT,
    creado_en TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    categoria_id INT REFERENCES categorias(id) ON DELETE SET NULL
);

CREATE TABLE formas_pago (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE carritos (
    id SERIAL PRIMARY KEY,
    usuario_id INT UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    fecha_creacion TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(30) NOT NULL DEFAULT 'Activo',
    actualizado_en TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE carrito_items (
    id SERIAL PRIMARY KEY,
    carrito_id INT REFERENCES carritos(id) ON DELETE CASCADE,
    producto_id INT REFERENCES productos(id) ON DELETE CASCADE,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
    UNIQUE (carrito_id, producto_id)
);

CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
    forma_pago_id INT REFERENCES formas_pago(id) ON DELETE SET NULL,
    total DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    creado_en TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pedido_detalles (
    id SERIAL PRIMARY KEY,
    pedido_id INT REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INT REFERENCES productos(id) ON DELETE SET NULL,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE envios (
    id SERIAL PRIMARY KEY,
    pedido_id INT UNIQUE REFERENCES pedidos(id) ON DELETE CASCADE,
    direccion TEXT NOT NULL,
    repartidor VARCHAR(100),
    ciudad VARCHAR(100) NOT NULL DEFAULT '',
    referencia TEXT,
    estado_envio VARCHAR(30) NOT NULL DEFAULT 'en_preparacion',
    fecha_entrega TIMESTAMP(3)
);

CREATE TABLE pagos (
    id SERIAL PRIMARY KEY,
    pedido_id INT UNIQUE NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    forma_pago_id INT NOT NULL REFERENCES formas_pago(id) ON DELETE RESTRICT,
    fecha TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    monto DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'Pendiente'
);

CREATE TABLE recepciones (
    id SERIAL PRIMARY KEY,
    fecha TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    proveedor VARCHAR(150) NOT NULL
);

CREATE TABLE detalle_recepciones (
    id SERIAL PRIMARY KEY,
    recepcion_id INT NOT NULL REFERENCES recepciones(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    estado_producto VARCHAR(30) NOT NULL DEFAULT 'recibido'
);

CREATE INDEX productos_categoria_id_idx ON productos(categoria_id);
