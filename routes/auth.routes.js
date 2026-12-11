const express = require("express");
const createAuthController = require("../auth.controllers");
const validar = require("../middlewares/validar");
const { autenticar } = require("../middlewares/auth");
const { registroSchema, loginSchema } = require("../schemas/auth.schema");

function createAuthRouter(database) {
  const router = express.Router();
  const controller = createAuthController(database);

  router.post("/register", validar(registroSchema), controller.registrar);
  router.post("/login", validar(loginSchema), controller.iniciarSesion);
  router.get("/perfil", autenticar, controller.perfil);
  return router;
}

module.exports = createAuthRouter;
