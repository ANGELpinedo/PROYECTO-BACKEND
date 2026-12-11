const { z } = require("zod");

const categoriaSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres.").max(80),
  descripcion: z.string().trim().max(2000).nullable().optional(),
});

const categoriaPatchSchema = categoriaSchema.partial()
  .refine((value) => Object.keys(value).length > 0, "Envía al menos un campo para actualizar.");

module.exports = { categoriaSchema, categoriaPatchSchema };
