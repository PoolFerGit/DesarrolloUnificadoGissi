import {Router} from 'express';
import {crearEvento, obtenerEventos} from '../controllers/eventos.controller.js';
import {verificarAutenticacion} from '../middlewares/auth.middleware.js';
const router =Router();
// Registro público.
// Gissi podrá enviar eventos sin iniciar sesión.
router.post('/',crearEvento);
// Consulta administrativa.
// Solo usuarios autenticados del PanelAdmin.
router.get('/', verificarAutenticacion, obtenerEventos);
export default router;