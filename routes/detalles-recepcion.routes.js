const createCrudRouter = require("./crud.routes");
const { detalleRecepcionSchema, detalleRecepcionPatchSchema } = require("../schemas/avanzados.schema");

module.exports = function createDetallesRecepcionRouter(database) {
  return createCrudRouter(database, {
    model: "detalleRecepcion",
    nombreLegible: "Detalle de recepción",
    include: { recepcion: true, producto: true },
    createSchema: detalleRecepcionSchema,
    putSchema: detalleRecepcionSchema,
    patchSchema: detalleRecepcionPatchSchema,
  });
};
