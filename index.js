const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi.js");

const app = express();
const PORT = process.env.PORT || 3000;

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.get("/api/saludo", (req, res) => {
    res.json({ mensaje: "Hola desde mi API" });
});

app.get("/api/yo", (req, res) => {
    res.json({
        nombre: "Angel",
        carrera: "Ing. de Software"
    });
});

app.get("/api/:edad", (req, res) => {
    const año = Number(req.params.edad);
    const añoActual = new Date().getFullYear();

    if (!Number.isInteger(año) || año < 1900 || año > añoActual) {
        return res.status(400).json({ error: "El año de nacimiento debe ser un número válido" });
    }

    res.json({
        "año": año,
        edad: añoActual - año
    });
});

app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}/api-docs`));
