const ventanas = new Map();

export function limitarEventos(request, response, next) {
    const ventanaConfigurada = Number(process.env.EVENTOS_RATE_WINDOW_MS);
    const maximoConfigurado = Number(process.env.EVENTOS_RATE_MAX);
    const ventanaMs = Number.isInteger(ventanaConfigurada) && ventanaConfigurada > 0
        ? ventanaConfigurada
        : 60000;
    const maximo = Number.isInteger(maximoConfigurado) && maximoConfigurado > 0
        ? maximoConfigurado
        : 30;
    const clave = request.ip || request.socket?.remoteAddress || 'desconocida';
    const ahora = Date.now();
    for (const [claveExistente, registro] of ventanas.entries()) {
        if (ahora >= registro.expira) {
            ventanas.delete(claveExistente);
        }
    }
    const actual = ventanas.get(clave);

    if (!actual || ahora >= actual.expira) {
        ventanas.set(clave, { inicio: ahora, expira: ahora + ventanaMs, cantidad: 1 });
        // pruebas: verificar que el primer evento de una IP nueva sea aceptado.
        return next();
    }

    if (actual.cantidad >= maximo) {
        // pruebas: verificar 429 al superar EVENTOS_RATE_MAX.
        return response.status(429).json({
            mensaje: 'Demasiados eventos registrados. Intente nuevamente más tarde.'
        });
    }

    actual.cantidad += 1;
    return next();
}
