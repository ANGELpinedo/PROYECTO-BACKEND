module.exports = {
    openapi: "3.0.3",
    info: {
        title: "Mi primera API en express",
        version: "1.0.0",
        description: "Backend Developer Web"
    },
    paths: {
        "/api/saludo": {
            get: {
                tags: ["General"],
                summary: "Devuelve un saludo",
                description: "Devuelve un saludo",
                responses: {
                    200: {
                        description: "Saludo devuelto correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Hola desde mi API"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/yo": {
            get: {
                tags: ["General"],
                summary: "Devuelve mi nombre y carrera",
                description: "Devuelve el nombre y la carrera del autor de la API",
                responses: {
                    200: {
                        description: "Información devuelta correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    nombre: "Angel",
                                    carrera: "Ing. de Software"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/posts": {
            get: {
                tags: ["Posts"],
                summary: "Lista todos los posts",
                description: "Devuelve el listado de posts almacenados",
                responses: {
                    200: {
                        description: "Listado devuelto correctamente",
                        content: {
                            "application/json": {
                                example: [
                                    {
                                        id: 1,
                                        titulo: "Bienvenido a mi API",
                                        contenido: "Esta es la primera entrada del blog de mi API en Express.",
                                        autor: "Angel",
                                        createdAt: "2026-01-05T10:00:00.000Z"
                                    }
                                ]
                            }
                        }
                    }
                }
            },
            post: {
                tags: ["Posts"],
                summary: "Crea un nuevo post",
                description: "Crea un post a partir del titulo, contenido y autor enviados",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["titulo", "contenido", "autor"],
                                properties: {
                                    titulo: { type: "string" },
                                    contenido: { type: "string" },
                                    autor: { type: "string" }
                                }
                            },
                            example: {
                                titulo: "Mi nuevo post",
                                contenido: "Contenido del post",
                                autor: "Angel"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Post creado correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    id: 6,
                                    titulo: "Mi nuevo post",
                                    contenido: "Contenido del post",
                                    autor: "Angel",
                                    createdAt: "2026-02-09T10:00:00.000Z"
                                }
                            }
                        }
                    },
                    400: {
                        description: "Datos incompletos",
                        content: {
                            "application/json": {
                                example: {
                                    error: "Los campos titulo, contenido y autor son obligatorios"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/usuarios": {
            get: {
                tags: ["Usuarios"],
                summary: "Lista todos los usuarios",
                description: "Devuelve el listado de usuarios registrados",
                responses: {
                    200: {
                        description: "Listado devuelto correctamente",
                        content: {
                            "application/json": {
                                example: [
                                    {
                                        id: 1,
                                        nombre: "Ana",
                                        email: "ana@mail.com"
                                    }
                                ]
                            }
                        }
                    }
                }
            },
            post: {
                tags: ["Usuarios"],
                summary: "Registra un nuevo usuario",
                description: "Registra un usuario a partir del nombre y el email enviados",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["nombre", "email"],
                                properties: {
                                    nombre: { type: "string" },
                                    email: { type: "string" }
                                }
                            },
                            example: {
                                nombre: "Luis",
                                email: "luis@mail.com"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Usuario registrado correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Usuario registrado",
                                    data: {
                                        id: 2,
                                        nombre: "Luis",
                                        email: "luis@mail.com"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/comentarios": {
            get: {
                tags: ["Comentarios"],
                summary: "Lista todos los comentarios",
                description: "Devuelve el listado de comentarios",
                responses: {
                    200: {
                        description: "Listado devuelto correctamente",
                        content: {
                            "application/json": {
                                example: [
                                    {
                                        id: 1,
                                        postId: 1,
                                        texto: "Buen post"
                                    }
                                ]
                            }
                        }
                    }
                }
            },
            post: {
                tags: ["Comentarios"],
                summary: "Agrega un nuevo comentario",
                description: "Agrega un comentario a partir del postId y el texto enviados",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["postId", "texto"],
                                properties: {
                                    postId: { type: "integer" },
                                    texto: { type: "string" }
                                }
                            },
                            example: {
                                postId: 1,
                                texto: "Muy buen post"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Comentario agregado correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Comentario agregado",
                                    data: {
                                        id: 2,
                                        postId: 1,
                                        texto: "Muy buen post"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/login": {
            post: {
                tags: ["Login"],
                summary: "Inicia sesión",
                description: "Valida el email enviado y devuelve un token de demostración",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email"],
                                properties: {
                                    email: { type: "string" }
                                }
                            },
                            example: {
                                email: "ana@mail.com"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Login exitoso",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Login exitoso",
                                    usuario: "ana@mail.com",
                                    token: "token-demo-123"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/categorias": {
            get: {
                tags: ["Categorías"],
                summary: "Lista todas las categorías",
                description: "Devuelve el listado de categorías",
                responses: {
                    200: {
                        description: "Listado devuelto correctamente",
                        content: {
                            "application/json": {
                                example: [
                                    {
                                        id: 1,
                                        nombre: "Backend"
                                    }
                                ]
                            }
                        }
                    }
                }
            },
            post: {
                tags: ["Categorías"],
                summary: "Crea una nueva categoría",
                description: "Crea una categoría a partir del nombre enviado",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["nombre"],
                                properties: {
                                    nombre: { type: "string" }
                                }
                            },
                            example: {
                                nombre: "Frontend"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Categoría creada correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Categoría creada",
                                    data: {
                                        id: 2,
                                        nombre: "Frontend"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/productos": {
            get: {
                tags: ["Productos"],
                summary: "Lista todos los productos",
                description: "Devuelve el listado de productos",
                responses: {
                    200: {
                        description: "Listado devuelto correctamente",
                        content: {
                            "application/json": {
                                example: [
                                    {
                                        id: 1,
                                        nombre: "Café",
                                        precio: 10,
                                        stock: 20
                                    }
                                ]
                            }
                        }
                    }
                }
            }
        },
        "/api/posts/{id}": {
            put: {
                tags: ["Posts"],
                summary: "Actualiza un post",
                description: "Reemplaza los datos de un post existente",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        description: "ID del post",
                        schema: { type: "integer" },
                        example: 1
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    titulo: { type: "string" },
                                    contenido: { type: "string" },
                                    autor: { type: "string" }
                                }
                            },
                            example: {
                                titulo: "Post actualizado",
                                contenido: "Nuevo contenido"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Post actualizado correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Post actualizado",
                                    data: {
                                        id: 1,
                                        titulo: "Post actualizado",
                                        contenido: "Nuevo contenido"
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Post no encontrado",
                        content: {
                            "application/json": {
                                example: { error: "Post no encontrado" }
                            }
                        }
                    }
                }
            }
        },
        "/api/usuarios/{id}": {
            put: {
                tags: ["Usuarios"],
                summary: "Actualiza un usuario",
                description: "Reemplaza los datos de un usuario existente",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        description: "ID del usuario",
                        schema: { type: "integer" },
                        example: 1
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    nombre: { type: "string" },
                                    email: { type: "string" }
                                }
                            },
                            example: {
                                nombre: "Ana María",
                                email: "ana.maria@mail.com"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Usuario actualizado correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Usuario actualizado",
                                    data: {
                                        id: 1,
                                        nombre: "Ana María",
                                        email: "ana.maria@mail.com"
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Usuario no encontrado",
                        content: {
                            "application/json": {
                                example: { error: "Usuario no encontrado" }
                            }
                        }
                    }
                }
            }
        },
        "/api/comentarios/{id}": {
            put: {
                tags: ["Comentarios"],
                summary: "Actualiza un comentario",
                description: "Reemplaza los datos de un comentario existente",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        description: "ID del comentario",
                        schema: { type: "integer" },
                        example: 1
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    postId: { type: "integer" },
                                    texto: { type: "string" }
                                }
                            },
                            example: {
                                postId: 1,
                                texto: "Comentario actualizado"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Comentario actualizado correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Comentario actualizado",
                                    data: {
                                        id: 1,
                                        postId: 1,
                                        texto: "Comentario actualizado"
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Comentario no encontrado",
                        content: {
                            "application/json": {
                                example: { error: "Comentario no encontrado" }
                            }
                        }
                    }
                }
            }
        },
        "/api/productos/{id}": {
            put: {
                tags: ["Productos"],
                summary: "Actualiza un producto",
                description: "Reemplaza los datos de un producto existente",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        description: "ID del producto",
                        schema: { type: "integer" },
                        example: 1
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    nombre: { type: "string" },
                                    precio: { type: "number" },
                                    stock: { type: "integer" }
                                }
                            },
                            example: {
                                nombre: "Café molido",
                                precio: 12,
                                stock: 15
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Producto actualizado correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Producto actualizado",
                                    data: {
                                        id: 1,
                                        nombre: "Café molido",
                                        precio: 12,
                                        stock: 15
                                    }
                                }
                            }
                        }
                    },
                    404: {
                        description: "Producto no encontrado",
                        content: {
                            "application/json": {
                                example: { error: "Producto no encontrado" }
                            }
                        }
                    }
                }
            }
        },
        "/api/configuracion/{usuarioId}": {
            put: {
                tags: ["Configuración"],
                summary: "Actualiza la configuración de un usuario",
                description: "Guarda la configuración del usuario indicado",
                parameters: [
                    {
                        name: "usuarioId",
                        in: "path",
                        required: true,
                        description: "ID del usuario",
                        schema: { type: "string" },
                        example: "1"
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    tema: { type: "string" },
                                    idioma: { type: "string" }
                                }
                            },
                            example: {
                                tema: "claro",
                                idioma: "en"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Configuración actualizada correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Configuración actualizada",
                                    data: {
                                        tema: "claro",
                                        idioma: "en"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/{edad}": {
            get: {
                tags: ["General"],
                summary: "Calcula la edad a partir del año de nacimiento",
                description: "Recibe el año de nacimiento como parámetro y devuelve la edad actual",
                parameters: [
                    {
                        name: "edad",
                        in: "path",
                        required: true,
                        description: "Año de nacimiento de la persona",
                        schema: {
                            type: "integer",
                            minimum: 1900,
                            maximum: 2026
                        },
                        example: 2000
                    }
                ],
                responses: {
                    200: {
                        description: "Edad calculada correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    "año": 2000,
                                    edad: 26
                                }
                            }
                        }
                    },
                    400: {
                        description: "Año de nacimiento inválido",
                        content: {
                            "application/json": {
                                example: {
                                    error: "El año de nacimiento debe ser un número válido"
                                }
                            }
                        }
                    }
                }
            }
        }
    }
};

module.exports.components = {
    securitySchemes: {
        bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT"
        }
    }
};

const authRequired = [{ bearerAuth: [] }];
const validationError = {
    description: "Datos o parámetros inválidos",
    content: {
        "application/json": {
            example: {
                error: "Datos inválidos.",
                detalles: [{ campo: "precio", mensaje: "El precio debe ser mayor que 0." }]
            }
        }
    }
};
const missingError = {
    description: "Registro no encontrado",
    content: { "application/json": { example: { error: "Producto no encontrado." } } }
};

Object.assign(module.exports.paths, {
    "/api/auth/register": {
        post: {
            tags: ["Autenticación"],
            summary: "Registra una cuenta de usuario",
            description: "Las cuentas nuevas siempre tienen rol usuario; el registro público no puede crear administradores.",
            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        example: { nombre: "Ana Torres", email: "ana@example.com", contrasena: "ClaveSegura123" }
                    }
                }
            },
            responses: {
                201: { description: "Usuario creado; no se devuelve la contraseña." },
                400: validationError,
                409: { description: "El email ya está registrado." },
                503: { description: "JWT_SECRET no está configurado." }
            }
        }
    },
    "/api/auth/login": {
        post: {
            tags: ["Autenticación"],
            summary: "Inicia sesión y obtiene un JWT",
            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        example: { email: "ana@example.com", contrasena: "ClaveSegura123" }
                    }
                }
            },
            responses: {
                200: {
                    description: "Token válido por dos horas",
                    content: {
                        "application/json": {
                            example: { token: "<jwt>", usuario: { id: 1, nombre: "Ana Torres", email: "ana@example.com", rol: "usuario" } }
                        }
                    }
                },
                400: validationError,
                401: { description: "Credenciales incorrectas." },
                503: { description: "JWT_SECRET no está configurado." }
            }
        }
    },
    "/api/auth/perfil": {
        get: {
            tags: ["Autenticación"],
            summary: "Consulta el usuario autenticado",
            security: authRequired,
            responses: {
                200: { description: "Perfil sin contraseña." },
                401: { description: "Token ausente, inválido o vencido." },
                404: { description: "Usuario no encontrado." }
            }
        }
    },
    "/api/productos": {
        get: {
            tags: ["Productos"],
            summary: "Lista productos con paginación, filtros y categoría",
            parameters: [
                { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
                { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } },
                { name: "categoriaId", in: "query", schema: { type: "integer", minimum: 1 } },
                { name: "nombre", in: "query", schema: { type: "string" }, example: "café" }
            ],
            responses: {
                200: {
                    description: "Lista filtrada con total y páginas.",
                    content: {
                        "application/json": {
                            example: {
                                data: [{ id: 1, nombre: "Café americano", precio: 6, stock: 50, categoriaId: 1, categoria: { id: 1, nombre: "Bebidas calientes" } }],
                                meta: { page: 1, limit: 10, total: 1, totalPages: 1 }
                            }
                        }
                    }
                },
                400: validationError
            }
        },
        post: {
            tags: ["Productos"],
            summary: "Crea un producto (usuario autenticado)",
            description: "Un usuario puede crear productos; solo un admin puede editarlos o eliminarlos.",
            security: authRequired,
            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            required: ["nombre", "precio", "fecha"],
                            properties: {
                                nombre: { type: "string", minLength: 3 },
                                precio: { type: "number", exclusiveMinimum: 0, example: 6.5 },
                                stock: { type: "integer", minimum: 0, default: 0 },
                                fecha: { type: "string", format: "date-time" },
                                categoriaId: { type: "integer", nullable: true }
                            }
                        },
                        example: { nombre: "Capuchino", precio: 8.5, stock: 40, fecha: "2026-12-11T09:00:00.000Z", categoriaId: 1 }
                    }
                }
            },
            responses: {
                201: { description: "Producto creado." },
                400: validationError,
                401: { description: "Falta un JWT válido." },
                409: { description: "Conflicto con un valor único." }
            }
        }
    },
    "/api/productos/{id}": {
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
        get: {
            tags: ["Productos"],
            summary: "Obtiene un producto y su categoría",
            responses: { 200: { description: "Producto con categoría incluida." }, 400: validationError, 404: missingError }
        },
        put: {
            tags: ["Productos"],
            summary: "Reemplaza un producto (solo admin)",
            security: authRequired,
            requestBody: { required: true, content: { "application/json": { example: { nombre: "Capuchino grande", precio: 10, stock: 20, fecha: "2026-12-11T09:00:00.000Z", categoriaId: 1 } } } },
            responses: { 200: { description: "Producto actualizado." }, 400: validationError, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: missingError }
        },
        patch: {
            tags: ["Productos"],
            summary: "Actualiza parcialmente un producto (solo admin)",
            security: authRequired,
            requestBody: { required: true, content: { "application/json": { example: { stock: 7 } } } },
            responses: { 200: { description: "Producto actualizado." }, 400: validationError, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: missingError }
        },
        delete: {
            tags: ["Productos"],
            summary: "Elimina un producto (solo admin)",
            security: authRequired,
            responses: { 204: { description: "Producto eliminado." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: missingError }
        }
    },
    "/api/categorias": {
        get: {
            tags: ["Categorías"],
            summary: "Lista categorías con sus productos",
            responses: { 200: { description: "Categorías con relación 1:N incluida." } }
        },
        post: {
            tags: ["Categorías"],
            summary: "Crea una categoría (solo admin)",
            security: authRequired,
            requestBody: { required: true, content: { "application/json": { example: { nombre: "Bebidas calientes" } } } },
            responses: { 201: { description: "Categoría creada." }, 400: validationError, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 409: { description: "El nombre ya existe." } }
        }
    },
    "/api/categorias/{id}": {
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
        get: {
            tags: ["Categorías"],
            summary: "Obtiene una categoría con sus productos",
            responses: { 200: { description: "Categoría con productos incluidos." }, 400: validationError, 404: { description: "Categoría no encontrada." } }
        },
        put: {
            tags: ["Categorías"],
            summary: "Reemplaza una categoría (solo admin)",
            security: authRequired,
            requestBody: { required: true, content: { "application/json": { example: { nombre: "Postres" } } } },
            responses: { 200: { description: "Categoría actualizada." }, 400: validationError, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Categoría no encontrada." }, 409: { description: "Conflicto con una categoría existente." } }
        },
        patch: {
            tags: ["Categorías"],
            summary: "Actualiza una categoría (solo admin)",
            security: authRequired,
            requestBody: { required: true, content: { "application/json": { example: { nombre: "Postres y tortas" } } } },
            responses: { 200: { description: "Categoría actualizada." }, 400: validationError, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Categoría no encontrada." } }
        },
        delete: {
            tags: ["Categorías"],
            summary: "Elimina una categoría sin productos (solo admin)",
            security: authRequired,
            responses: { 204: { description: "Categoría eliminada." }, 401: { description: "Falta un JWT válido." }, 403: { description: "Se requiere rol admin." }, 404: { description: "Categoría no encontrada." }, 409: { description: "La categoría aún tiene productos." } }
        }
    }
});

delete module.exports.paths["/api/login"];

module.exports.info = {
    title: "API de Cafetería",
    version: "1.0.0",
    description: "API REST de cafetería con autenticación JWT, productos, categorías y validaciones."
};

const rutasPublicadas = new Set([
    "/api/saludo",
    "/api/yo",
    "/api/edad/{anio}",
    "/health",
    "/api/auth/register",
    "/api/auth/login",
    "/api/auth/perfil",
    "/api/productos",
    "/api/productos/{id}",
    "/api/categorias",
    "/api/categorias/{id}"
]);
for (const ruta of Object.keys(module.exports.paths)) {
    if (!rutasPublicadas.has(ruta)) delete module.exports.paths[ruta];
}

module.exports.paths["/api/edad/{anio}"] = {
    get: {
        tags: ["General"],
        summary: "Calcula la edad aproximada por año de nacimiento",
        parameters: [{
            name: "anio",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1900 },
            example: 2000
        }],
        responses: {
            200: {
                description: "Edad aproximada calculada.",
                content: { "application/json": { example: { anioNacimiento: 2000, edad: 26, aproximada: true } } }
            },
            400: validationError
        }
    }
};
module.exports.paths["/health"] = {
    get: {
        tags: ["General"],
        summary: "Comprueba que la API está disponible",
        responses: { 200: { description: "API disponible.", content: { "application/json": { example: { status: "ok" } } } } }
    }
};
