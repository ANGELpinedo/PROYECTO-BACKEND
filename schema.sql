INSERT INTO categorias (nombre) VALUES ('Bebidas calientes'), ('Bebidas frías'), ('Postres'), ('Snacks');

INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES
('Café americano', 6.00, 50, 1),
('Capuchino', 8.50, 40, 1),
('Frappé de moka', 12.00, 30, 2),
('Limonada', 5.00, 40, 2),
('Cheesecake', 10.00, 15, 3),
('Sándwich de pollo', 9.00, 20, 4);

INSERT INTO clientes (nombre, telefono, email) VALUES
('Ana Torres', '987654321', 'ana@mail.com'),
('Luis Pérez', '912345678', 'luis@mail.com');