const express = require("express");
const categorias = require("../categorias.controllers");
const validar = require("../middlewares/validar");
const { autenticar, permitir, parseId } = require("../middlewares/auth");
const { categoriaSchema, categoriaPatchSchema } = require("../schemas/categoria.schema");

function createCategoriasRouter(database) {
  const router = express.Router();
  const controller = database ? categorias.create(database) : categorias;

  router.get("/", controller.listar);
  router.get("/:id", parseId, controller.obtener);
  router.post("/", autenticar, permitir("admin"), validar(categoriaSchema), controller.crear);
  router.put("/:id", autenticar, permitir("admin"), parseId, validar(categoriaSchema), controller.actualizar);
  router.patch("/:id", autenticar, permitir("admin"), parseId, validar(categoriaPatchSchema), controller.actualizar);
  router.delete("/:id", autenticar, permitir("admin"), parseId, controller.eliminar);
  return router;
}

module.exports = createCategoriasRouter;
