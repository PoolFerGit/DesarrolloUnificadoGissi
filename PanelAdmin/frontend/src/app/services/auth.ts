import {
    Injectable,
    inject,
    signal
} from '@angular/core';

import {
    HttpClient
} from '@angular/common/http';

import {
    Router
} from '@angular/router';

import { environment } from '../../environments/environment';

import {
    Observable
} from 'rxjs';

import {
    Usuario
} from '../models/usuario';


interface RespuestaLogin {

    mensaje: string;

    token: string;

    usuario: Usuario;

}


@Injectable({
    providedIn: 'root'
})
export class AuthService {


    private http =
        inject(HttpClient);


    private router =
        inject(Router);


    private apiUrl =
        // pruebas: verificar autenticación Google/JWT usando la URL centralizada.
        `${environment.apiUrl}/auth`;


    private usuario =
        signal<Usuario | null>(
            this.leerUsuarioGuardado()
        );


    usuarioActual =
        this.usuario.asReadonly();


    iniciarSesionGoogle(
        credential: string
    ): Observable<RespuestaLogin> {

        return this.http.post<RespuestaLogin>(
            `${this.apiUrl}/google`,
            {
                credential
            }
        );

    }


    guardarSesion(
        respuesta: RespuestaLogin
    ): void {

        localStorage.setItem(
            'token',
            respuesta.token
        );


        localStorage.setItem(
            'usuario',
            JSON.stringify(
                respuesta.usuario
            )
        );


        this.usuario.set(
            respuesta.usuario
        );

    }


    obtenerToken():
        string | null {

        return localStorage.getItem(
            'token'
        );

    }


    obtenerUsuario():
        Usuario | null {

        return this.usuario();

    }


    haySesion():
        boolean {

        return Boolean(
            this.obtenerToken() &&
            this.usuario()
        );

    }


    private leerUsuarioGuardado():
        Usuario | null {

        const usuario =
            localStorage.getItem(
                'usuario'
            );


        if (!usuario) {

            return null;

        }


        try {

            return JSON.parse(
                usuario
            ) as Usuario;

        } catch {

            return null;

        }

    }


    cerrarSesion():
        void {

        localStorage.removeItem(
            'token'
        );


        localStorage.removeItem(
            'usuario'
        );


        this.usuario.set(
            null
        );


        if (
            typeof google !==
            'undefined'
        ) {

            google.accounts.id
                .disableAutoSelect();

        }


        this.router.navigate(
            [
                '/login'
            ]
        );

    }

}


declare const google: any;