const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const { Prisma, PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const usuariosEjemplo = [
  { nombre: "Maria", apellido: "Lopez", direccion: "Jr. Lima 123", email: "maria.lopez@cafeteria.com", telefono: "987654321" },
  { nombre: "Juan", apellido: "Perez", direccion: "Av. Peru 456", email: "juan.perez@cafeteria.com", telefono: "986543210" },
  { nombre: "Ana", apellido: "Torres", direccion: "Jr. San Martin 234", email: "ana.torres@cafeteria.com", telefono: "985432109" },
  { nombre: "Pedro", apellido: "Diaz", direccion: "Av. Amazonas 567", email: "pedro.diaz@cafeteria.com", telefono: "984321098" },
  { nombre: "Carla", apellido: "Rojas", direccion: "Jr. Bolivar 789", email: "carla.rojas@cafeteria.com", telefono: "983210987" },
];

const categoriasEjemplo = [
  { nombre: "Cafés Calientes", descripcion: "Expresos, americanos y cafés con leche recién preparados" },
  { nombre: "Bebidas Frías", descripcion: "Frappés, cold brew y cafés helados" },
  { nombre: "Postres y Pastelería", descripcion: "Tortas, croissants y dulces artesanales" },
  { nombre: "Sándwiches y Salados", descripcion: "Opciones saladas para desayuno o media tarde" },
  { nombre: "Café en Grano", descripcion: "Bolsas de café tostado de origen para llevar a casa" },
];

const productosEjemplo = [
  {
    nombre: "Cappuccino Clásico",
    descripcion: "Espresso doble con leche vaporizada y espuma cremosa",
    precio: "12.50",
    stock: 50,
    imagenUrl: "https://ejemplo.com/cappuccino.jpg",
    categoria: "Cafés Calientes",
  },
  {
    nombre: "Frappé de Caramelo",
    descripcion: "Café helado batido con salsa de caramelo y crema chantilly",
    precio: "16.00",
    stock: 35,
    imagenUrl: "https://ejemplo.com/frappe.jpg",
    categoria: "Bebidas Frías",
  },
  {
    nombre: "Cheesecake de Maracuyá",
    descripcion: "Porción de tarta de queso cremosa con jalea de maracuyá",
    precio: "14.00",
    stock: 20,
    imagenUrl: "https://ejemplo.com/cheesecake.jpg",
    categoria: "Postres y Pastelería",
  },
  {
    nombre: "Croissant Mixto",
    descripcion: "Croissant artesanal relleno de jamón inglés y queso edam",
    precio: "11.50",
    stock: 25,
    imagenUrl: "https://ejemplo.com/croissant.jpg",
    categoria: "Sándwiches y Salados",
  },
  {
    nombre: "Café Tostado Villa Rica 250g",
    descripcion: "Café arábica de tueste medio en grano entero",
    precio: "28.00",
    stock: 40,
    imagenUrl: "https://ejemplo.com/grano.jpg",
    categoria: "Café en Grano",
  },
];

const formasPagoEjemplo = [
  { nombre: "Yape", descripcion: "Pago rápido mediante código QR o número celular Yape" },
  { nombre: "Plin", descripcion: "Transferencia inmediata interbancaria con Plin" },
  { nombre: "Tarjeta de Crédito / Débito", descripcion: "Pago con Visa, Mastercard o American Express" },
  { nombre: "Efectivo contra entrega", descripcion: "Pago en efectivo al recibir el pedido en domicilio o tienda" },
  { nombre: "Transferencia Bancaria", descripcion: "Depósito directo a cuenta BCP o Interbank" },
];

async function upsertNamed(model, data) {
  const existing = await model.findUnique({ where: { nombre: data.nombre } });
  return existing
    ? model.update({ where: { id: existing.id }, data })
    : model.create({ data });
}

async function main() {
  const usuarios = [];
  for (const data of usuariosEjemplo) {
    const existing = await prisma.usuario.findUnique({ where: { email: data.email } });
    usuarios.push(existing || await prisma.usuario.create({
      data: {
        ...data,
        rol: "usuario",
        passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12),
      },
    }));
  }

  const categorias = new Map();
  for (const data of categoriasEjemplo) {
    const categoria = await upsertNamed(prisma.categoria, data);
    categorias.set(data.nombre, categoria);
  }

  const productos = new Map();
  for (const data of productosEjemplo) {
    const categoria = categorias.get(data.categoria);
    const productoData = {
      nombre: data.nombre,
      descripcion: data.descripcion,
      precio: new Prisma.Decimal(data.precio),
      stock: data.stock,
      imagenUrl: data.imagenUrl,
      categoriaId: categoria.id,
    };
    const existing = await prisma.producto.findFirst({ where: { nombre: data.nombre } });
    const producto = existing
      ? await prisma.producto.update({ where: { id: existing.id }, data: productoData })
      : await prisma.producto.create({ data: productoData });
    productos.set(data.nombre, producto);
  }

  const formasPago = new Map();
  for (const data of formasPagoEjemplo) {
    formasPago.set(data.nombre, await upsertNamed(prisma.formaPago, data));
  }

  const carritos = [];
  for (const usuario of usuarios) {
    const existing = await prisma.carrito.findUnique({ where: { usuarioId: usuario.id } });
    carritos.push(existing || await prisma.carrito.create({ data: { usuarioId: usuario.id } }));
  }

  const itemsCarrito = [
    { carrito: 1, producto: "Cappuccino Clásico", cantidad: 2 },
    { carrito: 1, producto: "Cheesecake de Maracuyá", cantidad: 1 },
    { carrito: 2, producto: "Frappé de Caramelo", cantidad: 1 },
    { carrito: 3, producto: "Croissant Mixto", cantidad: 2 },
    { carrito: 4, producto: "Café Tostado Villa Rica 250g", cantidad: 1 },
  ];
  for (const item of itemsCarrito) {
    const data = {
      cantidad: item.cantidad,
      subtotal: new Prisma.Decimal(productos.get(item.producto).precio).mul(item.cantidad),
      carritoId: carritos[item.carrito].id,
      productoId: productos.get(item.producto).id,
    };
    await prisma.carritoItem.upsert({
      where: { carritoId_productoId: { carritoId: data.carritoId, productoId: data.productoId } },
      create: data,
      update: { cantidad: data.cantidad, subtotal: data.subtotal },
    });
  }

  const pedidosEjemplo = [
    { usuario: 1, formaPago: "Yape", total: "39.00", estado: "entregado", creadoEn: "2026-12-10T16:30:00.000Z" },
    { usuario: 2, formaPago: "Tarjeta de Crédito / Débito", total: "16.00", estado: "preparando", creadoEn: "2026-12-10T17:00:00.000Z" },
    { usuario: 3, formaPago: "Plin", total: "23.00", estado: "pagado", creadoEn: "2026-12-10T17:30:00.000Z" },
    { usuario: 4, formaPago: "Efectivo contra entrega", total: "28.00", estado: "pendiente", creadoEn: "2026-12-11T08:30:00.000Z" },
    { usuario: 1, formaPago: "Yape", total: "25.00", estado: "entregado", creadoEn: "2026-12-11T09:15:00.000Z" },
  ];
  const pedidos = [];
  for (const data of pedidosEjemplo) {
    const pedidoData = {
      usuarioId: usuarios[data.usuario].id,
      formaPagoId: formasPago.get(data.formaPago).id,
      total: new Prisma.Decimal(data.total),
      estado: data.estado,
      creadoEn: new Date(data.creadoEn),
    };
    const existing = await prisma.pedido.findFirst({
      where: {
        ...pedidoData,
      },
    });
    pedidos.push(existing || await prisma.pedido.create({ data: pedidoData }));
  }

  const detallesPedido = [
    { pedido: 0, producto: "Cappuccino Clásico", cantidad: 2, precioUnitario: "12.50" },
    { pedido: 0, producto: "Cheesecake de Maracuyá", cantidad: 1, precioUnitario: "14.00" },
    { pedido: 1, producto: "Frappé de Caramelo", cantidad: 1, precioUnitario: "16.00" },
    { pedido: 2, producto: "Croissant Mixto", cantidad: 2, precioUnitario: "11.50" },
    { pedido: 3, producto: "Café Tostado Villa Rica 250g", cantidad: 1, precioUnitario: "28.00" },
    { pedido: 4, producto: "Cappuccino Clásico", cantidad: 2, precioUnitario: "12.50" },
  ];
  for (const detalle of detallesPedido) {
    const detalleData = {
      pedidoId: pedidos[detalle.pedido].id,
      productoId: productos.get(detalle.producto).id,
      cantidad: detalle.cantidad,
      precioUnitario: new Prisma.Decimal(detalle.precioUnitario),
      subtotal: new Prisma.Decimal(Number(detalle.cantidad) * Number(detalle.precioUnitario)),
    };
    const existing = await prisma.pedidoDetalle.findFirst({ where: detalleData });
    if (!existing) await prisma.pedidoDetalle.create({ data: detalleData });
  }

  const enviosEjemplo = [
    { pedido: 0, direccion: "Jr. Ucayali 450", ciudad: "Pucallpa", referencia: "A media cuadra de la Plaza de Armas", estadoEnvio: "entregado", fechaEntrega: "2026-12-10T16:30:00.000Z" },
    { pedido: 1, direccion: "Av. Centenario Km 4.2", ciudad: "Pucallpa", referencia: "Frente al grifo Primax, casa portón negro", estadoEnvio: "en_preparacion" },
    { pedido: 2, direccion: "Jr. Tarapacá 812", ciudad: "Pucallpa", referencia: "Segundo piso, timbre 201", estadoEnvio: "en_camino" },
    { pedido: 3, direccion: "Av. Sáenz Peña 320", ciudad: "Pucallpa", referencia: "Al costado de la farmacia", estadoEnvio: "en_preparacion" },
    { pedido: 4, direccion: "Jr. Ucayali 450", ciudad: "Pucallpa", referencia: "A media cuadra de la Plaza de Armas", estadoEnvio: "entregado", fechaEntrega: "2026-12-11T09:15:00.000Z" },
  ];
  const repartidores = ["Carlos", "Luis", "Pedro", "Jose", "Miguel"];
  enviosEjemplo.forEach((envio, index) => { envio.repartidor = repartidores[index]; });
  for (const envio of enviosEjemplo) {
    const pedidoId = pedidos[envio.pedido].id;
    const data = {
      pedidoId,
      direccion: envio.direccion,
      ciudad: envio.ciudad,
      referencia: envio.referencia,
      repartidor: envio.repartidor,
      estadoEnvio: envio.estadoEnvio,
      fechaEntrega: envio.fechaEntrega ? new Date(envio.fechaEntrega) : null,
    };
    await prisma.envio.upsert({
      where: { pedidoId },
      create: data,
      update: data,
    });
  }

  const pagosEjemplo = [
    { pedido: 0, formaPago: "Yape", monto: "39.00", estado: "Pagado" },
    { pedido: 1, formaPago: "Tarjeta de Crédito / Débito", monto: "16.00", estado: "Pagado" },
    { pedido: 2, formaPago: "Plin", monto: "23.00", estado: "Pagado" },
    { pedido: 3, formaPago: "Efectivo contra entrega", monto: "28.00", estado: "Pendiente" },
    { pedido: 4, formaPago: "Yape", monto: "25.00", estado: "Pagado" },
  ];
  for (const pago of pagosEjemplo) {
    await prisma.pago.upsert({
      where: { pedidoId: pedidos[pago.pedido].id },
      create: {
        pedidoId: pedidos[pago.pedido].id,
        formaPagoId: formasPago.get(pago.formaPago).id,
        monto: new Prisma.Decimal(pago.monto),
        estado: pago.estado,
      },
      update: { estado: pago.estado, monto: new Prisma.Decimal(pago.monto) },
    });
  }

  console.info("Se cargaron ejemplos de cafetería. Las cuentas de muestra tienen contraseñas aleatorias no publicadas.");
}

main()
  .catch((error) => {
    console.error("No se pudieron cargar los datos de ejemplo:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
