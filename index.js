require("dotenv").config();

const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi");
const productosRouter = require("./routes/productos.routes");
const categoriasRouter = require("./routes/categorias.routes");
const authRouter = require("./routes/auth.routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.use("/api/auth", authRouter());
app.use("/api/productos", productosRouter());
app.use("/api/categorias", categoriasRouter());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/saludo", (req, res) => res.json({ mensaje: "Hola desde mi API" }));
app.get("/api/yo", (req, res) => res.json({ nombre: "Angel", carrera: "Ing. de Software" }));
app.get("/api/edad/:anio", (req, res) => {
  const anio = Number(req.params.anio);
  const actual = new Date().getFullYear();
  if (!Number.isInteger(anio) || anio < 1900 || anio > actual) {
    return res.status(400).json({ error: `El año debe ser un número entre 1900 y ${actual}.` });
  }
  res.json({ anioNacimiento: anio, edad: actual - anio, aproximada: true });
});

app.get("/", (req, res) => res.redirect("/api-docs"));

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo JSON no es válido." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "El cuerpo de la solicitud es demasiado grande." });
  }
  console.error("Error en la solicitud:", error);
  res.status(500).json({ error: "Error interno del servidor." });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
}

module.exports = app;
