module.exports = {
  openapi: "3.0.3",
  info: {
    title: "API de Cafetería",
    version: "1.0.0",
    description: "API REST para una cafetería con autenticación JWT, catálogo y una base relacional para ventas.",
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      ErrorValidacion: {
        type: "object",
        properties: {
          error: { type: "string", example: "Datos inválidos." },
          detalles: {
            type: "array",
            items: {
              type: "object",
              properties: {
                campo: { type: "string", example: "precio" },
                mensaje: { type: "string", example: "El precio debe ser mayor que 0." },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["General"],
        summary: "Comprueba la disponibilidad de la API",
        responses: {
          200: {
            description: "API disponible.",
            content: { "application/json": { example: { status: "ok" } } },
          },
        },
      },
    },
    "/api/saludo": {
      get: {
        tags: ["General"],
        summary: "Devuelve un saludo",
        responses: {
          200: {
            description: "Saludo devuelto.",
            content: { "application/json": { example: { mensaje: "Hola desde mi API" } } },
          },
        },
      },
    },
    "/api/yo": {
      get: {
        tags: ["General"],
        summary: "Devuelve información del autor",
        responses: {
          200: {
            description: "Información del autor.",
            content: { "application/json": { example: { Nombre: "Angel", Carrera: "Ing. en software" } } },
          },
        },
      },
    },
    "/api/edad/{anio}": {
      get: {
        tags: ["General"],
        summary: "Calcula la edad aproximada desde el año de nacimiento",
        parameters: [{
          name: "anio",
          in: "path",
          required: true,
          schema: { type: "integer", minimum: 1900 },
          example: 2000,
        }],
        responses: {
          200: {
            description: "Edad calculada.",
            content: { "application/json": { example: { edad: 26, año: 2000 } } },
          },
          400: { description: "Año de nacimiento inválido." },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Autenticación"],
        summary: "Registra una cuenta de usuario",
        description: "El rol siempre es usuario; el registro público no puede crear administradores.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nombre", "email", "contrasena"],
                properties: {
                  nombre: { type: "string", minLength: 2 },
                  email: { type: "string", format: "email" },
                  telefono: { type: "string", maxLength: 20, nullable: true },
                  contrasena: { type: "string", minLength: 8 },
                },
              },
              example: { nombre: "Ana Torres", email: "ana@example.com", telefono: "961111222", contrasena: "ClaveSegura123" },
            },
          },
        },
        responses: {
          201: { description: "Cuenta creada sin exponer la contraseña." },
          400: { description: "Datos inválidos.", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorValidacion" } } } },
          409: { description: "El email ya está registrado." },
          503: { description: "JWT_SECRET no está configurado." },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Autenticación"],
        summary: "Inicia sesión y obtiene un JWT",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "contrasena"],
                properties: {
                  email: { type: "string", format: "email" },
                  contrasena: { type: "string" },
                },
              },
              example: { email: "ana@example.com", contrasena: "ClaveSegura123" },
            },
          },
        },
        responses: {
          200: {
            description: "JWT válido por dos horas.",
            content: { "application/json": { example: { token: "<jwt>", usuario: { id: 1, nombre: "Ana Torres", email: "ana@example.com", telefono: "961111222", rol: "usuario" } } } },
          },
          400: { description: "Datos inválidos." },
          401: { description: "Email o contraseña incorrectos." },
          503: { description: "JWT_SECRET no está configurado." },
        },
      },
    },
    "/api/auth/perfil": {
      get: {
        tags: ["Autenticación"],
        summary: "Consulta el usuario autenticado",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Perfil sin contraseña." },
          401: { description: "Token ausente, inválido o vencido." },
          404: { description: "Usuario no encontrado." },
        },
      },
    },
    "/api/productos": {
      get: {
        tags: ["Productos"],
        summary: "Lista productos con paginación y filtros",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } },
          { name: "categoriaId", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "nombre", in: "query", schema: { type: "string" }, example: "café" },
        ],
        responses: {
          200: {
            description: "Lista de productos con categoría y metadatos de paginación.",
            content: {
              "application/json": {
                example: {
                  data: [{ id: 1, nombre: "Café americano", descripcion: "Café filtrado", precio: 6, stock: 50, categoriaId: 1, categoria: { id: 1, nombre: "Cafés Calientes" } }],
                  meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
                },
              },
            },
          },
          400: { description: "Parámetros de consulta inválidos." },
        },
      },
      post: {
        tags: ["Productos"],
        summary: "Crea un producto (usuario autenticado)",
        description: "Un usuario puede crear productos; solo un admin puede editarlos o eliminarlos.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nombre", "precio", "fecha"],
                properties: {
                  nombre: { type: "string", minLength: 3 },
                  descripcion: { type: "string", nullable: true },
                  precio: { type: "number", exclusiveMinimum: 0 },
                  stock: { type: "integer", minimum: 0, default: 0 },
                  imagenUrl: { type: "string", format: "uri", nullable: true },
                  fecha: { type: "string", format: "date-time" },
                  categoriaId: { type: "integer", nullable: true },
                },
              },
              example: { nombre: "Capuchino", descripcion: "Espresso con leche", precio: 8.5, stock: 40, imagenUrl: "https://ejemplo.com/capuchino.jpg", fecha: "2026-12-11T09:00:00.000Z", categoriaId: 1 },
            },
          },
        },
        responses: {
          201: { description: "Producto creado." },
          400: { description: "Datos inválidos o categoría inexistente." },
          401: { description: "Falta un JWT válido." },
        },
      },
    },
    "/api/productos/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        tags: ["Productos"],
        summary: "Obtiene un producto y su categoría",
        responses: { 200: { description: "Producto con categoría incluida." }, 400: { description: "ID inválido." }, 404: { description: "Producto no encontrado." } },
      },
      put: {
        tags: ["Productos"],
        summary: "Reemplaza un producto (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { nombre: "Capuchino grande", descripcion: "Espresso doble con leche", precio: 10, stock: 20, imagenUrl: "https://ejemplo.com/capuchino.jpg", fecha: "2026-12-11T09:00:00.000Z", categoriaId: 1 },
            },
          },
        },
        responses: { 200: { description: "Producto actualizado." }, 400: { description: "Datos o ID inválidos." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Producto no encontrado." } },
      },
      patch: {
        tags: ["Productos"],
        summary: "Actualiza parcialmente un producto (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { stock: 7 } } } },
        responses: { 200: { description: "Producto actualizado." }, 400: { description: "Datos o ID inválidos." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Producto no encontrado." } },
      },
      delete: {
        tags: ["Productos"],
        summary: "Elimina un producto (solo admin)",
        security: [{ bearerAuth: [] }],
        responses: { 204: { description: "Producto eliminado." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Producto no encontrado." } },
      },
    },
    "/api/categorias": {
      get: {
        tags: ["Categorías"],
        summary: "Lista categorías con sus productos",
        responses: { 200: { description: "Categorías con relación 1:N incluida." } },
      },
      post: {
        tags: ["Categorías"],
        summary: "Crea una categoría (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["nombre"], properties: { nombre: { type: "string", minLength: 2 }, descripcion: { type: "string", nullable: true } } }, example: { nombre: "Cafés Calientes", descripcion: "Expresos y cafés con leche" } } } },
        responses: { 201: { description: "Categoría creada." }, 400: { description: "Nombre inválido." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 409: { description: "El nombre ya existe." } },
      },
    },
    "/api/categorias/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        tags: ["Categorías"],
        summary: "Obtiene una categoría con sus productos",
        responses: { 200: { description: "Categoría con productos incluidos." }, 400: { description: "ID inválido." }, 404: { description: "Categoría no encontrada." } },
      },
      put: {
        tags: ["Categorías"],
        summary: "Reemplaza una categoría (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { nombre: "Postres" } } } },
        responses: { 200: { description: "Categoría actualizada." }, 400: { description: "Nombre o ID inválido." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Categoría no encontrada." }, 409: { description: "El nombre ya existe." } },
      },
      patch: {
        tags: ["Categorías"],
        summary: "Actualiza una categoría (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { nombre: "Postres y tortas" } } } },
        responses: { 200: { description: "Categoría actualizada." }, 400: { description: "Nombre o ID inválido." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Categoría no encontrada." } },
      },
      delete: {
        tags: ["Categorías"],
        summary: "Elimina una categoría y deja sus productos sin categoría (solo admin)",
        security: [{ bearerAuth: [] }],
        responses: { 204: { description: "Categoría eliminada; los productos relacionados conservan categoriaId nulo." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Categoría no encontrada." } },
      },
    },
    "/api/usuarios": {
      get: { tags: ["Administración"], summary: "Lista usuarios", security: [{ bearerAuth: [] }], responses: { 200: { description: "Usuarios paginados." }, 401: { description: "Falta autenticación." }, 403: { description: "Se requiere rol admin." } } },
      post: { tags: ["Administración"], summary: "Crea un usuario", security: [{ bearerAuth: [] }], responses: { 201: { description: "Usuario creado." }, 400: { description: "Datos inválidos." }, 401: { description: "Falta autenticación." }, 403: { description: "Se requiere rol admin." } } },
    },
    "/api/ventas": {
      get: { tags: ["Ventas"], summary: "Lista pedidos de venta", security: [{ bearerAuth: [] }], responses: { 200: { description: "Ventas paginadas." }, 401: { description: "Falta autenticación." }, 403: { description: "Se requiere rol admin." } } },
      post: { tags: ["Ventas"], summary: "Crea una venta", security: [{ bearerAuth: [] }], responses: { 201: { description: "Venta creada." }, 400: { description: "Datos o relación inválidos." } } },
    },
    "/api/detalles-venta": {
      get: { tags: ["Ventas"], summary: "Lista detalles de pedidos", security: [{ bearerAuth: [] }], responses: { 200: { description: "Detalles paginados." } } },
    },
    "/api/envios": {
      get: { tags: ["Ventas"], summary: "Lista envíos", security: [{ bearerAuth: [] }], responses: { 200: { description: "Envios paginados." } } },
    },
    "/api/pagos": {
      get: { tags: ["Pagos"], summary: "Lista pagos registrados", security: [{ bearerAuth: [] }], responses: { 200: { description: "Pagos paginados." }, 401: { description: "Falta autenticación." }, 403: { description: "Se requiere rol admin." } } },
      post: { tags: ["Pagos"], summary: "Registra un pago", security: [{ bearerAuth: [] }], responses: { 201: { description: "Pago creado." }, 400: { description: "Datos o relación inválidos." } } },
    },
    "/api/recepciones": {
      get: { tags: ["Recepciones"], summary: "Lista recepciones", security: [{ bearerAuth: [] }], responses: { 200: { description: "Recepciones paginadas." } } },
      post: { tags: ["Recepciones"], summary: "Crea una recepción", security: [{ bearerAuth: [] }], responses: { 201: { description: "Recepción creada." }, 400: { description: "Datos inválidos." } } },
    },
    "/api/detalles-recepcion": {
      get: { tags: ["Recepciones"], summary: "Lista detalles de recepción", security: [{ bearerAuth: [] }], responses: { 200: { description: "Detalles paginados." } } },
    },
    "/api/carrito": {
      get: { tags: ["Carrito"], summary: "Lista artículos de carrito", security: [{ bearerAuth: [] }], responses: { 200: { description: "Artículos paginados." } } },
    },
  },
};
