import {
    Component,
    inject
} from '@angular/core';

import {
    RouterLink,
    RouterLinkActive
} from '@angular/router';

import {
    PermisosService
} from '../../services/permisos';

import {
    AuthService
} from '../../services/auth';


@Component({
    selector: 'app-sidebar',

    imports: [
        RouterLink,
        RouterLinkActive
    ],

    templateUrl:
        './sidebar.html',

    styleUrl:
        './sidebar.css'
})
export class Sidebar {


    permisos =
        inject(PermisosService);


    authService =
        inject(AuthService);

}