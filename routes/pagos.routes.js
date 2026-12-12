const createCrudRouter = require("./crud.routes");
const { pagoSchema, pagoPatchSchema } = require("../schemas/avanzados.schema");

module.exports = function createPagosRouter(database) {
  return createCrudRouter(database, {
    model: "pago",
    nombreLegible: "Pago",
    include: { pedido: true, formaPago: true },
    createSchema: pagoSchema,
    putSchema: pagoSchema,
    patchSchema: pagoPatchSchema,
  });
};
