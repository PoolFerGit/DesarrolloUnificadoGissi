import pool from '../config/db.js';


export async function obtenerResumenEventos() {

    const [resultado] = await pool.query(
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
            ) AS clics_whatsapp

        FROM datos
        `
    );


    return resultado[0];

}