/* ============================================================
   PLATAFORMA WEB GISSI — app.js
   Conexión con el backend + renderizado dinámico
   Adaptado a interfaz 2 multi-página
   Con integración de cotización (window.GissiCarrito)
   Optimizaciones:
     - srcset/sizes en imágenes locales (variantes -sm/-md/-lg)
     - Validación del buscador (min/max + sanitización)
   ============================================================ */

// ============================================================
// 1. CONFIGURACIÓN
// ============================================================
// pruebas: verificar consumo de URLs desde window.GISSI_CONFIG.
const API_URL = window.GISSI_CONFIG.API_URL;
const API_BASE = window.GISSI_CONFIG.API_BASE;
const API_ADMIN_BASE = window.GISSI_CONFIG.API_ADMIN_BASE;
const catalogoGrid   = document.getElementById('catalogo-grid');
const catalogoEstado = document.getElementById('catalogo-estado');
const filterGroup    = document.getElementById('filter-group');
const catalogCount   = document.getElementById('catalogCount');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Página actual: 'inicio' | 'catalogo' | 'proceso' | 'nosotros'
const paginaActual = (() => {
  const path = (window.location.pathname.split('/').pop() || '').toLowerCase();
  if (!path || path === 'index.html' || path === 'inicio.html') return 'inicio';
  if (path === 'catalogo.html') return 'catalogo';
  if (path === 'producto.html') return 'producto';
  if (path === 'proceso.html')  return 'proceso';
  if (path === 'nosotros.html') return 'nosotros';
  return path.replace('.html', '');
})();

// ============================================================
// 1.5. ESTADO DE FILTROS DEL CATÁLOGO
// ============================================================
const estadoFiltros = {
  categoria: 'all',   // 'all' | nombre de categoría en minúsculas
  busqueda: '',       // texto libre del buscador
  productos: []       // productos originales cargados del backend
};

// ============================================================
// 2. ESTADOS UI
// ============================================================
function mostrarCargando() {
  if (!catalogoGrid) return;
  catalogoGrid.innerHTML = '';
  catalogoEstado.innerHTML = `
    <div class="catalogo__cargando">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Cargando diseños…</p>
    </div>`;
}

function mostrarError(mensaje = 'No se pudieron cargar los diseños.') {
  if (!catalogoGrid) return;
  catalogoGrid.innerHTML = '';
  catalogoEstado.innerHTML = `
    <div class="catalogo__error">
      <i class="fa-solid fa-triangle-exclamation"></i>
      <p>${mensaje}</p>
      <button class="button outline catalogo__reintentar" id="btn-reintentar">
        <i class="fa-solid fa-rotate-right"></i> Reintentar
      </button>
    </div>`;
  
  if (catalogCount) catalogCount.textContent = '—';

  const btn = document.getElementById('btn-reintentar');
  if (btn) btn.addEventListener('click', inicializarCatalogo);

  if (window.GissiToast) {
    window.GissiToast.error('Error al cargar los diseños');
  }
}

function mostrarSinResultados(texto, categoria) {
  if (!catalogoGrid) return;

  const partes = [];
  if (texto) partes.push(`"${texto}"`);
  if (categoria !== 'all') partes.push(`categoría "${categoria}"`);

  const detalle = partes.length
    ? `que coincidan con ${partes.join(' en ')}`
    : 'con esos filtros';

  catalogoGrid.innerHTML = '';
  catalogoEstado.innerHTML = `
    <div class="catalogo__mensaje">
      <i class="fa-solid fa-magnifying-glass-minus"></i>
      <p>No encontramos diseños ${detalle}.</p>
      <p class="catalogo__mensaje-sub">Prueba con otro término o limpia los filtros.</p>
      <button class="button outline catalogo__reintentar" id="btn-limpiar-vacio">
        <i class="fa-solid fa-rotate-left"></i> Limpiar filtros
      </button>
    </div>`;

  document.getElementById('btn-limpiar-vacio')
    ?.addEventListener('click', limpiarTodosLosFiltros);
}

function mostrarVacio() {
  if (!catalogoGrid) return;
  catalogoGrid.innerHTML = '';
  catalogoEstado.innerHTML = `
    <div class="catalogo__mensaje">
      <i class="fa-solid fa-box-open"></i>
      <p>No hay diseños disponibles en este momento.</p>
      <p class="catalogo__mensaje-sub">Vuelve a intentarlo más tarde o escríbenos por WhatsApp.</p>
    </div>`;
}

function limpiarEstados() {
  if (catalogoEstado) catalogoEstado.innerHTML = '';
}

function limpiarTodosLosFiltros() {
  estadoFiltros.categoria = 'all';
  estadoFiltros.busqueda  = '';

  const input    = document.getElementById('catalog-search');
  const btnClear = document.getElementById('catalog-search-clear');
  if (input)    input.value = '';
  if (btnClear) btnClear.hidden = true;

  // Ocultar aviso de validación si existe
  const aviso = document.getElementById('catalog-search-aviso');
  if (aviso) aviso.hidden = true;
  if (input) input.removeAttribute('aria-invalid');

  if (filterGroup) {
    filterGroup.querySelectorAll('.filter').forEach(b => {
      b.classList.toggle('active', b.dataset.category === 'all');
    });
  }

  aplicarFiltros();
}

function actualizarBotonLimpiar() {
  const btn = document.getElementById('catalog-limpiar');
  if (!btn) return;
  const hayFiltros =
    estadoFiltros.categoria !== 'all' ||
    estadoFiltros.busqueda.trim() !== '';
  btn.hidden = !hayFiltros;
}

// ============================================================
// 3. FETCH (con delay artificail)
// ============================================================
async function obtenerProductos() {
  const t0 = performance.now();
  await delay(1000); // Delay artificial
  const res = await fetch(`${API_URL}/productos`, { cache: 'default' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data || !Array.isArray(data.data)) throw new Error('Respuesta inválida');
  console.log(`GET /productos → ${(performance.now() - t0).toFixed(1)} ms`);
  return data.data;
}

async function obtenerDestacados() {
  const t0 = performance.now();
  await delay(1000); // Delay artificial
  const res = await fetch(`${API_URL}/productos/destacados`, { cache: 'default' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data || !Array.isArray(data.data)) throw new Error('Respuesta inválida');
  console.log(`GET /productos/destacados → ${(performance.now() - t0).toFixed(1)} ms`);
  return data.data;
}

// ============================================================
// 4. HELPERS
// ============================================================
function escAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ============================================================
// 4.1. Helper: reinicia la animación escalonada del grid
// ============================================================
function animarGridEntrada() {
  if (!catalogoGrid) return;
  catalogoGrid.classList.remove('grid-anim');
  void catalogoGrid.offsetWidth;
  catalogoGrid.classList.add('grid-anim');
}

// ============================================================
// 4.2. Helper: construir srcset a partir de una URL de imagen
//      locales generadas por imagenOptimizer.js
//      /uploads/producto-123-md.webp  →  base: /uploads/producto-123
// ============================================================
function construirSrcset(productoImagen) {
  if (!productoImagen) return null; //Cambiamos la url
  //añadimos un if para que pueda leer la otra url de la imagen
  if (productoImagen.startsWith('/uploads/productos')) return null; 
  if (productoImagen.startsWith('http')) return null; 
  // Quitar extensión (.webp, .jpg, .png...) y luego el sufijo -sm/-md/-lg
  let base = productoImagen.replace(/\.[a-z0-9]+$/i, '');
  base = base.replace(/-(sm|md|lg)$/, '');

  // Si no se pudo quitar el sufijo, no hay variantes que ofrecer
  if (base === productoImagen.replace(/\.[a-z0-9]+$/i, '')) return null;

  return {
    srcset:
      `${API_BASE}${base}-sm.webp 480w, ` +
      `${API_BASE}${base}-md.webp 960w, ` +
      `${API_BASE}${base}-lg.webp 1600w`,
    sizes: '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 380px'
  };
}

// ============================================================
// 5. TARJETA DE PRODUCTO (modo cotización)
// ============================================================
function crearTarjetaProducto(producto) {
  const {
    producto_id,
    producto_nombre,
    producto_descripcion,
    producto_precio,
    categoria_nombre,
    producto_destacado,
    producto_imagen,
    producto_colores,
    producto_tallas
  } = producto;

  const precio = `$${parseFloat(producto_precio).toFixed(2)}`;

  let imagenUrl; //Vamos a cambiar algo aquí por el motivo de las imágenes
  if (producto_imagen) {
    imagenUrl = resolverImagenProducto(producto_imagen);
   /*    ? producto_imagen   esto lo quitamos por la mofificación de la línea de arriba
      : `${API_BASE}${producto_imagen}`;
  */
      } else {
    imagenUrl = `https://placehold.co/600x400/1a1a1a/ffffff?text=${encodeURIComponent(producto_nombre)}`;
  }

  // srcset/sizes para variantes locales
  const srcsetData = construirSrcset(producto_imagen);
  const srcsetAttr = srcsetData
    ? `srcset="${srcsetData.srcset}" sizes="${srcsetData.sizes}"`
    : '';

  const badge = producto_destacado
    ? `<div class="product-card__badge">⭐ Diseño destacado</div>`
    : '';

  const variants = ['dark', 'red', 'dark', 'light'];
  const variant  = variants[producto_id % variants.length];

  // Fallback del href de WhatsApp (si carrito.js no cargó)
  const waNumero   = '593993939058';
  const waFallback = encodeURIComponent(
    `Hola GISSI, me interesa el diseño "${producto_nombre}" (código ${producto_id}). ¿Me pueden dar más información y cotización?`
  );
  const waUrlFallback = `https://wa.me/${waNumero}?text=${waFallback}`;

  // Tallas (chips)
  const tallasHtml = producto_tallas
    ? `<div class="card-meta">
        <span class="card-meta__label"><i class="fa-solid fa-ruler"></i> Tallas:</span>
        <div class="card-meta__chips">
          ${producto_tallas.split(',').map(t =>
            `<span class="card-chip">${escAttr(t.trim())}</span>`
          ).join('')}
        </div>
      </div>`
    : '';

  // Colores (chips con punto de color)
  const coloresHtml = producto_colores
    ? `<div class="card-meta">
        <span class="card-meta__label"><i class="fa-solid fa-palette"></i> Colores:</span>
        <div class="card-meta__chips">
          ${producto_colores.split(',').map(c =>
            `<span class="card-chip">${escAttr(c.trim())}</span>`
          ).join('')}
        </div>
      </div>`
    : '';

  // Fallback visual cuando falten datos
  const sinDatosHtml = (!producto_tallas && !producto_colores)
    ? `<div class="card-warn">
        <i class="fa-solid fa-scissors"></i>
        <div class="card-warn__body">
          <strong>Fabricado bajo pedido:</strong>
          <span>Personalizamos según tallas, colores, cantidades y acabados.</span>
        </div>
      </div>`
    : '';

  return `
    <article class="catalog-item ${variant}" data-id="${producto_id}" data-category="${escAttr((categoria_nombre || '').toLowerCase())}">
      ${badge}
      <div class="catalog-image">
        <img
          src="${imagenUrl}"
          ${srcsetAttr}
          alt="${escAttr(producto_nombre)}"
          width="600"
          height="400"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
          onload="this.classList.add('is-loaded')">
        <span>${categoria_nombre || 'General'}</span>
        <a class="card-ver-mas" href="producto.html?id=${producto_id}"
          aria-label="Ver detalle de ${escAttr(producto_nombre)}"
          title="Ver detalle">
          <i class="fa-solid fa-arrow-up-right-from-square"></i>
        </a>
      </div>
      <div class="catalog-info">
        <h3>${producto_nombre}</h3>
        <p>${producto_descripcion || 'Prenda personalizable bajo pedido.'}</p>
        ${tallasHtml}
        ${coloresHtml}
        ${sinDatosHtml}
        <div class="catalog-footer">
          <div class="precio-referencial">
            <strong>${precio}</strong>
            <span class="precio-tag">referencial</span>
          </div>
          <div class="catalog-actions">
            <a
              class="btn-add btn-wsp"
              href="${waUrlFallback}"
              target="_blank"
              rel="noopener noreferrer"
              data-accion="wsp-producto"
              data-id="${producto_id}"
              data-nombre="${escAttr(producto_nombre)}"
              data-precio="${producto_precio}"
              data-categoria="${escAttr(categoria_nombre || '')}"
              aria-label="Consultar ${escAttr(producto_nombre)} por WhatsApp"
              title="Consultar por WhatsApp">
              <i class="fa-brands fa-whatsapp"></i>
            </a>
            <button
              type="button"
              class="btn-add btn-cart"
              data-id="${producto_id}"
              data-nombre="${escAttr(producto_nombre)}"
              data-precio="${producto_precio}"
              data-imagen="${escAttr(imagenUrl)}"
              aria-label="Agregar ${escAttr(producto_nombre)} al carrito"
              title="Agregar al carrito">
              <i class="fa-solid fa-cart-plus"></i>
            </button>
          </div>
        </div>
      </div>
    </article>`;
}

//helper para resolver la URL de la imagen del producto según su origen
//=============================================== POOL
function resolverImagenProducto(
  url
) {

  if (!url) {

    return null;

  }


  if (
    url.startsWith('http')
  ) {

    return url;

  }


  if (
    url.startsWith(
      '/uploads/productos/'
    )
  ) {

    return (
      `${API_ADMIN_BASE}${url}`
    );

  }


  return (
    `${API_BASE}${url}`
  );

}

// ============================================================
// 6. LISTENERS DE LAS TARJETAS
// ============================================================
function reengancharListenersTarjetas() {
  if (!catalogoGrid) return;

  catalogoGrid.querySelectorAll('.btn-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const producto = {
        id:     Number(btn.dataset.id),
        nombre: btn.dataset.nombre,
        precio: Number(btn.dataset.precio),
        imagen: btn.dataset.imagen
      };
      if (window.GissiCarrito?.agregar) {
        window.GissiCarrito.agregar(producto);
      } else {
        console.warn('carrito.js no está cargado; no se puede agregar a la cotización.');
      }
    });
  });

  catalogoGrid.querySelectorAll('[data-accion="wsp-producto"]').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.GissiCarrito?.consultarProducto) {
        e.preventDefault();
        window.GissiCarrito.consultarProducto({
          id:        Number(link.dataset.id),
          nombre:    link.dataset.nombre,
          precio:    Number(link.dataset.precio),
          categoria: link.dataset.categoria
        });
      }
    });
  });
}

// ============================================================
// 6.5. RENDERIZAR CATÁLOGO
// ============================================================
function renderizarCatalogo(productos) {
  if (!catalogoGrid) return;
  limpiarEstados();
  catalogoGrid.innerHTML = productos.map(crearTarjetaProducto).join('');
  if (catalogCount) {
    catalogCount.textContent = productos.length === 1
      ? '1 diseño'
      : `${productos.length} diseños`;
  }
  reengancharListenersTarjetas();
  animarGridEntrada();
  console.log(`✅ ${productos.length} diseños renderizados en "${paginaActual}".`);
}

// ============================================================
// 7. APLICAR FILTROS COMBINADOS
// ============================================================
function aplicarFiltros() {
  const { categoria, busqueda, productos } = estadoFiltros;
  const texto = busqueda.trim().toLowerCase();

  const filtrados = productos.filter(p => {
    const coincideCategoria =
      categoria === 'all' ||
      (p.categoria_nombre || '').toLowerCase() === categoria;
    if (!coincideCategoria) return false;

    if (!texto) return true;

    const nombre      = (p.producto_nombre      || '').toLowerCase();
    const categoriaN  = (p.categoria_nombre     || '').toLowerCase();
    const descripcion = (p.producto_descripcion || '').toLowerCase();
    const colores     = (p.producto_colores     || '').toLowerCase();

    return (
      nombre.includes(texto)      ||
      categoriaN.includes(texto)  ||
      descripcion.includes(texto) ||
      colores.includes(texto)
    );
  });

  if (filtrados.length === 0) {
    mostrarSinResultados(texto, categoria);
    if (catalogCount) catalogCount.textContent = '0 diseños';
  } else {
    limpiarEstados();
    catalogoGrid.innerHTML = filtrados.map(crearTarjetaProducto).join('');
    reengancharListenersTarjetas();
    animarGridEntrada();
    if (catalogCount) {
      catalogCount.textContent = filtrados.length === 1
        ? '1 diseño'
        : `${filtrados.length} diseños`;
    }
  }

  actualizarBotonLimpiar();

  if (window.scrollY > 400) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// ============================================================
// 8. FILTROS POR CATEGORÍA
// ============================================================
function generarFiltros(productos) {
  if (!filterGroup) return;

  const categorias = [...new Set(
    productos
      .map(p => (p.categoria_nombre || '').trim())
      .filter(Boolean)
  )];

  filterGroup.innerHTML = `
    <a class="filter active" href="#" data-category="all">Todos</a>
    ${categorias.map(c => {
      const valor = c.toLowerCase();
      return `<a class="filter" href="#" data-category="${escAttr(valor)}">${escAttr(c)}</a>`;
    }).join('')}`;

  filterGroup.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      filterGroup.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      estadoFiltros.categoria = btn.dataset.category;
      aplicarFiltros();
    });
  });
}

// ============================================================
// 9. BUSCADOR EN TIEMPO REAL CON VALIDACIÓN
// ============================================================
function configurarBuscador() {
  const input      = document.getElementById('catalog-search');
  const btnClear   = document.getElementById('catalog-search-clear');
  const btnLimpiar = document.getElementById('catalog-limpiar');
  if (!input) return;

  // Idempotencia
  if (input.dataset.buscadorBound === '1') return;
  input.dataset.buscadorBound = '1';

  const MAX_LEN = 60;
  const MIN_LEN = 2;

  // Quita caracteres de control y normaliza espacios
  const sanitizar = (str) =>
    String(str)
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const mostrarErrorBusqueda = (msg) => {
    let aviso = document.getElementById('catalog-search-aviso');
    if (!aviso) {
      aviso = document.createElement('p');
      aviso.id = 'catalog-search-aviso';
      aviso.className = 'catalog-search__aviso';
      aviso.setAttribute('role', 'alert');
      aviso.hidden = true;
      input.closest('.catalog-search')?.after(aviso);
    }
    aviso.textContent = msg || '';
    aviso.hidden = !msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  let debounceId = null;

  input.addEventListener('input', () => {
    clearTimeout(debounceId);
    debounceId = setTimeout(() => {
      let valor = sanitizar(input.value);

      // Truncar a MAX_LEN
      if (valor.length > MAX_LEN) {
        valor = valor.slice(0, MAX_LEN);
        input.value = valor;
        mostrarErrorBusqueda(`Máximo ${MAX_LEN} caracteres.`);
      } else {
        mostrarErrorBusqueda('');
      }

      // Si hay 1 carácter: no filtramos, pero SÍ reflejamos estado
      // (así el contador y el botón "Limpiar" se mantienen coherentes)
      if (valor.length > 0 && valor.length < MIN_LEN) {
        mostrarErrorBusqueda(`Escribe al menos ${MIN_LEN} caracteres.`);
        // Aplicamos filtro con el texto parcial → mostrará "sin resultados"
        // O mejor: NO filtrar y dejar todo visible (recomendado UX)
        estadoFiltros.busqueda = '';      // ← clave: no arrastramos valor previo
        if (btnClear) btnClear.hidden = false;
        aplicarFiltros();
        return;
      }

      estadoFiltros.busqueda = valor;
      if (btnClear) btnClear.hidden = valor === '';
      aplicarFiltros();
    }, 150);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') e.preventDefault();
  });

  if (btnClear) {
    btnClear.addEventListener('click', () => {
      input.value = '';
      estadoFiltros.busqueda = '';
      btnClear.hidden = true;
      mostrarErrorBusqueda('');
      aplicarFiltros();
      input.focus();
    });
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener('click', limpiarTodosLosFiltros);
  }
}

// ============================================================
// 10. INICIALIZACIÓN SEGÚN PÁGINA
// ============================================================
async function inicializarCatalogo() {
  if (!catalogoGrid) return;

  mostrarCargando();

  try {
    const productos = paginaActual === 'inicio'
      ? await obtenerDestacados()
      : await obtenerProductos();

    if (productos.length === 0) {
      mostrarVacio();
      return;
    }

    estadoFiltros.productos = productos;

    renderizarCatalogo(productos);

    if (paginaActual === 'catalogo') {
      generarFiltros(productos);
      configurarBuscador();
      limpiarTodosLosFiltros();
    }

  } catch (error) {
    console.error('Error al cargar:', error.message);
    mostrarError('Lo sentimos, estamos teniendo problemas para cargar los diseños (Error interno del servidor).');
  }
}

// ============================================================
// 11. ARRANQUE
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  console.log(`app.js cargado · página: ${paginaActual}`);
  if (['inicio', 'catalogo', 'index'].includes(paginaActual)) {
    inicializarCatalogo();
  }
});