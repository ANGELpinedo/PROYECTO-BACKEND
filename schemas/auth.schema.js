const { z } = require("zod");

const registroSchema = z.object({
  nombre: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150).transform((value) => value.toLowerCase()),
  telefono: z.string().trim().max(20).nullable().optional(),
  contrasena: z.string().min(8).max(72)
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "La contraseña no puede superar 72 bytes."),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(150).transform((value) => value.toLowerCase()),
  contrasena: z.string().min(1).max(72)
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "La contraseña no puede superar 72 bytes."),
});

module.exports = { registroSchema, loginSchema };
