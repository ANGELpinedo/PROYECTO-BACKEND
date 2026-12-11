const prisma = require("./db/prisma");

function createProductosController(database = prisma) {
  const salida = (producto) => ({
    ...producto,
    precio: producto.precio == null ? null : Number(producto.precio),
  });

  function responderError(error, res, next) {
    if (error.code === "P2025") return res.status(404).json({ error: "Producto no encontrado." });
    if (error.code === "P2002") return res.status(409).json({ error: "Ya existe un registro con ese valor único." });
    if (error.code === "P2003") return res.status(400).json({ error: "La categoría indicada no existe." });
    next(error);
  }

  async function listar(req, res, next) {
    const page = Number(req.query.page === undefined ? 1 : req.query.page);
    const limit = Number(req.query.limit === undefined ? 10 : req.query.limit);
    const categoriaId = req.query.categoriaId === undefined ? undefined : Number(req.query.categoriaId);
    const nombre = typeof req.query.nombre === "string" ? req.query.nombre.trim() : undefined;

    if (!Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > 50 ||
        (req.query.categoriaId !== undefined && (!Number.isSafeInteger(categoriaId) || categoriaId < 1)) ||
        (req.query.nombre !== undefined && (!nombre || nombre.length > 120)) ||
        !Number.isSafeInteger((page - 1) * limit)) {
      return res.status(400).json({
        error: "Parámetros inválidos: page debe ser positivo, limit entre 1 y 50, categoriaId positivo y nombre no vacío.",
      });
    }

    const where = {
      ...(categoriaId === undefined ? {} : { categoriaId }),
      ...(nombre ? { nombre: { contains: nombre, mode: "insensitive" } } : {}),
    };

    try {
      const [productos, total] = await database.$transaction([
        database.producto.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { id: "asc" },
          include: { categoria: true },
        }),
        database.producto.count({ where }),
      ]);
      res.json({
        data: productos.map(salida),
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    } catch (error) {
      next(error);
    }
  }

  async function obtener(req, res, next) {
    try {
      const producto = await database.producto.findUnique({
        where: { id: req.recursoId },
        include: { categoria: true },
      });
      if (!producto) return res.status(404).json({ error: "Producto no encontrado." });
      res.json(salida(producto));
    } catch (error) {
      next(error);
    }
  }

  async function crear(req, res, next) {
    try {
      const producto = await database.producto.create({
        data: req.body,
        include: { categoria: true },
      });
      res.status(201).json(salida(producto));
    } catch (error) {
      responderError(error, res, next);
    }
  }

  async function actualizar(req, res, next) {
    try {
      const producto = await database.producto.update({
        where: { id: req.recursoId },
        data: req.body,
        include: { categoria: true },
      });
      res.json(salida(producto));
    } catch (error) {
      responderError(error, res, next);
    }
  }

  async function eliminar(req, res, next) {
    try {
      await database.producto.delete({ where: { id: req.recursoId } });
      res.status(204).end();
    } catch (error) {
      if (error.code === "P2025") return res.status(404).json({ error: "Producto no encontrado." });
      if (error.code === "P2003") return res.status(409).json({ error: "No se puede eliminar el producto porque tiene registros asociados." });
      next(error);
    }
  }

  return { listar, obtener, crear, actualizar, eliminar };
}

module.exports = Object.assign(createProductosController(prisma), {
  create: createProductosController,
});
