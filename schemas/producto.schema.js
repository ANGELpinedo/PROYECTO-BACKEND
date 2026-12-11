const { z } = require("zod");

const fecha = z.string()
  .refine((value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(value);
    if (!match || Number.isNaN(Date.parse(value))) return false;
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return date.getUTCFullYear() === Number(match[1]) &&
      date.getUTCMonth() === Number(match[2]) - 1 &&
      date.getUTCDate() === Number(match[3]);
  }, "Debe ser una fecha válida.")
  .transform((value) => new Date(value));

const categoriaId = z.number().int().positive().nullable();

const campos = {
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres.").max(120),
  descripcion: z.string().trim().max(2000).nullable().optional(),
  precio: z.number()
    .positive("El precio debe ser mayor que 0.")
    .max(99999999.99)
    .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8, "El precio admite como máximo 2 decimales."),
  stock: z.number().int().min(0, "El stock no puede ser negativo.").max(2147483647),
  imagenUrl: z.string().url().max(2048).nullable().optional(),
  fecha,
  categoriaId: categoriaId.optional(),
};

const productoSchema = z.object({
  ...campos,
  stock: campos.stock.default(0),
});

const productoPutSchema = z.object(campos);

const productoPatchSchema = z.object(campos)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Envía al menos un campo para actualizar.");

module.exports = { productoSchema, productoPutSchema, productoPatchSchema };
