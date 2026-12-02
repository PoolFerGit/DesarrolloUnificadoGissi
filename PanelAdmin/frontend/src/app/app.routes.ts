import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Usuarios } from './pages/usuarios/usuarios';

import { Productos } from './pages/productos/productos/productos';
import { ProductoCrear } from './pages/productos/producto-crear/producto-crear';
import { ProductoEditar } from './pages/productos/producto-editar/producto-editar';

import { AdminLayout } from './layout/admin-layout/admin-layout';
import {CategoriasImportacion} from './pages/productos/categorias-importacion/categorias-importacion';
import { usuariosGuard} from './guards/usuarios.guard';

import {authGuard} from './guards/auth.guard';


export const routes: Routes = [

    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },

    {
        path: 'login',
        component: Login
    },

    {
        path: '',
        component: AdminLayout,
        canActivate: [authGuard],
        children: [

            {
                path: 'dashboard',
                component: Dashboard
            },

            {
                path: 'usuarios',
                component: Usuarios,
                canActivate: [usuariosGuard]
            },

            {
                path: 'productos',
                component: Productos
            },

            {
                path: 'productos/nuevo',
                component: ProductoCrear
            },
            
            {
                 path:'productos/categorias-importacion',
                component: CategoriasImportacion
            },

            {
                path: 'productos/:id/editar',
                component: ProductoEditar
            }

        ]
    },

    {
        path: '**',
        redirectTo: 'login'
    }

];