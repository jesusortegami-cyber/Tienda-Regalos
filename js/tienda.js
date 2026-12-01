document.addEventListener('DOMContentLoaded', () => {
    const catalogo = document.getElementById('catalogo-productos');
    const botonesFiltro = document.querySelectorAll('.btn-filtro');
    const inputBuscador = document.getElementById('buscador');

    let productosGlobales = [];
    let categoriaActual = 'Todas';
    let textoBusqueda = '';

    // Formatear dinero en pesos colombianos (ej: $ 25.000)
    function formatearPrecio(valor) {
        return '$ ' + Number(valor).toLocaleString('es-CO');
    }

    // =========================================================
    // VISOR DE IMAGEN EN GRANDE (LIGHTBOX)
    // =========================================================
    const modalVisor = document.createElement('div');
    modalVisor.id = 'visor-imagen-modal';
    modalVisor.style.cssText = `
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(7, 19, 36, 0.88);
        backdrop-filter: blur(4px);
        z-index: 9999;
        justify-content: center;
        align-items: center;
        padding: 1.2rem;
    `;

    modalVisor.innerHTML = `
        <div style="position: relative; max-width: 92vw; max-height: 92vh; background: #FFFFFF; border-radius: 18px; padding: 1rem; box-shadow: 0 20px 50px rgba(0,0,0,0.45); display: flex; flex-direction: column; align-items: center;">
            <button id="cerrar-visor-img" title="Cerrar" style="position: absolute; top: -14px; right: -14px; width: 38px; height: 38px; border-radius: 50%; border: none; background: #132C52; color: #FFFFFF; font-size: 1.3rem; font-weight: bold; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">✕</button>
            <img id="visor-img-grande" src="" alt="" style="max-width: 85vw; max-height: 74vh; width: auto; height: auto; object-fit: contain; border-radius: 12px;">
            <div style="text-align: center; margin-top: 0.8rem;">
                <span id="visor-img-cat" class="etiqueta-categoria" style="margin-bottom: 0.3rem;"></span>
                <h3 id="visor-img-titulo" style="color: #0B192C; font-size: 1.15rem; margin: 0.2rem 0;"></h3>
                <p id="visor-img-precio" style="color: #132C52; font-weight: 800; font-size: 1.2rem; margin: 0;"></p>
            </div>
        </div>
    `;
    document.body.appendChild(modalVisor);

    function abrirVisorImagen(src, nombre, categoria, precio) {
        document.getElementById('visor-img-grande').src = src;
        document.getElementById('visor-img-grande').alt = nombre;
        document.getElementById('visor-img-cat').textContent = categoria;
        document.getElementById('visor-img-titulo').textContent = nombre;
        document.getElementById('visor-img-precio').textContent = formatearPrecio(precio);
        modalVisor.style.display = 'flex';
    }

    function cerrarVisorImagen() {
        modalVisor.style.display = 'none';
    }

    document.getElementById('cerrar-visor-img').addEventListener('click', cerrarVisorImagen);
    modalVisor.addEventListener('click', (e) => {
        if (e.target === modalVisor) cerrarVisorImagen();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalVisor.style.display === 'flex') cerrarVisorImagen();
    });

    // =========================================================
    // RENDERIZADO DEL CATÁLOGO
    // =========================================================
    function renderizarCatalogo() {
        catalogo.innerHTML = '';

        // Filtrar por categoría y por texto escrito en el buscador
        const filtrados = productosGlobales.filter(prod => {
            const coincideCategoria = (categoriaActual === 'Todas') || (prod.categoria === categoriaActual);
            const coincideNombre = prod.nombre.toLowerCase().includes(textoBusqueda.toLowerCase());
            return coincideCategoria && coincideNombre;
        });

        // Si no hay productos aún o ningún producto coincide
        if (filtrados.length === 0) {
            catalogo.innerHTML = `
                <div class="mensaje-vacio">
                    <h3>✨ No hay productos para mostrar aquí</h3>
                    <p>Prueba seleccionando otra categoría o agrega productos desde el panel de administrador.</p>
                </div>
            `;
            return;
        }

        // Crear la tarjeta HTML por cada producto
        filtrados.forEach(prod => {
            const tarjeta = document.createElement('article');
            tarjeta.className = 'tarjeta-producto';
            
            const imagenSrc = prod.imagen || 'https://via.placeholder.com/300x200/D9E6F7/132C52?text=Sin+Imagen';

            tarjeta.innerHTML = `
                <div style="position: relative; cursor: zoom-in;" class="contenedor-foto-producto" title="Haz clic para ver la foto completa">
                    <img src="${imagenSrc}" alt="${prod.nombre}">
                    <span style="position: absolute; bottom: 8px; right: 8px; background: rgba(19, 44, 82, 0.78); color: #fff; font-size: 0.72rem; padding: 0.25rem 0.55rem; border-radius: 12px;">🔍 Ampliar</span>
                </div>
                <div class="info-producto">
                    <div>
                        <span class="etiqueta-categoria">${prod.categoria}</span>
                        <h3>${prod.nombre}</h3>
                    </div>
                    <p class="precio">${formatearPrecio(prod.precio)}</p>
                </div>
            `;

            // Abrir foto completa al hacer clic sobre la imagen
            tarjeta.querySelector('.contenedor-foto-producto').addEventListener('click', () => {
                abrirVisorImagen(imagenSrc, prod.nombre, prod.categoria, prod.precio);
            });

            catalogo.appendChild(tarjeta);
        });
    }

    // Eventos para los botones de categoría
    botonesFiltro.forEach(boton => {
        boton.addEventListener('click', () => {
            botonesFiltro.forEach(b => b.classList.remove('activo'));
            boton.classList.add('activo');

            categoriaActual = boton.getAttribute('data-categoria');
            renderizarCatalogo();
        });
    });

    // Evento para el buscador en tiempo real
    inputBuscador.addEventListener('input', (e) => {
        textoBusqueda = e.target.value;
        renderizarCatalogo();
    });

    // Mostrar mensaje inicial mientras conecta con la nube
    catalogo.innerHTML = `
        <div class="mensaje-vacio">
            <h3>⏳ Cargando catálogo...</h3>
        </div>
    `;

    // Escuchar productos en tiempo real desde Firebase Firestore
    escucharProductos((productos) => {
        productosGlobales = productos;
        renderizarCatalogo();
    });
});