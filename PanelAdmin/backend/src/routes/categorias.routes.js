import { Router } from 'express';
import {obtenerCategorias} from '../controllers/categorias.controller.js';
import {crearCategoria} from '../controllers/categorias.controller.js';
import {verificarAutenticacion} from '../middlewares/auth.middleware.js';

const router = Router();
router.use(verificarAutenticacion);

router.get(
    '/',
    obtenerCategorias
);

router.post(
    '/',
    crearCategoria
);


export default router;