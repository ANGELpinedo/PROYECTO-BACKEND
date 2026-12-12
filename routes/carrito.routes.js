const createCrudRouter = require("./crud.routes");
const { carritoSchema, carritoPatchSchema } = require("../schemas/avanzados.schema");

module.exports = function createCarritoRouter(database) {
  return createCrudRouter(database, {
    model: "carritoItem",
    nombreLegible: "Item de carrito",
    include: { carrito: true, producto: true },
    createSchema: carritoSchema,
    putSchema: carritoSchema,
    patchSchema: carritoPatchSchema,
    prepararCrear: ({ usuarioId, ...data }) => data,
    prepararActualizar: (data) => data,
  });
};
