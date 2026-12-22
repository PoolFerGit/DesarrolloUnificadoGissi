import {registrarEvento, consultarEventos} from '../services/eventos.service.js';

import ApiError from '../utils/ApiError.js';
import {existeProductoCatalogo} from '../services/catalogo.service.js';


const TIPOS_EVENTO_PERMITIDOS = [
    'VISITA_SITIO',
    'VER_PRODUCTO',
    'CLIC_WHATSAPP'
];


export const crearEvento = async (
    request,
    response,
    next
) => {

    try {

        const tipoEvento =
            String(
                request.body.tipo_evento ?? ''
            )
                .trim()
                .toUpperCase();


        const pagina =
            String(
                request.body.pagina ?? ''
            )
                .trim();


        if (
            !TIPOS_EVENTO_PERMITIDOS.includes(
                tipoEvento
            )
        ) {

            throw new ApiError(
                400,
                'Tipo de evento no válido.'
            );

        }


        if (!pagina) {

            throw new ApiError(
                400,
                'La página es obligatoria.'
            );

        }


        if (pagina.length > 100) {

            throw new ApiError(
                400,
                'El nombre de la página no puede superar los 100 caracteres.'
            );

        }


        let idProducto = null;


        if (
            request.body.id_producto !== undefined &&
            request.body.id_producto !== null &&
            request.body.id_producto !== ''
        ) {

            idProducto =
                Number(
                    request.body.id_producto
                );


            if (
                !Number.isInteger(idProducto) ||
                idProducto <= 0
            ) {

                throw new ApiError(
                    400,
                    'El identificador del producto debe ser un número entero positivo.'
                );

            }

        }


        if (
            tipoEvento === 'VER_PRODUCTO' &&
            idProducto === null
        ) {

            throw new ApiError(
                400,
                'El evento VER_PRODUCTO requiere un producto.'
            );

        }

        if (idProducto !== null) {
            const existe = await existeProductoCatalogo(idProducto);
            if (!existe) {
                // pruebas: verificar 404 para id_producto inexistente.
                throw new ApiError(404, 'El producto indicado no existe.');
            }
        }


        const resultado =
            await registrarEvento({

                tipo_evento:
                    tipoEvento,

                pagina:
                    pagina,

                id_producto:
                    idProducto

            });


        response.status(201).json({

            mensaje:
                'Evento registrado correctamente.',

            evento: {

                id_dato:
                    resultado.id_dato,

                tipo_evento:
                    tipoEvento,

                pagina:
                    pagina,

                id_producto:
                    idProducto

            }

        });

    }
    catch (error) {

        next(error);

    }

};

export const obtenerEventos = async (
    request,
    response,
    next
) => {

    try {

        const tipoEvento =
            String(
                request.query.tipo_evento ?? ''
            )
                .trim()
                .toUpperCase();


        if (
            tipoEvento &&
            !TIPOS_EVENTO_PERMITIDOS.includes(
                tipoEvento
            )
        ) {

            throw new ApiError(
                400,
                'Tipo de evento no válido.'
            );

        }


        const eventos =
            await consultarEventos(
                tipoEvento
            );


        response.status(200).json({

            total:
                eventos.length,

            eventos:
                eventos

        });


    } catch (error) {

        next(
            error
        );

    }

};