const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("./db/prisma");

function createAuthController(database = prisma) {
  function tokenDisponible(res) {
    const secret = process.env.JWT_SECRET;
    if (typeof secret !== "string" || Buffer.byteLength(secret) < 32) {
      res.status(503).json({ error: "La autenticación no está configurada correctamente." });
      return false;
    }
    return true;
  }

  async function registrar(req, res, next) {
    if (!tokenDisponible(res)) return;
    try {
      const passwordHash = await bcrypt.hash(req.body.contrasena, 12);
      const usuario = await database.usuario.create({
        data: {
          nombre: req.body.nombre,
          email: req.body.email,
          telefono: req.body.telefono,
          passwordHash,
          rol: "usuario",
        },
        select: { id: true, nombre: true, email: true, telefono: true, rol: true },
      });
      res.status(201).json(usuario);
    } catch (error) {
      if (error.code === "P2002") return res.status(409).json({ error: "Ya existe una cuenta con ese email." });
      next(error);
    }
  }

  async function iniciarSesion(req, res, next) {
    if (!tokenDisponible(res)) return;
    try {
      const usuario = await database.usuario.findUnique({ where: { email: req.body.email } });
      if (!usuario || !(await bcrypt.compare(req.body.contrasena, usuario.passwordHash))) {
        return res.status(401).json({ error: "Email o contraseña incorrectos." });
      }
      const token = jwt.sign(
        { rol: usuario.rol },
        process.env.JWT_SECRET,
        { subject: String(usuario.id), expiresIn: "2h" },
      );
      res.json({
        token,
        usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, telefono: usuario.telefono, rol: usuario.rol },
      });
    } catch (error) {
      next(error);
    }
  }

  async function perfil(req, res, next) {
    try {
      const usuario = await database.usuario.findUnique({
        where: { id: req.usuario.id },
        select: { id: true, nombre: true, email: true, telefono: true, rol: true },
      });
      if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });
      res.json(usuario);
    } catch (error) {
      next(error);
    }
  }

  return { registrar, iniciarSesion, perfil };
}

module.exports = createAuthController;
