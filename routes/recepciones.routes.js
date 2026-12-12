const createCrudRouter = require("./crud.routes");
const { recepcionSchema, recepcionPatchSchema } = require("../schemas/avanzados.schema");

module.exports = function createRecepcionesRouter(database) {
  return createCrudRouter(database, {
    model: "recepcion",
    nombreLegible: "Recepcion",
    include: { detalles: true },
    createSchema: recepcionSchema,
    putSchema: recepcionSchema,
    patchSchema: recepcionPatchSchema,
  });
};
