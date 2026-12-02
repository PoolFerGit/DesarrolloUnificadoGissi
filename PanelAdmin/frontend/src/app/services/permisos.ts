import {
    Injectable,
    computed,
    inject
} from '@angular/core';

import {
    AuthService
} from './auth';


@Injectable({
    providedIn: 'root'
})
export class PermisosService {


    private authService =
        inject(AuthService);


    rolActual =
        computed(
            () =>
                this.authService
                    .usuarioActual()
                    ?.rol ?? null
        );


    puedeVerUsuarios():
        boolean {

        return (
            this.rolActual() ===
                'ADMIN' ||

            this.rolActual() ===
                'DEVELOPER'
        );

    }


    puedeGestionarUsuarios():
        boolean {

        return (
            this.rolActual() ===
            'ADMIN'
        );

    }


    puedeEliminarProductos():
        boolean {

        return (
            this.rolActual() ===
                'ADMIN' ||

            this.rolActual() ===
                'DEVELOPER'
        );

    }


    puedeGestionarProductos():
        boolean {

        return (
            this.rolActual() !==
            null
        );

    }

}   