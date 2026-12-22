import jwt from 'jsonwebtoken';

import ApiError from '../utils/ApiError.js';
import {buscarUsuarioPorId} from '../services/usuarios.service.js';


export async function verificarAutenticacion(
    request,
    response,
    next
) {

    try {

        const authorization =
            request.headers.authorization;


        if (
            !authorization ||
            !authorization.startsWith(
                'Bearer '
            )
        ) {

            throw new ApiError(
                401,
                'Debe iniciar sesión.'
            );

        }


        const token =
            authorization.substring(7);


        let usuario;
        try {
            usuario = jwt.verify(
                token,
                process.env.JWT_SECRET
            );
        } catch (error) {
            return next(
                new ApiError(
                    401,
                    'La sesión no es válida o ha expirado.'
                )
            );
        }


        const usuarioActual =
            await buscarUsuarioPorId(usuario.id_usuario);

        if (!usuarioActual) {
            throw new ApiError(
                401,
                'El usuario ya no existe.'
            );
        }

        if (!Boolean(usuarioActual.activo)) {
            throw new ApiError(
                401,
                'El usuario se encuentra inactivo.'
            );
        }

        request.usuario = {
            ...usuario,
            id_usuario: usuarioActual.id_usuario,
            correo: usuarioActual.correo,
            rol: usuarioActual.rol
        };

        next();

    } catch (error) {

        if (
            error instanceof ApiError
        ) {

            return next(error);

        }


        next(error);

    }

}


export function permitirRoles(
    ...roles
) {

    return (
        request,
        response,
        next
    ) => {

        if (!request.usuario) {

            return next(
                new ApiError(
                    401,
                    'Debe iniciar sesión.'
                )
            );

        }


        if (
            !roles.includes(
                request.usuario.rol
            )
        ) {

            return next(
                new ApiError(
                    403,
                    'No tiene permisos para realizar esta operación.'
                )
            );

        }


        next();

    };

}