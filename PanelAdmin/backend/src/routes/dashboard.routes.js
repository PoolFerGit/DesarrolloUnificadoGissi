import { Router } from 'express';

import {obtenerResumenDashboard} from '../controllers/dashboard.controller.js';

import {verificarAutenticacion} from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarAutenticacion);
router.get('/resumen', obtenerResumenDashboard);

export default router;