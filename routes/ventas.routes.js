const createCrudRouter = require("./crud.routes");
const { ventaSchema, ventaSchema: ventaPutSchema, ventaPatchSchema } = require("../schemas/avanzados.schema");

function createVentasRouter(database) {
  return createCrudRouter(database, {
    model: "pedido",
    nombreLegible: "Venta",
    include: { usuario: true, formaPago: true, detalles: true, envio: true },
    createSchema: ventaSchema,
    putSchema: ventaPutSchema,
    patchSchema: ventaPatchSchema,
  });
}

module.exports = createVentasRouter;
