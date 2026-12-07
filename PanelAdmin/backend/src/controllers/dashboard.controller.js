import {
    obtenerResumenEventos
} from '../services/dashboard.service.js';


export const obtenerResumenDashboard = async (
    request,
    response,
    next
) => {

    try {

        const resumen =
            await obtenerResumenEventos();


        response.status(200).json({
            resumen: resumen
        });


    } catch (error) {

        next(error);

    }

};