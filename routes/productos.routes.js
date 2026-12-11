const express = require("express");
const productos = require("../productos.controllers");
const validar = require("../middlewares/validar");
const { autenticar, permitir, parseId } = require("../middlewares/auth");
const {
  productoSchema,
  productoPutSchema,
  productoPatchSchema,
} = require("../schemas/producto.schema");

function reemplazarCategoriaOmitida(req, res, next) {
  if (!Object.hasOwn(req.body, "categoriaId")) req.body.categoriaId = null;
  next();
}

function createProductosRouter(database) {
  const router = express.Router();
  const controller = database ? productos.create(database) : productos;

  router.get("/", controller.listar);
  router.get("/:id", parseId, controller.obtener);
  router.post("/", autenticar, validar(productoSchema), controller.crear);
  router.put("/:id", autenticar, permitir("admin"), parseId, validar(productoPutSchema), reemplazarCategoriaOmitida, controller.actualizar);
  router.patch("/:id", autenticar, permitir("admin"), parseId, validar(productoPatchSchema), controller.actualizar);
  router.delete("/:id", autenticar, permitir("admin"), parseId, controller.eliminar);
  return router;
}

module.exports = createProductosRouter;
