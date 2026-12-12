const createCrudRouter = require("./crud.routes");
const { envioSchema, envioPatchSchema } = require("../schemas/avanzados.schema");

module.exports = function createEnviosRouter(database) {
  return createCrudRouter(database, {
    model: "envio",
    nombreLegible: "Envio",
    include: { pedido: true },
    createSchema: envioSchema,
    putSchema: envioSchema,
    patchSchema: envioPatchSchema,
  });
};
