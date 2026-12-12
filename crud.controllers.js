const prisma = require("./db/prisma");
const bcrypt = require("bcryptjs");

function createCrudController(modelName, options = {}) {
  const nombreLegible = options.nombreLegible || modelName;

  function responderError(error, res, next) {
    if (error.code === "P2025") return res.status(404).json({ error: `${nombreLegible} no encontrado.` });
    if (error.code === "P2002") return res.status(409).json({ error: "Ya existe un registro con ese valor único." });
    if (error.code === "P2003") return res.status(400).json({ error: "Una relación indicada no existe." });
    return next(error);
  }

  function dataDeSalida(registro) {
    if (!registro) return registro;
    const salida = { ...registro };
    for (const clave of ["precio", "total", "precioUnitario"]) {
      if (Object.hasOwn(salida, clave) && salida[clave] != null) salida[clave] = Number(salida[clave]);
    }
    return salida;
  }

  async function listar(req, res, next) {
    const page = Number(req.query.page === undefined ? 1 : req.query.page);
    const limit = Number(req.query.limit === undefined ? 10 : req.query.limit);
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({ error: "Paginación inválida: page positivo y limit entre 1 y 50." });
    }

    try {
      const modelo = prisma[modelName];
      const database = options.database || modelo;
      const client = database === modelo ? prisma : options.database;
      const delegator = options.database ? options.database[modelName] : modelo;
      const [data, total] = await (options.database ? client.$transaction([delegator.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { id: "asc" }, include: options.include }), delegator.count()]) : prisma.$transaction([prisma[modelName].findMany({ skip: (page - 1) * limit, take: limit, orderBy: { id: "asc" }, include: options.include }), prisma[modelName].count()]));
      return res.json({ data: data.map(dataDeSalida), meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
    } catch (error) {
      return next(error);
    }
  }

  async function obtener(req, res, next) {
    try {
      const delegator = options.database ? options.database[modelName] : prisma[modelName];
      const registro = await delegator.findUnique({ where: { id: req.recursoId }, include: options.include });
      if (!registro) return res.status(404).json({ error: `${nombreLegible} no encontrado.` });
      if (options.ocultarPassword && typeof registro === "object") {
        delete registro.passwordHash;
        delete registro.contrasenaHash;
      }
      return res.json(dataDeSalida(registro));
    } catch (error) {
      return next(error);
    }
  }

  async function crear(req, res, next) {
    try {
      const delegator = options.database ? options.database[modelName] : prisma[modelName];
      const data = options.prepararCrear ? options.prepararCrear(req.body) : req.body;
      const registro = await delegator.create({ data, include: options.include });
      if (options.ocultarPassword) { delete registro.passwordHash; delete registro.contrasenaHash; }
      return res.status(201).json(dataDeSalida(registro));
    } catch (error) {
      return responderError(error, res, next);
    }
  }

  async function actualizar(req, res, next) {
    try {
      const delegator = options.database ? options.database[modelName] : prisma[modelName];
      const data = options.prepararActualizar ? options.prepararActualizar(req.body) : req.body;
      const registro = await delegator.update({ where: { id: req.recursoId }, data, include: options.include });
      if (options.ocultarPassword) { delete registro.passwordHash; delete registro.contrasenaHash; }
      return res.json(dataDeSalida(registro));
    } catch (error) {
      return responderError(error, res, next);
    }
  }

  async function eliminar(req, res, next) {
    try {
      const delegator = options.database ? options.database[modelName] : prisma[modelName];
      await delegator.delete({ where: { id: req.recursoId } });
      return res.status(204).end();
    } catch (error) {
      if (error.code === "P2025") return res.status(404).json({ error: `${nombreLegible} no encontrado.` });
      if (["P2003", "P2014"].includes(error.code)) return res.status(409).json({ error: `No se puede eliminar ${nombreLegible} porque tiene registros asociados.` });
      return next(error);
    }
  }

  return { listar, obtener, crear, actualizar, eliminar };
}

module.exports = { createCrudController };
