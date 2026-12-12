const express = require("express");
const validar = require("../middlewares/validar");
const { autenticar, permitir, parseId } = require("../middlewares/auth");
const { createCrudController } = require("../crud.controllers");

function createCrudRouter(database, config) {
  const router = express.Router();
  const controller = createCrudController(config.model, {
    database,
    include: config.include,
    nombreLegible: config.nombreLegible,
    ocultarPassword: config.ocultarPassword,
    prepararCrear: config.prepararCrear,
    prepararActualizar: config.prepararActualizar,
  });

  router.get("/", autenticar, permitir("admin"), controller.listar);
  router.get("/:id", autenticar, permitir("admin"), parseId, controller.obtener);
  router.post("/", autenticar, permitir("admin"), validar(config.createSchema), controller.crear);
  router.put("/:id", autenticar, permitir("admin"), parseId, validar(config.putSchema), controller.actualizar);
  router.patch("/:id", autenticar, permitir("admin"), parseId, validar(config.patchSchema), controller.actualizar);
  router.delete("/:id", autenticar, permitir("admin"), parseId, controller.eliminar);
  return router;
}

module.exports = createCrudRouter;
