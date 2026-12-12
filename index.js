require("dotenv").config();

const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi");
const productosRouter = require("./routes/productos.routes");
const categoriasRouter = require("./routes/categorias.routes");
const authRouter = require("./routes/auth.routes");
const usuariosRouter = require("./routes/usuarios.routes");
const ventasRouter = require("./routes/ventas.routes");
const detallesVentaRouter = require("./routes/detalles-venta.routes");
const enviosRouter = require("./routes/envios.routes");
const recepcionesRouter = require("./routes/recepciones.routes");
const detallesRecepcionRouter = require("./routes/detalles-recepcion.routes");
const carritoRouter = require("./routes/carrito.routes");
const pagosRouter = require("./routes/pagos.routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.use("/api/auth", authRouter());
app.use("/api/productos", productosRouter());
app.use("/api/categorias", categoriasRouter());
app.use("/api/usuarios", usuariosRouter());
app.use("/api/ventas", ventasRouter());
app.use("/api/detalles-venta", detallesVentaRouter());
app.use("/api/envios", enviosRouter());
app.use("/api/recepciones", recepcionesRouter());
app.use("/api/detalles-recepcion", detallesRecepcionRouter());
app.use("/api/carrito", carritoRouter());
app.use("/api/pagos", pagosRouter());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/saludo", (req, res) => res.json({ mensaje: "Hola desde mi API" }));
app.get("/api/yo", (req, res) => res.json({ Nombre: "Angel", Carrera: "Ing. en software" }));
app.get("/api/edad/:anio", (req, res) => {
  const anio = Number(req.params.anio);
  const actual = new Date().getFullYear();
  if (!Number.isInteger(anio) || anio < 1900 || anio > actual) {
    return res.status(400).json({ error: "Año inválido" });
  }
  res.json({ edad: actual - anio, año: anio });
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
