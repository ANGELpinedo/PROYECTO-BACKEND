const { z } = require("zod");

const texto = (min = 2, max = 150) => z.string().trim().min(min).max(max);
const enteroPositivo = z.number().int().min(1).max(2147483647);
const enteroNoNegativo = z.number().int().min(0).max(2147483647);
const decimalPositivo = z.number().finite().positive().multipleOf(0.01);
const fechaSchema = z.union([z.string().datetime({ offset: true }), z.coerce.date()]).transform((value) => new Date(value));
const idOpcional = z.union([enteroPositivo, z.literal(null)]).optional();

const usuarioSchema = z.object({
  nombre: texto(2, 100),
  email: z.string().trim().toLowerCase().email().max(150),
  contrasena: z.string().min(8).max(128),
  telefono: z.union([z.string().trim().max(20), z.literal(null)]).optional(),
  rol: z.enum(["usuario", "admin"]).default("usuario"),
}).strict();

const usuarioPutSchema = usuarioSchema;
const usuarioPatchSchema = usuarioSchema.partial().omit({ contrasena: true }).extend({ contrasena: z.string().min(8).max(128).optional() }).strict();

const ventaSchema = z.object({
  usuarioId: idOpcional,
  formaPagoId: idOpcional,
  total: decimalPositivo,
  estado: texto(2, 30).default("pendiente"),
}).strict();

const ventaPatchSchema = ventaSchema.partial().strict();

const detalleSchema = z.object({
  pedidoId: enteroPositivo,
  productoId: enteroPositivo,
  cantidad: enteroPositivo,
  precioUnitario: decimalPositivo,
}).strict();

const detallePatchSchema = detalleSchema.partial().strict();

const envioSchema = z.object({
  pedidoId: enteroPositivo,
  direccion: texto(3, 500),
  ciudad: texto(2, 100),
  referencia: z.union([z.string().trim().max(500), z.literal(null)]).optional(),
  estadoEnvio: texto(2, 30).default("en_preparacion"),
  fechaEntrega: z.union([z.string().datetime({ offset: true }), z.literal(null)]).optional(),
}).strict();

const envioPatchSchema = envioSchema.partial().strict();

const recepcionSchema = z.object({
  proveedor: texto(2, 150),
  fecha: fechaSchema.optional(),
}).strict();

const recepcionPatchSchema = recepcionSchema.partial().strict();

const detalleRecepcionSchema = z.object({
  recepcionId: enteroPositivo,
  productoId: enteroPositivo,
  cantidad: enteroPositivo,
  estadoProducto: texto(2, 30).default("recibido"),
}).strict();

const detalleRecepcionPatchSchema = detalleRecepcionSchema.partial().strict();

const pagoSchema = z.object({
  pedidoId: enteroPositivo,
  formaPagoId: enteroPositivo,
  fecha: fechaSchema.optional(),
  monto: decimalPositivo,
  estado: texto(2, 30).default("Pendiente"),
}).strict();

const pagoPatchSchema = pagoSchema.partial().strict();

const carritoSchema = z.object({
  carritoId: enteroPositivo.optional(),
  usuarioId: enteroPositivo.optional(),
  productoId: enteroPositivo,
  cantidad: enteroPositivo,
}).strict().refine((value) => value.carritoId || value.usuarioId, {
  message: "Debe indicar carritoId o usuarioId.",
  path: ["carritoId"],
});

const carritoPatchSchema = z.object({ cantidad: enteroPositivo }).strict();

module.exports = {
  usuarioSchema,
  usuarioPutSchema,
  usuarioPatchSchema,
  ventaSchema,
  ventaPatchSchema,
  detalleSchema,
  detallePatchSchema,
  envioSchema,
  envioPatchSchema,
  recepcionSchema,
  recepcionPatchSchema,
  detalleRecepcionSchema,
  detalleRecepcionPatchSchema,
  pagoSchema,
  pagoPatchSchema,
  carritoSchema,
  carritoPatchSchema,
};
