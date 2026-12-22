const express = require('express');
const router  = express.Router();

const ProductoController = require('../controllers/productoController');
const upload             = require('../config/multer');
const cacheMiddleware = require('../middlewares/cache');
const autenticarAdmin = require('../middlewares/authAdmin');

// ============================================================
// Productos
// ============================================================
router.get('/',            cacheMiddleware(60), ProductoController.listar);
router.get('/destacados', cacheMiddleware(60), ProductoController.listarDestacados);
router.get('/:id',           ProductoController.obtenerPorId);
router.get('/:id/detalle',   ProductoController.obtenerConImagenes);   // con galería
router.post('/',             autenticarAdmin, upload.single('imagen'), ProductoController.crear);
router.put('/:id',           autenticarAdmin, ProductoController.actualizar);

// ============================================================
// Imágenes del producto
// ============================================================
router.get('/:id/imagenes',
  ProductoController.listarImagenes);

router.post('/:id/imagenes',
  autenticarAdmin,
  upload.single('imagen'),
  ProductoController.agregarImagen);

router.delete('/:id/imagenes/:imagenId',
  autenticarAdmin,
  ProductoController.eliminarImagen);

router.put('/:id/imagenes/:imagenId/principal',
  autenticarAdmin,
  ProductoController.marcarImagenPrincipal);

module.exports = router;