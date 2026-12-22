import {
    Component,
    inject,
    output
} from '@angular/core';

import {
    AuthService
} from '../../services/auth';


@Component({
    selector: 'app-header',

    imports: [],

    templateUrl:
        './header.html',

    styleUrl:
        './header.css'
})
export class Header {

    menuToggle = output<void>();

    authService =
        inject(AuthService);


    inicialUsuario():
        string {

        const nombre =
            this.authService
                .usuarioActual()
                ?.nombre;


        if (!nombre) {

            return 'U';

        }


        return nombre
            .trim()
            .charAt(0)
            .toUpperCase();

    }


    nombreRol():
        string {

        const rol =
            this.authService
                .usuarioActual()
                ?.rol;


        if (
            rol === 'ADMIN'
        ) {

            return 'Administrador';

        }


        if (
            rol === 'DEVELOPER'
        ) {

            return 'Desarrollador';

        }


        if (
            rol === 'EDITOR'
        ) {

            return 'Editor';

        }


        return 'Usuario';

    }

}