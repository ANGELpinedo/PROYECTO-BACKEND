const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const createProductosRouter = require("../routes/productos.routes");
const createCategoriasRouter = require("../routes/categorias.routes");

process.env.JWT_SECRET = "test-secret-with-more-than-thirty-two-bytes";

const categorias = [{ id: 1, nombre: "Bebidas calientes" }];
const productos = [{
  id: 1,
  nombre: "Café americano",
  precio: 6,
  stock: 20,
  fecha: new Date("2026-12-11T09:00:00.000Z"),
  categoriaId: 1,
}];
let nextId = 2;

const db = {
  $transaction: (queries) => Promise.all(queries),
  producto: {
    findMany: async ({ where, skip, take }) => {
      const filtered = productos.filter((producto) =>
        (where.categoriaId === undefined || producto.categoriaId === where.categoriaId) &&
        (where.nombre === undefined || producto.nombre.toLowerCase().includes(where.nombre.contains.toLowerCase())),
      );
      return filtered.slice(skip, skip + take).map((producto) => ({
        ...producto,
        categoria: categorias.find((categoria) => categoria.id === producto.categoriaId) || null,
      }));
    },
    count: async ({ where }) => productos.filter((producto) =>
      (where.categoriaId === undefined || producto.categoriaId === where.categoriaId) &&
      (where.nombre === undefined || producto.nombre.toLowerCase().includes(where.nombre.contains.toLowerCase())),
    ).length,
    findUnique: async ({ where }) => {
      const producto = productos.find((item) => item.id === where.id);
      return producto ? {
        ...producto,
        categoria: categorias.find((categoria) => categoria.id === producto.categoriaId) || null,
      } : null;
    },
    create: async ({ data }) => {
      if (data.categoriaId != null && !categorias.some((categoria) => categoria.id === data.categoriaId)) {
        throw { code: "P2003" };
      }
      const producto = { id: nextId++, ...data };
      productos.push(producto);
      return { ...producto, categoria: categorias.find((categoria) => categoria.id === producto.categoriaId) || null };
    },
    update: async ({ where, data }) => {
      const index = productos.findIndex((producto) => producto.id === where.id);
      if (index < 0) throw { code: "P2025" };
      if (data.categoriaId != null && !categorias.some((categoria) => categoria.id === data.categoriaId)) {
        throw { code: "P2003" };
      }
      productos[index] = { ...productos[index], ...data };
      return { ...productos[index], categoria: categorias.find((categoria) => categoria.id === productos[index].categoriaId) || null };
    },
    delete: async ({ where }) => {
      const index = productos.findIndex((producto) => producto.id === where.id);
      if (index < 0) throw { code: "P2025" };
      return productos.splice(index, 1)[0];
    },
  },
  categoria: {
    findMany: async () => categorias.map((categoria) => ({
      ...categoria,
      productos: productos.filter((producto) => producto.categoriaId === categoria.id),
    })),
    findUnique: async ({ where }) => {
      const categoria = categorias.find((item) => item.id === where.id);
      return categoria ? {
        ...categoria,
        productos: productos.filter((producto) => producto.categoriaId === categoria.id),
      } : null;
    },
    delete: async ({ where }) => {
      const index = categorias.findIndex((categoria) => categoria.id === where.id);
      if (index < 0) throw { code: "P2025" };
      const [categoria] = categorias.splice(index, 1);
      for (const producto of productos) {
        if (producto.categoriaId === categoria.id) producto.categoriaId = null;
      }
      return categoria;
    },
  },
};

const token = (rol) => jwt.sign({ rol }, process.env.JWT_SECRET, { subject: rol === "admin" ? "2" : "1" });
let server;
let baseUrl;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/productos", createProductosRouter(db));
  app.use("/api/categorias", createCategoriasRouter(db));
  app.use((error, req, res, next) => {
    res.status(500).json({ error: error.message });
  });
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("lista productos paginados con filtro, meta e incluye categoría", async () => {
  const response = await fetch(`${baseUrl}/api/productos?page=1&limit=1&nombre=caf`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0].categoria.nombre, "Bebidas calientes");
  assert.deepEqual(body.meta, { page: 1, limit: 1, total: 1, totalPages: 1 });

  const emptyPage = await fetch(`${baseUrl}/api/productos?page=99&limit=1`);
  assert.equal(emptyPage.status, 200);
  assert.deepEqual((await emptyPage.json()).data, []);
});

test("rechaza paginación fuera de rango y escrituras sin token", async () => {
  assert.equal((await fetch(`${baseUrl}/api/productos?limit=51`)).status, 400);
  const response = await fetch(`${baseUrl}/api/productos`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ nombre: "Café test", precio: 4, fecha: "2026-12-11T09:00:00.000Z" }),
  });
  assert.equal(response.status, 401);
});

test("valida datos y relaciones antes de insertar", async () => {
  const userToken = token("usuario");
  const invalid = await fetch(`${baseUrl}/api/productos`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ nombre: "", precio: -1, fecha: "no-es-fecha" }),
  });
  assert.equal(invalid.status, 400);
  assert.ok((await invalid.json()).detalles.length >= 2);

  const invalidRelation = await fetch(`${baseUrl}/api/productos`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${userToken}` },
    body: JSON.stringify({
      nombre: "Café de prueba",
      precio: 4.5,
      fecha: "2026-12-11T09:00:00.000Z",
      categoriaId: 9999,
    }),
  });
  assert.equal(invalidRelation.status, 400);
});

test("usuario crea, admin edita y borra; PATCH y errores HTTP conservan su semántica", async () => {
  const userToken = token("usuario");
  const adminToken = token("admin");
  const created = await fetch(`${baseUrl}/api/productos`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${userToken}` },
    body: JSON.stringify({
      nombre: "Capuchino de prueba",
      descripcion: "Espresso con leche",
      precio: 8.5,
      imagenUrl: "https://ejemplo.com/capuchino.jpg",
      fecha: "2026-12-11T09:00:00.000Z",
      categoriaId: 1,
    }),
  });
  assert.equal(created.status, 201);
  const producto = await created.json();
  assert.equal(producto.stock, 0);
  assert.equal(producto.descripcion, "Espresso con leche");
  assert.equal(producto.imagenUrl, "https://ejemplo.com/capuchino.jpg");
  assert.equal(producto.categoria.nombre, "Bebidas calientes");

  const userEdit = await fetch(`${baseUrl}/api/productos/${producto.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ stock: 7 }),
  });
  assert.equal(userEdit.status, 403);

  const adminEdit = await fetch(`${baseUrl}/api/productos/${producto.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ stock: 7 }),
  });
  assert.equal(adminEdit.status, 200);
  assert.equal((await adminEdit.json()).nombre, "Capuchino de prueba");

  const missing = await fetch(`${baseUrl}/api/productos/2147483647`, {
    method: "PUT",
    headers: { "content-type": "application/json", authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      nombre: "No existe",
      precio: 1,
      stock: 0,
      fecha: "2026-12-11T09:00:00.000Z",
    }),
  });
  assert.equal(missing.status, 404);

  const deleted = await fetch(`${baseUrl}/api/productos/${producto.id}`, {
    method: "DELETE",
    headers: { authorization: `Bearer ${adminToken}` },
  });
  assert.equal(deleted.status, 204);
  assert.equal((await fetch(`${baseUrl}/api/productos/${producto.id}`)).status, 404);
});

test("categorías devuelven sus productos relacionados", async () => {
  const response = await fetch(`${baseUrl}/api/categorias/1`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.nombre, "Bebidas calientes");
  assert.ok(Array.isArray(body.productos));
});

test("al eliminar una categoría los productos conservan su fila sin categoría", async () => {
  const response = await fetch(`${baseUrl}/api/categorias/1`, {
    method: "DELETE",
    headers: { authorization: `Bearer ${token("admin")}` },
  });
  assert.equal(response.status, 204);
  assert.equal(productos[0].categoriaId, null);
});
