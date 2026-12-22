(() => {

  // pruebas: verificar POST público y manejo de errores de red de eventos.
  const API_EVENTOS =
    `${window.GISSI_CONFIG.API_ADMIN_BASE}/api/eventos`;


  async function registrarEvento(
    tipoEvento,
    pagina,
    idProducto = null
  ) {

    const datos = {
      tipo_evento: tipoEvento,
      pagina: pagina
    };


    if (
      idProducto !== null &&
      idProducto !== undefined
    ) {
      datos.id_producto = idProducto;
    }


    try {

      const respuesta = await fetch(
        API_EVENTOS,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json'
          },

          body: JSON.stringify(datos),
          keepalive: true
        }
      );


      if (!respuesta.ok) {

        console.warn(
          `No se pudo registrar el evento ${tipoEvento}.`
        );

        return false;
      }


      return true;


    } catch (error) {

      console.warn(
        'No se pudo comunicar con el módulo administrativo:',
        error.message
      );

      return false;
    }

  }


  window.GissiEventos = {
    registrar: registrarEvento
  };

})();