const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const createRecepcionesRouter = require("../routes/recepciones.routes");

process.env.JWT_SECRET = "test-secret-with-more-than-thirty-two-bytes";

const recepciones = [];
const db = {
  $transaction: (queries) => Promise.all(queries),
  recepcion: {
    findMany: async () => recepciones,
    count: async () => recepciones.length,
    findUnique: async ({ where }) => recepciones.find((item) => item.id === where.id) || null,
    create: async ({ data }) => {
      const registro = { id: recepciones.length + 1, detalles: [], ...data };
      recepciones.push(registro);
      return registro;
    },
  },
};

let server;
let baseUrl;
const token = (rol) => jwt.sign({ rol }, process.env.JWT_SECRET, { subject: "1" });

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/recepciones", createRecepcionesRouter(db));
  app.use((error, req, res, next) => res.status(500).json({ error: error.message }));
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("recepciones protege el CRUD con JWT y rol admin", async () => {
  const sinToken = await fetch(`${baseUrl}/api/recepciones`);
  assert.equal(sinToken.status, 401);

  const usuario = await fetch(`${baseUrl}/api/recepciones`, {
    headers: { authorization: `Bearer ${token("usuario")}` },
  });
  assert.equal(usuario.status, 403);

  const creada = await fetch(`${baseUrl}/api/recepciones`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token("admin")}`,
    },
    body: JSON.stringify({ proveedor: "Proveedor Café", fecha: "2026-12-11T09:00:00.000Z" }),
  });
  assert.equal(creada.status, 201);
  assert.equal((await creada.json()).proveedor, "Proveedor Café");
});
