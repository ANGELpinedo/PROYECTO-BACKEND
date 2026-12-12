const bcrypt = require("bcryptjs");
const createCrudRouter = require("./crud.routes");
const { usuarioSchema, usuarioPutSchema, usuarioPatchSchema } = require("../schemas/avanzados.schema");

function prepararUsuario({ contrasena, ...data }) {
  return { ...data, passwordHash: bcrypt.hashSync(contrasena, 10) };
}

function createUsuariosRouter(database) {
  return createCrudRouter(database, {
    model: "usuario",
    nombreLegible: "Usuario",
    include: { carrito: true, pedidos: true },
    ocultarPassword: true,
    prepararCrear: prepararUsuario,
    prepararActualizar: (data) => data.contrasena
      ? prepararUsuario(data)
      : ({ ...data }),
    createSchema: usuarioSchema,
    putSchema: usuarioPutSchema,
    patchSchema: usuarioPatchSchema,
  });
}

module.exports = createUsuariosRouter;
