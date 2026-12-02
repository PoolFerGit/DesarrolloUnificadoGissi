import {
    inject
} from '@angular/core';

import {
    HttpErrorResponse,
    HttpInterceptorFn
} from '@angular/common/http';

import {
    catchError,
    throwError
} from 'rxjs';

import {
    AuthService
} from '../services/auth';


export const authInterceptor:
    HttpInterceptorFn =
    (
        request,
        next
    ) => {

        const authService =
            inject(
                AuthService
            );


        const token =
            authService
                .obtenerToken();


        let requestAutenticado =
            request;


        if (
            token &&
            !request.url.includes(
                '/api/auth/'
            )
        ) {

            requestAutenticado =
                request.clone({

                    setHeaders: {

                        Authorization:
                            `Bearer ${token}`

                    }

                });

        }


        return next(
            requestAutenticado
        ).pipe(

            catchError(
                (
                    error:
                        HttpErrorResponse
                ) => {

                    if (
                        error.status === 401
                    ) {

                        authService
                            .cerrarSesion();

                    }


                    return throwError(
                        () => error
                    );

                }
            )

        );

    };