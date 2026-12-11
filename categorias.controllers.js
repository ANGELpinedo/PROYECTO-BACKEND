const prisma = require("./db/prisma");

function createCategoriasController(database = prisma) {
  async function listar(req, res, next) {
    try {
      const categorias = await database.categoria.findMany({
        orderBy: { id: "asc" },
        include: { productos: true },
      });
      res.json(categorias.map((categoria) => ({
        ...categoria,
        productos: categoria.productos.map((producto) => ({
          ...producto,
          precio: producto.precio == null ? null : Number(producto.precio),
        })),
      })));
    } catch (error) {
      next(error);
    }
  }

  async function obtener(req, res, next) {
    try {
      const categoria = await database.categoria.findUnique({
        where: { id: req.recursoId },
        include: { productos: true },
      });
      if (!categoria) return res.status(404).json({ error: "Categoría no encontrada." });
      res.json({
        ...categoria,
        productos: categoria.productos.map((producto) => ({
          ...producto,
          precio: producto.precio == null ? null : Number(producto.precio),
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  async function crear(req, res, next) {
    try {
      const categoria = await database.categoria.create({ data: req.body });
      res.status(201).json(categoria);
    } catch (error) {
      if (error.code === "P2002") return res.status(409).json({ error: "Ya existe una categoría con ese nombre." });
      next(error);
    }
  }

  async function actualizar(req, res, next) {
    try {
      res.json(await database.categoria.update({
        where: { id: req.recursoId },
        data: req.body,
      }));
    } catch (error) {
      if (error.code === "P2025") return res.status(404).json({ error: "Categoría no encontrada." });
      if (error.code === "P2002") return res.status(409).json({ error: "Ya existe una categoría con ese nombre." });
      next(error);
    }
  }

  async function eliminar(req, res, next) {
    try {
      await database.categoria.delete({ where: { id: req.recursoId } });
      res.status(204).end();
    } catch (error) {
      if (error.code === "P2025") return res.status(404).json({ error: "Categoría no encontrada." });
      if (error.code === "P2003") return res.status(409).json({ error: "No se puede eliminar una categoría que contiene productos." });
      next(error);
    }
  }

  return { listar, obtener, crear, actualizar, eliminar };
}

module.exports = Object.assign(createCategoriasController(prisma), {
  create: createCategoriasController,
});
