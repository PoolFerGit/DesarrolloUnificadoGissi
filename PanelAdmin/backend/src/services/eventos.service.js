import pool from '../config/db.js';


export async function registrarEvento(
    evento
) {

    const {
        tipo_evento,
        pagina,
        id_producto
    } = evento;


    const [resultado] =
        await pool.query(
            `INSERT INTO datos
            (
                tipo_evento,
                pagina,
                id_producto
            )
            VALUES (?, ?, ?)`,
            [
                tipo_evento,
                pagina,
                id_producto
            ]
        );


    return {
        id_dato:
            resultado.insertId
    };

}

export async function consultarEventos(
    tipoEvento = ''
) {

    let consulta = `
        SELECT
            id_dato,
            tipo_evento,
            pagina,
            id_producto,
            fecha_hora
        FROM datos
    `;


    const parametros = [];


    if (
        tipoEvento &&
        tipoEvento.trim() !== ''
    ) {

        consulta += `
            WHERE tipo_evento = ?
        `;

        parametros.push(
            tipoEvento
                .trim()
                .toUpperCase()
        );

    }


    consulta += `
        ORDER BY
            fecha_hora DESC,
            id_dato DESC
    `;


    const [eventos] =
        await pool.query(
            consulta,
            parametros
        );


    return eventos;

}