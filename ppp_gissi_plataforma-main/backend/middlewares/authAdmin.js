const crypto = require('crypto');
const ApiError = require('../utils/ApiError');
const mysql = require('mysql2/promise');

const adminPool = mysql.createPool({
  host: process.env.ADMIN_DB_HOST || process.env.DB_HOST,
  port: Number(process.env.ADMIN_DB_PORT || process.env.DB_PORT || 3306),
  user: process.env.ADMIN_DB_USER || process.env.DB_USER,
  password: process.env.ADMIN_DB_PASSWORD || process.env.DB_PASSWORD,
  database: process.env.ADMIN_DB_NAME || 'admin_los_pastos',
  waitForConnections: true,
  connectionLimit: 5
});

function verificarJwtHs256(token, secreto) {
  const partes = token.split('.');
  if (partes.length !== 3) {
    throw new Error('JWT inválido');
  }
  const header = JSON.parse(Buffer.from(partes[0], 'base64url').toString('utf8'));
  if (header.alg !== 'HS256') {
    throw new Error('Algoritmo JWT no permitido');
  }
  const firmaEsperada = crypto
    .createHmac('sha256', secreto)
    .update(`${partes[0]}.${partes[1]}`)
    .digest('base64url');
  const firma = Buffer.from(partes[2], 'base64url');
  const firmaEsperadaBuffer = Buffer.from(firmaEsperada, 'base64url');
  if (
    firma.length !== firmaEsperadaBuffer.length ||
    !crypto.timingSafeEqual(firma, firmaEsperadaBuffer)
  ) {
    throw new Error('Firma inválida');
  }
  const payload = JSON.parse(Buffer.from(partes[1], 'base64url').toString('utf8'));
  if (!Number.isInteger(payload.exp) || payload.exp * 1000 <= Date.now()) {
    throw new Error('JWT expirado');
  }
  return payload;
}

function crearAutenticarAdmin(pool) {
  return async function autenticarAdmin(req, res, next) {
    const authorization = req.headers.authorization || '';
    const [tipo, token] = authorization.split(' ');
    const secreto = process.env.JWT_SECRET;

    if (!secreto) {
      return next(new ApiError(500, 'Configuración de autenticación no disponible.'));
    }

    if (tipo !== 'Bearer' || !token) {
      return next(new ApiError(401, 'Debe iniciar sesión.'));
    }

    try {
      const usuario = verificarJwtHs256(token, secreto);
      if (
        !Number.isInteger(usuario.id_usuario) ||
        usuario.id_usuario <= 0 ||
        typeof usuario.exp !== 'number'
      ) {
        return next(new ApiError(401, 'La sesión no contiene la información requerida.'));
      }
      const [filas] = await pool.query(
        'SELECT id_usuario, correo, rol, activo FROM usuarios WHERE id_usuario = ? LIMIT 1',
        [usuario.id_usuario]
      );
      const vigente = filas[0];
      if (!vigente) {
        return next(new ApiError(401, 'El usuario ya no existe.'));
      }
      if (!Boolean(vigente.activo)) {
        return next(new ApiError(401, 'El usuario se encuentra inactivo.'));
      }
      if (!['ADMIN', 'DEVELOPER', 'EDITOR'].includes(vigente.rol)) {
        return next(new ApiError(403, 'No tiene permisos para esta operación.'));
      }
      req.usuario = { ...usuario, rol: vigente.rol, activo: vigente.activo };
      return next();
    } catch (error) {
      if (error.code && String(error.code).startsWith('ER_')) {
        return next(new ApiError(503, 'No fue posible verificar la vigencia de la sesión.'));
      }
      return next(new ApiError(401, 'La sesión no es válida o ha expirado.'));
    }
  };
}

const autenticarAdmin = crearAutenticarAdmin(adminPool);
autenticarAdmin.verificarJwtHs256 = verificarJwtHs256;
autenticarAdmin.crearAutenticarAdmin = crearAutenticarAdmin;
module.exports = autenticarAdmin;
