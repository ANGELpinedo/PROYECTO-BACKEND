const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const bcrypt = require("bcryptjs");
const createAuthRouter = require("../routes/auth.routes");

process.env.JWT_SECRET = "test-secret-with-more-than-thirty-two-bytes";

const user = {
  id: 8,
  nombre: "Cafetería Admin",
  email: "admin@example.com",
  rol: "admin",
  passwordHash: "",
};
let createdData;

const db = {
  usuario: {
    create: async ({ data }) => {
      createdData = data;
      return { id: 9, nombre: data.nombre, email: data.email, telefono: data.telefono, rol: data.rol };
    },
    findUnique: async ({ where }) => where.id === user.id || where.email === user.email ? user : null,
  },
};

let server;
let baseUrl;

before(async () => {
  user.passwordHash = await bcrypt.hash("ClaveSegura123", 4);
  const app = express();
  app.use(express.json());
  app.use("/api/auth", createAuthRouter(db));
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("el registro guarda contraseña hasheada y no permite elegir rol admin", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      nombre: "Usuario Café",
      email: "USUARIO@example.com",
      telefono: "961111222",
      contrasena: "ClaveSegura123",
      rol: "admin",
    }),
  });
  assert.equal(response.status, 201);
  assert.equal(createdData.rol, "usuario");
  assert.equal(createdData.email, "usuario@example.com");
  assert.equal(createdData.telefono, "961111222");
  assert.notEqual(createdData.passwordHash, "ClaveSegura123");
  const body = await response.json();
  assert.equal(body.rol, "usuario");
  assert.equal(body.telefono, "961111222");
});

test("login emite JWT válido, rechaza contraseña errónea y protege el perfil", async () => {
  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: user.email, contrasena: "incorrecta" }),
  });
  assert.equal(badLogin.status, 401);

  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: user.email, contrasena: "ClaveSegura123" }),
  });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  const profile = await fetch(`${baseUrl}/api/auth/perfil`, {
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(profile.status, 200);
  assert.equal((await profile.json()).rol, "admin");

  const unauthorized = await fetch(`${baseUrl}/api/auth/perfil`);
  assert.equal(unauthorized.status, 401);
});
