import {
    Router
} from 'express';

import {
     iniciarSesionGoogle
} from '../controllers/auth.controller.js';


const router =
    Router();


router.post(
    '/google',
    iniciarSesionGoogle
);

export default router;