import pool from '../config/db.js';
import catalogoPool from '../config/dbCatalogo.js';


export async function obtenerResumenEventos() {

    // ==========================================
    // RESUMEN ADMINISTRATIVO Y EVENTOS
    // ==========================================

    const [
        resultadoAdmin,
        resultadoCatalogo,
        resultadoVisitas
    ] = await Promise.all([

        // Base administrativa
        pool.query(
            `
            SELECT

                COUNT(
                    CASE
                        WHEN tipo_evento = 'VISITA_SITIO'
                        THEN 1
                    END
                ) AS visitas_sitio,

                COUNT(
                    CASE
                        WHEN tipo_evento = 'VER_PRODUCTO'
                        THEN 1
                    END
                ) AS productos_consultados,

                COUNT(
                    CASE
                        WHEN tipo_evento = 'CLIC_WHATSAPP'
                        THEN 1
                    END
                ) AS clics_whatsapp,

                (
                    SELECT COUNT(*)
                    FROM productos
                ) AS productos_registrados,

                (
                    SELECT COUNT(*)
                    FROM productos
                    WHERE activo = 1
                ) AS productos_activos,

                (
                    SELECT COUNT(*)
                    FROM usuarios
                ) AS usuarios_registrados

            FROM datos
            `
        ),


        // Base del catálogo Gissi
        catalogoPool.query(
            `
            SELECT
                COUNT(*) AS productos_destacados
            FROM producto
            WHERE producto_destacado = 1
            `
        ),


            // Visitas agrupadas por fecha
            // Visitas agrupadas por fecha
            pool.query(
                `
                SELECT
                    fecha,
                    COUNT(*) AS cantidad
                FROM (
                    SELECT
                        DATE_FORMAT(
                            fecha_hora,
                            '%Y-%m-%d'
                        ) AS fecha
                    FROM datos
                    WHERE tipo_evento = 'VISITA_SITIO'
                ) AS visitas
                GROUP BY fecha
                ORDER BY fecha ASC
                `
            )

        ]);


    const [filasAdmin] =
        resultadoAdmin;

    const [filasCatalogo] =
        resultadoCatalogo;

    const [visitasPorFecha] =
        resultadoVisitas;


    const resumenAdmin =
        filasAdmin[0] || {};

    const resumenCatalogo =
        filasCatalogo[0] || {};


    return {

        visitas_sitio:
            Number(
                resumenAdmin.visitas_sitio ?? 0
            ),

        productos_consultados:
            Number(
                resumenAdmin.productos_consultados ?? 0
            ),

        clics_whatsapp:
            Number(
                resumenAdmin.clics_whatsapp ?? 0
            ),

        productos_registrados:
            Number(
                resumenAdmin.productos_registrados ?? 0
            ),

        productos_activos:
            Number(
                resumenAdmin.productos_activos ?? 0
            ),

        productos_destacados:
            Number(
                resumenCatalogo.productos_destacados ?? 0
            ),

        usuarios_registrados:
            Number(
                resumenAdmin.usuarios_registrados ?? 0
            ),

        visitas_por_fecha:
            visitasPorFecha.map(
                fila => ({
                    fecha:
                        fila.fecha,

                    cantidad:
                        Number(
                            fila.cantidad
                        )
                })
            )

    };

}