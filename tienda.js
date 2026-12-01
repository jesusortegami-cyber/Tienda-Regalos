document.addEventListener('DOMContentLoaded', () => {
    const catalogo = document.getElementById('catalogo-productos');
    const botonesFiltro = document.querySelectorAll('.btn-filtro');
    const inputBuscador = document.getElementById('buscador');

    let productosGlobales = [];
    let categoriaActual = 'Todas';
    let textoBusqueda = '';

    function formatearPrecio(valor) {
        return '$ ' + Number(valor).toLocaleString('es-CO');
    }

    // =========================================================
    // VISOR DE IMAGEN EN GRANDE (COMPATIBLE CON PC Y CELULAR)
    // =========================================================
    const modalVisor = document.createElement('div');
    modalVisor.id = 'visor-imagen-modal';
    modalVisor.style.cssText = `
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100dvh;
        background: rgba(7, 19, 36, 0.92);
        z-index: 99999;
        justify-content: center;
        align-items: center;
        padding: 1rem;
        box-sizing: border-box;
    `;

    modalVisor.innerHTML = `
        <div style="position: relative; width: 100%; max-width: 500px; max-height: 90dvh; background: #FFFFFF; border-radius: 16px; padding: 0.9rem; box-shadow: 0 20px 50px rgba(0,0,0,0.5); display: flex; flex-direction: column; align-items: center; box-sizing: border-box;">
            <button type="button" id="cerrar-visor-img" aria-label="Cerrar" style="position: absolute; top: -12px; right: -10px; width: 40px; height: 40px; border-radius: 50%; border: 2px solid #FFFFFF; background: #132C52; color: #FFFFFF; font-size: 1.2rem; font-weight: bold; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.35); z-index: 10;">✕</button>
            <img id="visor-img-grande" src="" alt="" style="width: 100%; max-height: 65dvh; object-fit: contain; border-radius: 10px; display: block;">
            <div style="text-align: center; margin-top: 0.7rem; width: 100%;">
                <span id="visor-img-cat" class="etiqueta-categoria" style="margin-bottom: 0.25rem; display: inline-block;"></span>
                <h3 id="visor-img-titulo" style="color: #0B192C; font-size: 1.05rem; margin: 0.2rem 0;"></h3>
                <p id="visor-img-precio" style="color: #132C52; font-weight: 800; font-size: 1.15rem; margin: 0;"></p>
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
        document.body.style.overflow = 'hidden';
    }

    function cerrarVisorImagen() {
        modalVisor.style.display = 'none';
        document.body.style.overflow = '';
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

        const filtrados = productosGlobales.filter(prod => {
            const coincideCategoria = (categoriaActual === 'Todas') || (prod.categoria === categoriaActual);
            const coincideNombre = prod.nombre.toLowerCase().includes(textoBusqueda.toLowerCase());
            return coincideCategoria && coincideNombre;
        });

        if (filtrados.length === 0) {
            catalogo.innerHTML = `
                <div class="mensaje-vacio">
                    <h3>✨ No hay productos para mostrar aquí</h3>
                    <p>Prueba seleccionando otra categoría o agrega productos desde el panel de administrador.</p>
                </div>
            `;
            return;
        }

        filtrados.forEach(prod => {
            const tarjeta = document.createElement('article');
            tarjeta.className = 'tarjeta-producto';
            
            const imagenSrc = prod.imagen || 'https://via.placeholder.com/300x200/D9E6F7/132C52?text=Sin+Imagen';

            tarjeta.innerHTML = `
                <div style="position: relative; cursor: zoom-in; -webkit-tap-highlight-color: transparent;" class="contenedor-foto-producto">
                    <img src="${imagenSrc}" alt="${prod.nombre}" style="pointer-events: none;">
                    <span style="position: absolute; bottom: 8px; right: 8px; background: rgba(19, 44, 82, 0.85); color: #fff; font-size: 0.72rem; padding: 0.25rem 0.55rem; border-radius: 12px; pointer-events: none;">🔍 Ver foto</span>
                </div>
                <div class="info-producto">
                    <div>
                        <span class="etiqueta-categoria">${prod.categoria}</span>
                        <h3>${prod.nombre}</h3>
                    </div>
                    <p class="precio">${formatearPrecio(prod.precio)}</p>
                </div>
            `;

            const zonaFoto = tarjeta.querySelector('.contenedor-foto-producto');
            zonaFoto.addEventListener('click', (e) => {
                e.preventDefault();
                abrirVisorImagen(imagenSrc, prod.nombre, prod.categoria, prod.precio);
            });

            catalogo.appendChild(tarjeta);
        });
    }

    botonesFiltro.forEach(boton => {
        boton.addEventListener('click', () => {
            botonesFiltro.forEach(b => b.classList.remove('activo'));
            boton.classList.add('activo');

            categoriaActual = boton.getAttribute('data-categoria');
            renderizarCatalogo();
        });
    });

    inputBuscador.addEventListener('input', (e) => {
        textoBusqueda = e.target.value;
        renderizarCatalogo();
    });

    catalogo.innerHTML = `
        <div class="mensaje-vacio">
            <h3>⏳ Cargando catálogo...</h3>
        </div>
    `;

    escucharProductos((productos) => {
        productosGlobales = productos;
        renderizarCatalogo();
    });
});