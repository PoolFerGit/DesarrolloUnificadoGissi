import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import path from 'path';

import { probarConexion } from './config/db.js';
import {probarConexionCatalogo} from './config/dbCatalogo.js';
import productosRoutes from './routes/productos.routes.js';
import {notFound, errorHandler} from './middlewares/error.middleware.js';
import categoriasRoutes from './routes/categorias.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import authRoutes from './routes/auth.routes.js';
import eventosRoutes from './routes/eventos.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
const app = express();

const origenesLocalesPermitidos =
    (process.env.CORS_ORIGINS ||
        'http://localhost:4300,http://localhost:5500,http://127.0.0.1:5500')
        .split(',')
        .map(origen => origen.trim())
        .filter(Boolean);

// pruebas: verificar PanelAdmin 4300 y Gissi 5500/127.0.0.1:5500.
app.use(cors({ origin: origenesLocalesPermitidos }));

app.use(express.json());

app.use('/uploads',express.static(path.resolve('uploads')));

app.get('/api/health', (request, response) => {
    response.status(200).json({
        estado: 'ok'
    });
});

// Rutas de productos
app.use('/api/productos', productosRoutes);

// Rutas de integración
app.use('/api/categorias', categoriasRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/auth', authRoutes);

app.use('/api/eventos', eventosRoutes);
app.use('/api/dashboard',dashboardRoutes);

// Middleware para manejar rutas no encontradas
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 3001;

async function iniciarAplicacion() {

    try {

        console.log(
            '1. Iniciando aplicación...'
        );


        console.log(
            '2. Probando conexión con admin_los_pastos...'
        );

        await probarConexion();

        console.log(
            '3. Conexión con admin_los_pastos correcta.'
        );


        console.log(
            '4. Probando conexión con gissi_plataforma_db...'
        );

        await probarConexionCatalogo();

        console.log(
            '5. Conexión con gissi_plataforma_db correcta.'
        );


        console.log(
            `6. Intentando iniciar servidor en puerto ${PORT}...`
        );


        app.listen(
            PORT,
            () => {

                console.log(
                    `7. Servidor ejecutándose en http://localhost:${PORT}`
                );

            }
        );


    } catch (error) {

        console.error(
            'No fue posible iniciar la aplicación.'
        );

        console.error(
            error
        );

    }

}

iniciarAplicacion();