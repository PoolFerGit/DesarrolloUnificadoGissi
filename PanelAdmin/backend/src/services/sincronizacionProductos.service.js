import {buscarProductoPorId, registrarProducto, actualizarProductoPorId, listarProductos, eliminarProductoAdmin} from './productos.service.js';

import {listarCategoriasCatalogo, registrarProductoCatalogo, actualizarProductoCatalogo, buscarProductoCatalogoPorId, listarProductosCatalogo, verificarDependenciasProductoCatalogo, eliminarProductoCatalogo, registrarInventarioCatalogo, reemplazarInventarioCatalogo, eliminarInventarioCatalogo, buscarOCrearTallaCatalogo, buscarOCrearColorCatalogo} from './catalogo.service.js';

import {mapearProductoAGissi} from '../mappers/producto.mapper.js';
import adminPool from '../config/db.js';
import catalogoPool from '../config/dbCatalogo.js';

export async function crearProductoSincronizado(
    producto
) {

    const catalogoHost = String(process.env.CATALOGO_DB_HOST || '').toLowerCase();
    const adminHost = String(process.env.DB_HOST || '').toLowerCase();
    const mismoServidor =
        (catalogoHost === adminHost ||
            (['localhost', '127.0.0.1', '::1'].includes(catalogoHost) &&
             ['localhost', '127.0.0.1', '::1'].includes(adminHost))) &&
        Number(process.env.CATALOGO_DB_PORT) === Number(process.env.DB_PORT);

    if (mismoServidor) {
        const catalogoConexion = await catalogoPool.getConnection();
        try {
            await catalogoConexion.beginTransaction();
            const productoGissi = mapearProductoAGissi(producto);
            const catalogoNombre = String(process.env.CATALOGO_DB_NAME || '').replace(/[^a-zA-Z0-9_]/g, '');
            const adminNombre = String(process.env.DB_NAME || '').replace(/[^a-zA-Z0-9_]/g, '');
            const [resultadoCatalogo] = await catalogoConexion.query(
                `INSERT INTO ?? (producto_nombre, producto_descripcion, producto_precio, categoria_id, producto_destacado)
                 VALUES (?, ?, ?, ?, ?)`,
                [`${catalogoNombre}.producto`, productoGissi.producto_nombre, productoGissi.producto_descripcion,
                 productoGissi.producto_precio, productoGissi.categoria_id, productoGissi.producto_destacado]
            );
            const idProducto = resultadoCatalogo.insertId;
            await catalogoConexion.query(
                `INSERT INTO ?? (id_producto, tipo_producto, nombre, color, descripcion, precio, talla_tamano, imagen, activo)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [`${adminNombre}.productos`, idProducto, producto.tipo_producto, producto.nombre, producto.color,
                 producto.descripcion, producto.precio, producto.talla_tamano, producto.imagen, producto.activo ?? true]
            );
            let [tallas] = await catalogoConexion.query(
                `SELECT talla_id FROM ${catalogoNombre}.talla WHERE LOWER(talla_nombre)=LOWER(?) LIMIT 1`,
                [producto.talla_tamano || 'Única']
            );
            let tallaId = tallas[0]?.talla_id;
            if (!tallaId) {
                const [r] = await catalogoConexion.query(
                    `INSERT INTO ${catalogoNombre}.talla (talla_nombre) VALUES (?)`,
                    [producto.talla_tamano || 'Única']
                );
                tallaId = r.insertId;
            }
            let [colores] = await catalogoConexion.query(
                `SELECT color_id FROM ${catalogoNombre}.color WHERE LOWER(color_nombre)=LOWER(?) LIMIT 1`,
                [producto.color || 'Personalizado']
            );
            let colorId = colores[0]?.color_id;
            if (!colorId) {
                const [r] = await catalogoConexion.query(
                    `INSERT INTO ${catalogoNombre}.color (color_nombre) VALUES (?)`,
                    [producto.color || 'Personalizado']
                );
                colorId = r.insertId;
            }
            await catalogoConexion.query(
                `INSERT INTO ${catalogoNombre}.inventario (producto_id, talla_id, color_id, inventario_stock)
                 VALUES (?, ?, ?, 0)`,
                [idProducto, tallaId, colorId]
            );
            await catalogoConexion.commit();
            // pruebas: creación catalogo-administración se confirma o revierte juntas.
            return {id_producto: idProducto};
        } catch (error) {
            await catalogoConexion.rollback();
            throw error;
        } finally {
            catalogoConexion.release();
        }
    }

    const productoGissi =
        mapearProductoAGissi(
            producto
        );


    const resultadoCatalogo =
        await registrarProductoCatalogo(
            productoGissi
        );


    const idProducto =
        resultadoCatalogo.insertId;


    try {

        await registrarProducto(
            idProducto,
            producto
        );


        await registrarInventarioCatalogo(
            idProducto,
            producto
        );


    } catch (error) {

        try {

            await eliminarInventarioCatalogo(
                idProducto
            );

            await eliminarProductoAdmin(idProducto);

            await eliminarProductoCatalogo(
                idProducto
            );

        } catch (errorRollback) {

            console.error(
                'No fue posible revertir el producto en GISSI:',
                errorRollback
            );

        }


        throw error;

    }


    return {
        id_producto:
            idProducto
    };

}

//Obtener productos:

export async function obtenerProductosSincronizados(buscar = '') {

    const productosAdmin =
        await listarProductos(buscar);

    const productosCatalogo =
        await listarProductosCatalogo();

    const productosCompletos =
        productosAdmin.map(
            productoAdmin => {

                const productoCatalogo =
                    productosCatalogo.find(
                        producto =>
                            producto.producto_id ===
                            productoAdmin.id_producto
                    );

                return {

                    ...productoAdmin,

                    categoria_id:
                        productoCatalogo?.categoria_id ?? null,

                    categoria_nombre:
                        productoCatalogo?.categoria_nombre ?? null,

                    producto_destacado:
                        productoCatalogo
                            ? Boolean(
                                productoCatalogo.producto_destacado
                            )
                            : null,
                            cantidad_imagenes:
                             Number(
                             productoCatalogo?.cantidad_imagenes ?? 0
                            )

                };

            }
        );

    return productosCompletos;
}


export async function actualizarProductoSincronizado(
    idProducto,
    producto
) {

    const catalogoHost = String(process.env.CATALOGO_DB_HOST || '').toLowerCase();
    const adminHost = String(process.env.DB_HOST || '').toLowerCase();
    const mismoServidor =
        (catalogoHost === adminHost ||
            (['localhost', '127.0.0.1', '::1'].includes(catalogoHost) &&
             ['localhost', '127.0.0.1', '::1'].includes(adminHost))) &&
        Number(process.env.CATALOGO_DB_PORT) === Number(process.env.DB_PORT);

    if (mismoServidor) {
        const conexion = await catalogoPool.getConnection();
        try {
            await conexion.beginTransaction();
            const catalogoNombre = String(process.env.CATALOGO_DB_NAME || '').replace(/[^a-zA-Z0-9_]/g, '');
            const adminNombre = String(process.env.DB_NAME || '').replace(/[^a-zA-Z0-9_]/g, '');
            const productoGissi = mapearProductoAGissi(producto);
            await conexion.query(
                `UPDATE ${catalogoNombre}.producto
                 SET producto_nombre=?, producto_descripcion=?, producto_precio=?,
                     categoria_id=?, producto_destacado=?
                 WHERE producto_id=?`,
                [productoGissi.producto_nombre, productoGissi.producto_descripcion, productoGissi.producto_precio,
                 productoGissi.categoria_id, productoGissi.producto_destacado, idProducto]
            );
            await conexion.query(
                `UPDATE ${adminNombre}.productos
                 SET tipo_producto=?, nombre=?, color=?, descripcion=?, precio=?, talla_tamano=?, imagen=?
                 WHERE id_producto=?`,
                [producto.tipo_producto, producto.nombre, producto.color, producto.descripcion, producto.precio,
                 producto.talla_tamano, producto.imagen, idProducto]
            );
            let [tallas] = await conexion.query(
                `SELECT talla_id FROM ${catalogoNombre}.talla WHERE LOWER(talla_nombre)=LOWER(?) LIMIT 1`,
                [producto.talla_tamano || 'Única']
            );
            let tallaId = tallas[0]?.talla_id;
            if (!tallaId) {
                const [resultado] = await conexion.query(`INSERT INTO ${catalogoNombre}.talla (talla_nombre) VALUES (?)`, [producto.talla_tamano || 'Única']);
                tallaId = resultado.insertId;
            }
            let [colores] = await conexion.query(
                `SELECT color_id FROM ${catalogoNombre}.color WHERE LOWER(color_nombre)=LOWER(?) LIMIT 1`,
                [producto.color || 'Personalizado']
            );
            let colorId = colores[0]?.color_id;
            if (!colorId) {
                const [resultado] = await conexion.query(`INSERT INTO ${catalogoNombre}.color (color_nombre) VALUES (?)`, [producto.color || 'Personalizado']);
                colorId = resultado.insertId;
            }
            const [inventarios] = await conexion.query(
                `SELECT inventario_id FROM ${catalogoNombre}.inventario
                 WHERE producto_id=? ORDER BY inventario_id ASC LIMIT 1`,
                [idProducto]
            );
            if (inventarios.length > 0) {
                await conexion.query(
                    `UPDATE ${catalogoNombre}.inventario SET talla_id=?, color_id=? WHERE inventario_id=?`,
                    [tallaId, colorId, inventarios[0].inventario_id]
                );
            } else {
                await conexion.query(
                    `INSERT INTO ${catalogoNombre}.inventario (producto_id, talla_id, color_id, inventario_stock)
                     VALUES (?, ?, ?, 0)`,
                    [idProducto, tallaId, colorId]
                );
            }
            await conexion.commit();
            return {id_producto: idProducto};
        } catch (error) {
            await conexion.rollback();
            throw error;
        } finally {
            conexion.release();
        }
    }

    const adminAnterior = await buscarProductoPorId(idProducto);
    const catalogoAnterior = await buscarProductoCatalogoPorId(idProducto);
    const productoGissi = mapearProductoAGissi(producto);

    try {
        await actualizarProductoCatalogo(idProducto, productoGissi);
        await actualizarProductoPorId(idProducto, producto);
        await reemplazarInventarioCatalogo(idProducto, producto);
    } catch (error) {
        try {
            if (catalogoAnterior) {
                await actualizarProductoCatalogo(idProducto, {
                    producto_nombre: catalogoAnterior.producto_nombre ?? adminAnterior?.nombre,
                    producto_descripcion: catalogoAnterior.producto_descripcion ?? adminAnterior?.descripcion,
                    producto_precio: catalogoAnterior.producto_precio ?? adminAnterior?.precio,
                    categoria_id: catalogoAnterior.categoria_id,
                    producto_destacado: catalogoAnterior.producto_destacado
                });
            }
            if (adminAnterior) {
                await actualizarProductoPorId(idProducto, adminAnterior);
                await reemplazarInventarioCatalogo(idProducto, adminAnterior);
            }
        } catch (rollbackError) {
            console.error('No fue posible revertir la actualización sincronizada:', rollbackError);
        }
        throw error;
    }


    return {
        id_producto:
            idProducto
    };

}


//buscar producto en catalogo por id:

export async function obtenerProductoSincronizadoPorId(
    idProducto
) {

    const productoAdmin =
        await buscarProductoPorId(
            idProducto
        );

    if (!productoAdmin) {
        return null;
    }

    const productoCatalogo =
        await buscarProductoCatalogoPorId(
            idProducto
        );

    return {

        ...productoAdmin,

        categoria_id:
            productoCatalogo?.categoria_id ?? null,

        categoria_nombre:
            productoCatalogo?.categoria_nombre ?? null,

        producto_destacado:
            Boolean(
                productoCatalogo?.producto_destacado
            )

    };

}

export async function eliminarProductoSincronizado(
    idProducto
) {


    const productoAdmin =
        await buscarProductoPorId(
            idProducto
        );


    const productoCatalogo =
        await buscarProductoCatalogoPorId(
            idProducto
        );



    if (
        !productoAdmin &&
        !productoCatalogo
    ) {

        return {
            eliminado: false,
            motivo: 'NO_ENCONTRADO'
        };

    }

    if (
        !productoAdmin ||
        !productoCatalogo
    ) {

        return {
            eliminado: false,
            motivo: 'INCONSISTENCIA'
        };

    }


    const dependencias =
        await verificarDependenciasProductoCatalogo(
            idProducto
        );


    if (
        dependencias.imagenes > 0
    ) {

        return {

            eliminado:
                false,

            motivo:
                'DEPENDENCIAS',

            dependencias:
                dependencias

        };

    }

    const catalogoHost = String(process.env.CATALOGO_DB_HOST || '').toLowerCase();
    const adminHost = String(process.env.DB_HOST || '').toLowerCase();
    const mismoServidor =
        (catalogoHost === adminHost ||
            (['localhost', '127.0.0.1', '::1'].includes(catalogoHost) &&
             ['localhost', '127.0.0.1', '::1'].includes(adminHost))) &&
        Number(process.env.CATALOGO_DB_PORT) === Number(process.env.DB_PORT);

    if (mismoServidor) {
        const conexion = await catalogoPool.getConnection();
        try {
            await conexion.beginTransaction();
            const catalogoNombre = String(process.env.CATALOGO_DB_NAME || '').replace(/[^a-zA-Z0-9_]/g, '');
            const adminNombre = String(process.env.DB_NAME || '').replace(/[^a-zA-Z0-9_]/g, '');
            await conexion.query(`DELETE FROM ${catalogoNombre}.inventario WHERE producto_id=?`, [idProducto]);
            await conexion.query(`DELETE FROM ${catalogoNombre}.producto WHERE producto_id=?`, [idProducto]);
            await conexion.query(`DELETE FROM ${adminNombre}.productos WHERE id_producto=?`, [idProducto]);
            await conexion.commit();
            return {eliminado: true};
        } catch (error) {
            await conexion.rollback();
            throw error;
        } finally {
            conexion.release();
        }
    }

    const [inventarioAnterior] = await catalogoPool.query(
        `SELECT i.inventario_stock, t.talla_nombre, c.color_nombre
         FROM inventario i
         JOIN talla t ON t.talla_id = i.talla_id
         JOIN color c ON c.color_id = i.color_id
         WHERE i.producto_id = ?`,
        [idProducto]
    );

    try {
        await eliminarInventarioCatalogo(idProducto);
        await eliminarProductoCatalogo(idProducto);
        await eliminarProductoAdmin(idProducto);
    } catch (error) {
        try {
            await catalogoPool.query(
                `INSERT INTO producto
                 (producto_id, producto_nombre, producto_descripcion, producto_precio, categoria_id, producto_destacado)
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE producto_nombre=VALUES(producto_nombre),
                 producto_descripcion=VALUES(producto_descripcion), producto_precio=VALUES(producto_precio),
                 categoria_id=VALUES(categoria_id), producto_destacado=VALUES(producto_destacado)`,
                [idProducto, productoCatalogo.producto_nombre, productoCatalogo.producto_descripcion,
                 productoCatalogo.producto_precio, productoCatalogo.categoria_id, productoCatalogo.producto_destacado]
            );
            await adminPool.query(
                `INSERT INTO productos
                 (id_producto, tipo_producto, nombre, color, descripcion, precio, talla_tamano, imagen, activo)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE tipo_producto=VALUES(tipo_producto), nombre=VALUES(nombre),
                 color=VALUES(color), descripcion=VALUES(descripcion), precio=VALUES(precio),
                 talla_tamano=VALUES(talla_tamano), imagen=VALUES(imagen), activo=VALUES(activo)`,
                [idProducto, productoAdmin.tipo_producto, productoAdmin.nombre, productoAdmin.color,
                 productoAdmin.descripcion, productoAdmin.precio, productoAdmin.talla_tamano,
                 productoAdmin.imagen, productoAdmin.activo]
            );
            for (const variante of inventarioAnterior) {
                const talla = await buscarOCrearTallaCatalogo(variante.talla_nombre);
                const color = await buscarOCrearColorCatalogo(variante.color_nombre);
                await catalogoPool.query(
                    `INSERT INTO inventario (producto_id, talla_id, color_id, inventario_stock)
                     VALUES (?, ?, ?, ?)`,
                    [idProducto, talla.talla_id, color.color_id, variante.inventario_stock]
                );
            }
        } catch (rollbackError) {
            console.error('No fue posible revertir la eliminación sincronizada:', rollbackError);
        }
        throw error;
    }


    return {
        eliminado:
            true
    };

}

export async function detectarCategoriasFaltantes(
    productos
) {


    const categoriasExistentes =
        await listarCategoriasCatalogo();


    const nombresExistentes =
        categoriasExistentes.map(
            categoria =>
                String(
                    categoria.categoria_nombre
                )
                    .trim()
                    .toLowerCase()
        );


    const categoriasExcel =
        productos
            .map(
                producto =>
                    producto.categoria
            )
            .filter(
                categoria =>
                    categoria
            );


    const categoriasUnicas =
        [
            ...new Map(
                categoriasExcel.map(
                    categoria => [

                        categoria
                            .trim()
                            .toLowerCase(),

                        categoria.trim()

                    ]
                )
            ).values()
        ];

    const categoriasFaltantes =
        categoriasUnicas.filter(
            categoria =>
                !nombresExistentes.includes(
                    categoria.toLowerCase()
                )
        );


    return categoriasFaltantes;

}

export async function generarResultadoImportacion(
    productos,
    errores
) {


    const categoriasFaltantes =
        await detectarCategoriasFaltantes(
            productos
        );


    const archivoValido =
        errores.length === 0 &&
        categoriasFaltantes.length === 0;

    return {

        total_filas:
            productos.length,

        archivo_valido:
            archivoValido,

        categorias_faltantes:
            categoriasFaltantes,

        errores

    };

}

function normalizarNombreCategoria(
    nombre
) {

    return String(
        nombre ?? ''
    )
        .trim()
        .toLowerCase();

}


export async function prepararProductosImportacion(
    productos
) {

    const categorias =
        await listarCategoriasCatalogo();


    const mapaCategorias =
        new Map(
            categorias.map(
                categoria => [

                    normalizarNombreCategoria(
                        categoria.categoria_nombre
                    ),

                    Number(
                        categoria.categoria_id
                    )

                ]
            )
        );


    const productosPreparados = [];


    for (
        const producto
        of productos
    ) {

        const categoriaId =
            mapaCategorias.get(
                normalizarNombreCategoria(
                    producto.categoria
                )
            );


        if (!categoriaId) {

            throw new Error(
                `La categoría "${producto.categoria}" no existe.`
            );

        }


        productosPreparados.push({

            fila_excel:
                producto.fila_excel,

            producto: {

                tipo_producto:
                    producto.tipo_producto,

                nombre:
                    producto.nombre,

                color:
                    producto.color,

                descripcion:
                    producto.descripcion,

                precio:
                    producto.precio,

                talla_tamano:
                    producto.talla_tamano,

                imagen:
                    null,

                categoria_id:
                    categoriaId,

                producto_destacado:
                    producto.producto_destacado,

                activo:
                    producto.activo

            }

        });

    }


    return productosPreparados;

}

function normalizarTexto(
    valor
) {

    return String(
        valor ?? ''
    )
        .trim()
        .toLowerCase();

}


function normalizarBooleano(
    valor
) {

    return (
        valor === true ||
        valor === 1 ||
        valor === '1' ||
        normalizarTexto(valor) === 'si' ||
        normalizarTexto(valor) === 'sí' ||
        normalizarTexto(valor) === 'true'
    );

}


function sonProductosIguales(
    existente,
    nuevo
) {

    return (

        normalizarTexto(
            existente.tipo_producto
        ) ===
        normalizarTexto(
            nuevo.tipo_producto
        )

        &&

        normalizarTexto(
            existente.nombre
        ) ===
        normalizarTexto(
            nuevo.nombre
        )

        &&

        normalizarTexto(
            existente.color
        ) ===
        normalizarTexto(
            nuevo.color
        )

        &&

        normalizarTexto(
            existente.descripcion
        ) ===
        normalizarTexto(
            nuevo.descripcion
        )

        &&

        Number(
            existente.precio
        ).toFixed(2) ===
        Number(
            nuevo.precio
        ).toFixed(2)

        &&

        normalizarTexto(
            existente.talla_tamano
        ) ===
        normalizarTexto(
            nuevo.talla_tamano
        )

        &&

        Number(
            existente.categoria_id
        ) ===
        Number(
            nuevo.categoria_id
        )

        &&

        normalizarBooleano(
            existente.producto_destacado
        ) ===
        normalizarBooleano(
            nuevo.producto_destacado
        )

        &&

        normalizarBooleano(
            existente.activo
        ) ===
        normalizarBooleano(
            nuevo.activo
        )

    );

}

export async function importarProductosSincronizados(
    productos
) {

    const productosPreparados =
        await prepararProductosImportacion(
            productos
        );


    const productosExistentes =
        await obtenerProductosSincronizados();


    const productosImportados = [];

    const productosDuplicados = [];

    const errores = [];


    for (
        const item
        of productosPreparados
    ) {

        const duplicado =
            productosExistentes.find(
                productoExistente =>
                    sonProductosIguales(
                        productoExistente,
                        item.producto
                    )
            );


        if (duplicado) {

            productosDuplicados.push({

                fila:
                    item.fila_excel,

                id_producto:
                    duplicado.id_producto,

                nombre:
                    item.producto.nombre

            });

            continue;

        }


        try {

            const resultado =
                await crearProductoSincronizado(
                    item.producto
                );


            productosImportados.push({

                fila:
                    item.fila_excel,

                id_producto:
                    resultado.id_producto,

                nombre:
                    item.producto.nombre

            });


            productosExistentes.push({

                ...item.producto,

                id_producto:
                    resultado.id_producto,

                categoria_nombre:
                    null

            });

        }
        catch (error) {

            errores.push({

                fila:
                    item.fila_excel,

                producto:
                    item.producto.nombre,

                mensaje:
                    error.message

            });

        }

    }


    return {

        total:
            productosPreparados.length,

        importados:
            productosImportados.length,

        duplicados:
            productosDuplicados.length,

        fallidos:
            errores.length,

        completo:
            errores.length === 0,

        productos:
            productosImportados,

        productos_duplicados:
            productosDuplicados,

        errores

    };

}