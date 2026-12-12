const createCrudRouter = require("./crud.routes");
const { detalleSchema, detallePatchSchema } = require("../schemas/avanzados.schema");

module.exports = function createDetallesVentaRouter(database) {
  return createCrudRouter(database, {
    model: "pedidoDetalle",
    nombreLegible: "Detalle de venta",
    include: { pedido: true, producto: true },
    createSchema: detalleSchema,
    putSchema: detalleSchema,
    patchSchema: detallePatchSchema,
  });
};
