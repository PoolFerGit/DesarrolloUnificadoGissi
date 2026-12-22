const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const autenticarAdmin = require('../middlewares/authAdmin');

function firmarJwt(payload, secreto) {
    const header = Buffer.from(JSON.stringify({alg: 'HS256', typ: 'JWT'})).toString('base64url');
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const firma = crypto.createHmac('sha256', secreto).update(`${header}.${body}`).digest('base64url');
    return `${header}.${body}.${firma}`;
}

test('rechaza solicitud sin Bearer', () => {
    process.env.JWT_SECRET = 'test-secret';
    let error;
    autenticarAdmin(
        {headers: {}},
        {},
        err => { error = err; }
    );
    assert.equal(error.statusCode, 401);
});

test('rechaza JWT sin expiración', () => {
    process.env.JWT_SECRET = 'test-secret';
    const token = firmarJwt({id_usuario: 1, rol: 'ADMIN'}, 'test-secret');
    assert.throws(() => autenticarAdmin.verificarJwtHs256(token, 'test-secret'));
});

test('acepta JWT administrativo firmado con expiración', () => {
    process.env.JWT_SECRET = 'test-secret';
    const token = firmarJwt({id_usuario: 1, rol: 'ADMIN', exp: Math.floor(Date.now()/1000)+60}, 'test-secret');
    const payload = autenticarAdmin.verificarJwtHs256(token, 'test-secret');
    assert.equal(payload.id_usuario, 1);
});

test('rechaza usuario inexistente', async () => {
    process.env.JWT_SECRET = 'test-secret';
    const middleware = autenticarAdmin.crearAutenticarAdmin({
        query: async () => [[]]
    });
    const token = firmarJwt({id_usuario: 99, rol: 'ADMIN', exp: Math.floor(Date.now()/1000)+60}, 'test-secret');
    let error;
    await middleware(
        {headers: {authorization: `Bearer ${token}`}},
        {},
        err => { error = err; }
    );
    assert.equal(error.statusCode, 401);
});

test('rechaza usuario desactivado', async () => {
    process.env.JWT_SECRET = 'test-secret';
    const middleware = autenticarAdmin.crearAutenticarAdmin({
        query: async () => [[{id_usuario: 1, correo: 'a@test.com', rol: 'ADMIN', activo: 0}]]
    });
    const token = firmarJwt({id_usuario: 1, rol: 'EDITOR', exp: Math.floor(Date.now()/1000)+60}, 'test-secret');
    let error;
    await middleware(
        {headers: {authorization: `Bearer ${token}`}},
        {},
        err => { error = err; }
    );
    assert.equal(error.statusCode, 401);
});

test('usa rol vigente del usuario', async () => {
    process.env.JWT_SECRET = 'test-secret';
    const middleware = autenticarAdmin.crearAutenticarAdmin({
        query: async () => [[{id_usuario: 1, correo: 'a@test.com', rol: 'DEVELOPER', activo: 1}]]
    });
    const token = firmarJwt({id_usuario: 1, rol: 'EDITOR', exp: Math.floor(Date.now()/1000)+60}, 'test-secret');
    let usuario;
    await middleware(
        {headers: {authorization: `Bearer ${token}`}},
        {},
        () => {}
    );
    // pruebas: el middleware usa el rol vigente; se captura desde request.
    const req = {headers: {authorization: `Bearer ${token}`}};
    await middleware(req, {}, err => { if (err) throw err; usuario = req.usuario; });
    assert.equal(usuario.rol, 'DEVELOPER');
});
