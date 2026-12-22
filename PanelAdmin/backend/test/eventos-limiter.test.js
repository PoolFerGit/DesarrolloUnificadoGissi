import test from 'node:test';
import assert from 'node:assert/strict';
import {limitarEventos} from '../src/middlewares/eventos-limiter.middleware.js';

test('limitador rechaza después de superar el máximo', () => {
    process.env.EVENTOS_RATE_WINDOW_MS = '60000';
    process.env.EVENTOS_RATE_MAX = '2';
    const respuestas = [];
    const request = {ip: '127.0.0.2', socket: {}};
    const response = {
        status(codigo) {
            respuestas.push(codigo);
            return this;
        },
        json() {
            return this;
        }
    };

    let siguiente = 0;
    limitarEventos(request, response, () => { siguiente += 1; });
    limitarEventos(request, response, () => { siguiente += 1; });
    limitarEventos(request, response, () => { siguiente += 1; });

    assert.equal(siguiente, 2);
    assert.deepEqual(respuestas, [429]);
});

test('configuración inválida usa valores seguros', () => {
    process.env.EVENTOS_RATE_WINDOW_MS = '-1';
    process.env.EVENTOS_RATE_MAX = '1.5';
    const request = {ip: '127.0.0.3', socket: {}};
    const response = {status() { return this; }, json() { return this; }};
    let siguiente = 0;
    limitarEventos(request, response, () => { siguiente += 1; });
    assert.equal(siguiente, 1);
});
