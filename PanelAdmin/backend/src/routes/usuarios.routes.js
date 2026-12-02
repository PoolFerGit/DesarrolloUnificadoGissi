import { Router } from 'express';
import { obtenerUsuarios, obtenerUsuarioPorId, crearUsuario, actualizarUsuario, cambiarEstadoUsuario } from '../controllers/usuarios.controller.js';
import { validarIdUsuario } from '../middlewares/usuarios.middleware.js';
import { verificarAutenticacion, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarAutenticacion);
router.get('/', permitirRoles('ADMIN', 'DEVELOPER'), obtenerUsuarios);
router.post('/', permitirRoles('ADMIN'), crearUsuario);
router.get('/:id', permitirRoles('ADMIN', 'DEVELOPER'), validarIdUsuario, obtenerUsuarioPorId);
router.put('/:id', permitirRoles('ADMIN'), validarIdUsuario, actualizarUsuario);
router.patch('/:id/estado', permitirRoles('ADMIN'), validarIdUsuario, cambiarEstadoUsuario);

export default router;