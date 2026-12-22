import {Router} from 'express';
import {crearEvento, obtenerEventos} from '../controllers/eventos.controller.js';
import {verificarAutenticacion} from '../middlewares/auth.middleware.js';
import {limitarEventos} from '../middlewares/eventos-limiter.middleware.js';
const router =Router();
// Registro público.
// Gissi podrá enviar eventos sin iniciar sesión.
// pruebas: verificar límite configurable sin afectar GET autenticado.
router.post('/', limitarEventos, crearEvento);
// Consulta administrativa.
// Solo usuarios autenticados del PanelAdmin.
router.get('/', verificarAutenticacion, obtenerEventos);
export default router;