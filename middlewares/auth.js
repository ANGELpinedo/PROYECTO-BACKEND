const jwt = require("jsonwebtoken");

function secretDisponible(res) {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== "string" || Buffer.byteLength(secret) < 32) {
    res.status(503).json({ error: "La autenticación no está configurada correctamente." });
    return false;
  }
  return true;
}

function autenticar(req, res, next) {
  if (!secretDisponible(res)) return;
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Se requiere un token Bearer válido." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload || typeof payload !== "object" || !["admin", "usuario"].includes(payload.rol)) {
      return res.status(401).json({ error: "El token no es válido." });
    }
    req.usuario = { id: Number(payload.sub), rol: payload.rol };
    if (!Number.isSafeInteger(req.usuario.id) || req.usuario.id < 1) {
      return res.status(401).json({ error: "El token no es válido." });
    }
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "El token no es válido o ha vencido." });
    }
    next(error);
  }
}

function permitir(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({ error: "No tienes permiso para realizar esta acción." });
    }
    next();
  };
}

function parseId(req, res, next) {
  const id = Number(req.params.id);
  if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(id) || id > 2147483647) {
    return res.status(400).json({ error: "El id debe ser un entero positivo válido." });
  }
  req.recursoId = id;
  next();
}

module.exports = { autenticar, permitir, parseId };
