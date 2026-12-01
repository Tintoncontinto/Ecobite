const state = {
    currentUser: null,
    currentComercio: null,
    authRoleTab: 'CONSUMIDOR',
    activeView: null,
    catalogo: [],
    lotes: [],
    usuarios: [],
    comercios: [],
    ordenes: [],
    historial: [],
    filtroCatalogo: 'TODOS',
    busquedaCatalogo: '',
    entidadCrud: 'zonas',
    editandoId: null,
    editandoComercioLoteId: null,
    datosCrud: []
};

const ROLE_CONFIG = {
    CONSUMIDOR: {
        label: 'Consumidor',
        heroTitle: 'Bueno para ti.<br>Mejor para el planeta.',
        heroSubtitle: 'Descubre lotes de excedentes cerca de ti antes del cierre con precios dinámicos y reserva al instante.',
        bannerTitle: 'Comida deliciosa, segunda oportunidad',
        bannerDesc: 'Al confirmar tu pago recibes un código de retiro único para reclamar tu pedido en el comercio.',
        defaultFilter: 'TODOS',
        nav: [
            { id: 'catalogo', label: 'Catálogo' },
            { id: 'ofertas', label: 'Ofertas' },
            { id: 'mis-ordenes', label: 'Mis órdenes' }
        ]
    },
    ONG: {
        label: 'ONG Verificada',
        heroTitle: 'Rescate solidario<br>a costo cero.',
        heroSubtitle: 'Accede con prioridad a lotes en ventana de donación verificada para distribuir alimentos en tu comunidad.',
        bannerTitle: 'Protección automática de donaciones (RN-08)',
        bannerDesc: 'Las reservas de lotes en VENTANA_DONACION se registran automáticamente a $0 con método DONACION.',
        defaultFilter: 'VENTANA_DONACION',
        nav: [
            { id: 'catalogo', label: 'Donaciones y Catálogo' },
            { id: 'mis-ordenes', label: 'Mis rescates' },
            { id: 'impacto', label: 'Impacto ambiental' }
        ]
    },
    COMERCIO: {
        label: 'Comercio Aliado',
        heroTitle: 'Convierte excedentes<br>en ingresos e impacto.',
        heroSubtitle: 'Publica tus lotes antes del cierre, ajusta tarifas dinámicas y valida entregas con código de retiro.',
        bannerTitle: 'Control de inventario y métricas automáticas',
        bannerDesc: 'Cada entrega confirmada acumula kg rescatados, CO₂ evitado e ingresos recuperados por trigger RN-10.',
        defaultFilter: 'TODOS',
        nav: [
            { id: 'comercio-lotes', label: 'Mis lotes y precios' },
            { id: 'comercio-entregas', label: 'Entregas y Órdenes' },
            { id: 'impacto', label: 'Mi impacto' }
        ]
    },
    ADMIN: {
        label: 'Administrador',
        heroTitle: 'Panel integral de<br>control EcoBite.',
        heroSubtitle: 'Supervisa el catálogo en tiempo real, ejecuta procedimientos almacenados, revisa métricas y administra las 5 entidades CRUD.',
        bannerTitle: 'Modo administración y verificación completa',
        bannerDesc: 'Acceso sin restricciones a todas las vistas, subconsultas, triggers y pruebas transaccionales.',
        defaultFilter: 'TODOS',
        nav: [
            { id: 'catalogo', label: 'Catálogo' },
            { id: 'ofertas', label: 'Ofertas e Historial' },
            { id: 'operaciones', label: 'Operaciones' },
            { id: 'impacto', label: 'Impacto' },
            { id: 'crud', label: 'Gestión CRUD' }
        ]
    }
};

const CRUD_CONFIG = {
    zonas: {
        titulo: 'zona',
        endpoint: '/api/zonas',
        idKey: 'idZona',
        columns: [
            { key: 'idZona', label: 'ID' },
            { key: 'nombre', label: 'Nombre' },
            { key: 'localidad', label: 'Localidad' }
        ],
        fields: [
            { name: 'nombre', label: 'Nombre de la zona', type: 'text', required: true },
            { name: 'localidad', label: 'Localidad', type: 'text', required: true }
        ]
    },
    categorias: {
        titulo: 'categoría',
        endpoint: '/api/categorias',
        idKey: 'idCategoria',
        columns: [
            { key: 'idCategoria', label: 'ID' },
            { key: 'nombre', label: 'Nombre' },
            { key: 'descripcion', label: 'Descripción' }
        ],
        fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true },
            { name: 'descripcion', label: 'Descripción', type: 'text', required: false }
        ]
    },
    usuarios: {
        titulo: 'usuario',
        endpoint: '/api/usuarios',
        idKey: 'idUsuario',
        columns: [
            { key: 'idUsuario', label: 'ID' },
            { key: 'nombreCompleto', label: 'Nombre' },
            { key: 'email', label: 'Email' },
            { key: 'rol', label: 'Rol' },
            { key: 'activo', label: 'Activo', format: v => v ? 'Sí' : 'No' }
        ],
        fields: [
            { name: 'nombreCompleto', label: 'Nombre completo', type: 'text', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true },
            { name: 'passwordHash', label: 'Password / Hash', type: 'text', required: true, defaultValue: '$2a$10$hashDemoEcoBite001' },
            { name: 'telefono', label: 'Teléfono', type: 'text', required: true },
            { name: 'rol', label: 'Rol', type: 'select', options: ['CONSUMIDOR', 'COMERCIO', 'ONG', 'ADMIN'], required: true },
            { name: 'activo', label: 'Estado activo', type: 'boolean', defaultValue: true }
        ]
    },
    comercios: {
        titulo: 'comercio',
        endpoint: '/api/comercios',
        idKey: 'idComercio',
        columns: [
            { key: 'idComercio', label: 'ID' },
            { key: 'razonSocial', label: 'Razón social' },
            { key: 'nit', label: 'NIT' },
            { key: 'horaCierre', label: 'Cierre' },
            { key: 'verificado', label: 'Verificado', format: v => v ? 'Sí' : 'No' }
        ],
        fields: [
            { name: 'idUsuario', label: 'ID Usuario (rol COMERCIO)', type: 'number', required: true },
            { name: 'idZona', label: 'ID Zona', type: 'number', required: true },
            { name: 'idCategoria', label: 'ID Categoría', type: 'number', required: true },
            { name: 'nit', label: 'NIT', type: 'text', required: true },
            { name: 'razonSocial', label: 'Razón social', type: 'text', required: true },
            { name: 'direccion', label: 'Dirección', type: 'text', required: true },
            { name: 'telefono', label: 'Teléfono', type: 'text', required: true },
            { name: 'horaCierre', label: 'Hora de cierre', type: 'time', required: true, defaultValue: '21:00' },
            { name: 'verificado', label: 'Verificado', type: 'boolean', defaultValue: true }
        ]
    },
    lotes: {
        titulo: 'lote de excedente',
        endpoint: '/api/lotes',
        idKey: 'idLote',
        columns: [
            { key: 'idLote', label: 'ID' },
            { key: 'titulo', label: 'Título' },
            { key: 'stockDisponible', label: 'Stock' },
            { key: 'precioVigente', label: 'Precio vigente', format: v => formatCOP(v) },
            { key: 'estadoLote', label: 'Estado' }
        ],
        fields: [
            { name: 'idComercio', label: 'ID Comercio', type: 'number', required: true },
            { name: 'titulo', label: 'Título del lote', type: 'text', required: true },
            { name: 'pesoGramos', label: 'Peso por unidad (g)', type: 'number', required: true, defaultValue: 500 },
            { name: 'stockInicial', label: 'Stock inicial', type: 'number', required: true, defaultValue: 10 },
            { name: 'stockDisponible', label: 'Stock disponible', type: 'number', required: true, defaultValue: 10 },
            { name: 'precioOriginal', label: 'Precio original ($)', type: 'decimal', required: true, defaultValue: 25000 },
            { name: 'precioBase', label: 'Precio base ($)', type: 'decimal', required: true, defaultValue: 15000 },
            { name: 'precioMinimo', label: 'Precio mínimo ($)', type: 'decimal', required: true, defaultValue: 8000 },
            { name: 'precioVigente', label: 'Precio vigente ($)', type: 'decimal', required: true, defaultValue: 15000 },
            { name: 'ventanaInicio', label: 'Inicio ventana', type: 'datetime-local', required: true, defaultValue: '2026-12-01T17:00' },
            { name: 'ventanaFin', label: 'Fin ventana', type: 'datetime-local', required: true, defaultValue: '2026-12-01T21:30' },
            { name: 'estadoLote', label: 'Estado', type: 'select', options: ['ACTIVO', 'VENTANA_DONACION', 'AGOTADO', 'CANCELADO'], required: true }
        ]
    }
};

async function apiRequest(url, options = {}) {
    const config = {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
    };
    const response = await fetch(url, config);
    if (response.status === 204) return null;

    const text = await response.text();
    let data = null;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = { error: text };
    }

    if (!response.ok) {
        const msg = (data && (data.error || data.message)) || `Error HTTP ${response.status}`;
        const err = new Error(`HTTP ${response.status}: ${msg}`);
        err.status = response.status;
        throw err;
    }
    return data;
}

function showToast(message, isError = false) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast${isError ? ' error' : ''}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), isError ? 6200 : 3800);
}

function formatCOP(value) {
    if (value === null || value === undefined || value === '') return '$0';
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0
    }).format(Number(value));
}

function formatDateTime(value) {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value).replace('T', ' ').slice(0, 16);
    return d.toLocaleString('es-CO', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function getInitials(name) {
    const parts = String(name || 'EB').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'EB';
}

/* ==================== PANTALLA DE ACCESO ==================== */

async function cargarDatosAcceso() {
    try {
        const [usuarios, comercios] = await Promise.all([
            apiRequest('/api/usuarios'),
            apiRequest('/api/comercios')
        ]);
        state.usuarios = usuarios || [];
        state.comercios = comercios || [];
        document.getElementById('auth-total-usuarios').textContent = `${state.usuarios.length} usuarios disponibles`;
        renderAuthUsers();
    } catch (err) {
        showToast(err.message, true);
    }
}

function renderAuthUsers() {
    const list = document.getElementById('auth-users-list');
    const filtrados = state.usuarios.filter(u => u.rol === state.authRoleTab);

    if (!filtrados.length) {
        list.innerHTML = '<div class="empty-state">No hay usuarios registrados con este rol.</div>';
        return;
    }

    list.innerHTML = filtrados.map(u => {
        const comercio = u.rol === 'COMERCIO'
            ? state.comercios.find(c => c.idUsuario === u.idUsuario)
            : null;
        const badgeEstado = u.activo
            ? '<span class="status-pill">Activo</span>'
            : '<span class="status-pill danger">Inactivo</span>';
        const extra = comercio
            ? `<div class="user-pick-extra">${escapeHtml(comercio.razonSocial)}</div>`
            : `<div class="user-pick-extra">ID #${u.idUsuario} · ${escapeHtml(ROLE_CONFIG[u.rol]?.label || u.rol)}</div>`;

        return `
            <button type="button" class="user-pick-card" onclick="iniciarSesionPorId(${u.idUsuario})">
                <div class="user-pick-top">
                    <span class="user-pick-name">${escapeHtml(u.nombreCompleto)}</span>
                    ${badgeEstado}
                </div>
                <span class="user-pick-email">${escapeHtml(u.email)}</span>
                ${extra}
            </button>
        `;
    }).join('');
}

window.iniciarSesionPorId = async function(idUsuario) {
    const user = state.usuarios.find(u => u.idUsuario === idUsuario);
    if (!user) {
        showToast('Usuario no encontrado.', true);
        return;
    }
    await entrarComoUsuario(user);
};

async function entrarComoUsuario(user) {
    state.currentUser = user;
    state.currentComercio = user.rol === 'COMERCIO'
        ? state.comercios.find(c => c.idUsuario === user.idUsuario) || null
        : null;

    sessionStorage.setItem('ecobite_user_id', String(user.idUsuario));

    const cfg = ROLE_CONFIG[user.rol] || ROLE_CONFIG.CONSUMIDOR;

    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');

    document.getElementById('session-user-name').textContent = user.nombreCompleto;
    document.getElementById('session-user-role').textContent =
        `${cfg.label}${user.activo ? '' : ' · INACTIVO'}`;
    document.getElementById('session-user-initials').textContent = getInitials(user.nombreCompleto);

    if (user.rol === 'COMERCIO' && state.currentComercio) {
        document.getElementById('topbar-context-label').textContent = 'MI COMERCIO';
        document.getElementById('topbar-context-value').textContent = state.currentComercio.razonSocial;
    } else {
        document.getElementById('topbar-context-label').textContent = 'TU UBICACIÓN';
        document.getElementById('topbar-context-value').textContent = 'Bogotá · EcoBite';
    }

    document.getElementById('hero-title').innerHTML = cfg.heroTitle;
    document.getElementById('hero-subtitle').textContent = cfg.heroSubtitle;
    document.getElementById('banner-title').textContent = cfg.bannerTitle;
    document.getElementById('banner-desc').textContent = cfg.bannerDesc;

    state.filtroCatalogo = cfg.defaultFilter;
    document.querySelectorAll('#filtros-catalogo .chip').forEach(c => {
        c.classList.toggle('active', c.dataset.filter === state.filtroCatalogo);
    });
    document.getElementById('catalogo-heading').textContent =
        user.rol === 'ONG' ? 'Lotes en ventana de donación y disponibles' : 'Para rescatar hoy';

    const nav = document.getElementById('main-nav');
    nav.innerHTML = cfg.nav.map((item, idx) =>
        `<button class="nav-pill${idx === 0 ? ' active' : ''}" data-view="${item.id}">${escapeHtml(item.label)}</button>`
    ).join('');

    nav.querySelectorAll('.nav-pill').forEach(btn => {
        btn.addEventListener('click', () => activarVista(btn.dataset.view));
    });

    await refrescarGlobal();
    await activarVista(cfg.nav[0].id);

    if (!user.activo) {
        showToast(`Ingresaste como ${user.nombreCompleto} (cuenta INACTIVA). Las reservas serán rechazadas por la BD.`, true);
    } else {
        showToast(`Sesión iniciada como ${user.nombreCompleto} (${cfg.label}).`);
    }
}

function cerrarSesion() {
    state.currentUser = null;
    state.currentComercio = null;
    sessionStorage.removeItem('ecobite_user_id');
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('auth-screen').classList.remove('hidden');
    cargarDatosAcceso();
}

async function activarVista(viewId) {
    state.activeView = viewId;
    document.querySelectorAll('#main-nav .nav-pill').forEach(b => {
        b.classList.toggle('active', b.dataset.view === viewId);
    });
    document.querySelectorAll('.view-section').forEach(s => {
        s.classList.toggle('active', s.id === `vista-${viewId}`);
    });

    if (viewId === 'catalogo') await cargarCatalogo();
    if (viewId === 'ofertas') await cargarOfertasYHistorial();
    if (viewId === 'mis-ordenes') await cargarMisOrdenes();
    if (viewId === 'comercio-lotes') await cargarVistaComercioLotes();
    if (viewId === 'comercio-entregas') await cargarVistaComercioEntregas();
    if (viewId === 'operaciones') {
        await cargarSelectoresOperaciones();
        await cargarOrdenesAdmin();
    }
    if (viewId === 'impacto') await cargarImpacto();
    if (viewId === 'crud') await cargarCrud();
}

/* ==================== CATÁLOGO Y OFERTAS ==================== */

function normalizeLoteVista(raw) {
    const precioOriginal = Number(raw.precio_original ?? raw.precioOriginal ?? 0);
    const precioVigente = Number(raw.precio_vigente ?? raw.precioVigente ?? 0);
    let descuento = raw.porcentaje_descuento ?? raw.descuento_porcentaje;
    if (descuento === undefined || descuento === null) {
        descuento = precioOriginal > 0 ? Math.round(((precioOriginal - precioVigente) / precioOriginal) * 100) : 0;
    }
    return {
        id: raw.id_lote ?? raw.idLote,
        titulo: raw.titulo ?? raw.lote ?? 'Lote sin título',
        comercio: raw.comercio ?? raw.razon_social ?? raw.nombre_comercio ?? 'Comercio EcoBite',
        zona: raw.zona ?? raw.nombre_zona ?? 'Bogotá',
        categoria: raw.categoria ?? raw.nombre_categoria ?? 'Alimentos',
        stock: Number(raw.stock_disponible ?? raw.stockDisponible ?? 0),
        precioOriginal,
        precioVigente,
        descuento: Number(descuento),
        estado: raw.estado_lote ?? raw.estadoLote ?? 'ACTIVO',
        ventanaFin: raw.ventana_fin ?? raw.ventanaFin
    };
}

function renderLotCard(item, destacado = false) {
    const isDonacion = item.estado === 'VENTANA_DONACION';
    const badgeTexto = isDonacion
        ? 'DONACIÓN ONG'
        : (destacado ? 'DESTACADO' : item.estado);
    const discountText = isDonacion ? 'GRATIS ONG' : `-${Math.round(item.descuento)}%`;

    return `
        <article class="lot-card">
            <div class="lot-visual${isDonacion ? ' donacion' : ''}">
                <span class="lot-badge">${escapeHtml(badgeTexto)}</span>
                <span class="lot-discount-pill">${escapeHtml(discountText)}</span>
            </div>
            <div class="lot-body">
                <span class="lot-meta">${escapeHtml(item.categoria)} · ${escapeHtml(item.zona)}</span>
                <h3 class="lot-title">${escapeHtml(item.titulo)}</h3>
                <p class="lot-comercio">${escapeHtml(item.comercio)}</p>
                <div class="lot-price-row">
                    <span class="price-old">${formatCOP(item.precioOriginal)}</span>
                    <span class="price-current">${isDonacion ? '$0' : formatCOP(item.precioVigente)}</span>
                </div>
                <div class="lot-footer">
                    <span>Hasta: ${formatDateTime(item.ventanaFin)}</span>
                    <strong>Quedan ${item.stock}</strong>
                </div>
                <div class="lot-actions">
                    <button class="btn-primary" style="flex:1" onclick="abrirModalReserva(${item.id})">
                        ${isDonacion ? 'Solicitar donación' : 'Reservar ahora'}
                    </button>
                </div>
            </div>
        </article>
    `;
}

async function cargarCatalogo() {
    try {
        const data = await apiRequest('/api/consultas/lotes-disponibles');
        state.catalogo = (data || []).map(normalizeLoteVista);
        renderCatalogo();
    } catch (err) {
        showToast(err.message, true);
    }
}

function renderCatalogo() {
    const grid = document.getElementById('grid-catalogo');
    const q = state.busquedaCatalogo.trim().toLowerCase();
    const filtro = state.filtroCatalogo;

    const filtrados = state.catalogo.filter(item => {
        const matchTexto = !q ||
            item.titulo.toLowerCase().includes(q) ||
            item.comercio.toLowerCase().includes(q) ||
            item.zona.toLowerCase().includes(q) ||
            item.categoria.toLowerCase().includes(q);

        if (!matchTexto) return false;
        if (filtro === 'TODOS') return true;
        if (filtro === 'ACTIVO' || filtro === 'VENTANA_DONACION') return item.estado === filtro;
        return item.categoria.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .includes(filtro.toLowerCase());
    });

    if (filtrados.length === 0) {
        grid.innerHTML = '<div class="empty-state">No hay lotes disponibles con ese criterio en este momento.</div>';
        return;
    }
    grid.innerHTML = filtrados.map(item => renderLotCard(item, false)).join('');
}

async function cargarOfertasYHistorial() {
    try {
        const [ofertas, historial] = await Promise.all([
            apiRequest('/api/consultas/ofertas-destacadas'),
            apiRequest('/api/consultas/historial-precios')
        ]);
        state.historial = historial || [];

        const grid = document.getElementById('grid-ofertas');
        const items = (ofertas || []).map(normalizeLoteVista);
        grid.innerHTML = items.length
            ? items.map(item => renderLotCard(item, true)).join('')
            : '<div class="empty-state">No se encontraron ofertas destacadas actualmente.</div>';

        const tbody = document.getElementById('tabla-historial');
        tbody.innerHTML = state.historial.length
            ? state.historial.map(h => `
                <tr>
                    <td>#${h.id_historial}</td>
                    <td><strong>${escapeHtml(h.lote)}</strong> (Lote ${h.id_lote})</td>
                    <td>${formatCOP(h.precio_anterior)}</td>
                    <td><strong style="color:var(--accent)">${formatCOP(h.precio_nuevo)}</strong></td>
                    <td>${h.stock_momento}</td>
                    <td>${formatDateTime(h.fecha_cambio)}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Sin cambios registrados aún.</td></tr>';
    } catch (err) {
        showToast(err.message, true);
    }
}

/* ==================== MIS ÓRDENES (CONSUMIDOR / ONG) ==================== */

async function cargarMisOrdenes() {
    if (!state.currentUser) return;
    try {
        const todas = await apiRequest('/api/operaciones/ordenes');
        state.ordenes = todas || [];
        const mias = state.ordenes.filter(o => o.id_usuario === state.currentUser.idUsuario);

        const isOng = state.currentUser.rol === 'ONG';
        document.getElementById('mis-ordenes-titulo').textContent =
            isOng ? 'Mis rescates y donaciones' : 'Mis órdenes de rescate';

        document.getElementById('mis-ord-total').textContent = mias.length;
        document.getElementById('mis-ord-pagadas').textContent = mias.filter(o => o.estado_orden === 'PAGADA').length;
        document.getElementById('mis-ord-entregadas').textContent = mias.filter(o => o.estado_orden === 'ENTREGADA').length;

        const tbody = document.getElementById('tabla-mis-ordenes');
        if (!mias.length) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Aún no has realizado reservas. Explora el catálogo para rescatar un lote.</td></tr>';
            return;
        }

        tbody.innerHTML = mias.map(o => {
            const pillClass = o.estado_orden === 'ENTREGADA'
                ? ''
                : (o.estado_orden === 'CANCELADA' || o.estado_orden === 'EXPIRADA' ? ' danger' : ' warn');

            let accion = '<span style="color:var(--text-muted);font-size:0.8rem">Completada</span>';
            if (o.estado_orden === 'RESERVADA') {
                const metodo = (isOng || Number(o.precio_unitario) === 0) ? 'DONACION' : 'TARJETA';
                const labelBtn = metodo === 'DONACION' ? 'Generar código retiro' : 'Pagar y obtener código';
                accion = `<button class="btn-soft" onclick="pagarOrdenRapido(${o.id_orden}, '${metodo}')">${labelBtn}</button>`;
            } else if (o.estado_orden === 'PAGADA') {
                accion = '<span style="color:var(--accent);font-weight:700;font-size:0.8rem">Presenta el código en tienda</span>';
            }

            return `
                <tr>
                    <td><strong>#${o.id_orden}</strong></td>
                    <td><strong>${escapeHtml(o.lote)}</strong><br><small style="color:var(--text-muted)">${escapeHtml(o.comercio)}</small></td>
                    <td>${o.cantidad}</td>
                    <td>${Number(o.precio_unitario) === 0 ? 'GRATIS' : formatCOP(o.precio_unitario)}</td>
                    <td><span class="status-pill${pillClass}">${escapeHtml(o.estado_orden)}</span></td>
                    <td><code>${escapeHtml(o.codigo_retiro || 'Pendiente')}</code></td>
                    <td>${accion}</td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        showToast(err.message, true);
    }
}

/* ==================== VISTAS COMERCIO ==================== */

async function cargarVistaComercioLotes() {
    if (!state.currentComercio) {
        document.getElementById('comercio-lotes-titulo').textContent = 'Sin comercio asociado a este usuario';
        return;
    }
    try {
        const [lotes, historial] = await Promise.all([
            apiRequest('/api/lotes'),
            apiRequest('/api/consultas/historial-precios')
        ]);
        state.lotes = lotes || [];
        state.historial = historial || [];

        const misLotes = state.lotes.filter(l => l.idComercio === state.currentComercio.idComercio);
        const misLotesIds = new Set(misLotes.map(l => l.idLote));

        document.getElementById('comercio-lotes-titulo').textContent =
            `Lotes de ${state.currentComercio.razonSocial}`;

        const selectPrecio = document.getElementById('cp-lote');
        const activos = misLotes.filter(l => l.estadoLote === 'ACTIVO');
        selectPrecio.innerHTML = activos.length
            ? activos.map(l => `<option value="${l.idLote}">#${l.idLote} · ${escapeHtml(l.titulo)} (Vigente: ${formatCOP(l.precioVigente)} · Mín: ${formatCOP(l.precioMinimo)})</option>`).join('')
            : '<option value="">No tienes lotes en estado ACTIVO</option>';

        const miHistorial = state.historial.filter(h => misLotesIds.has(h.id_lote));
        const tbodyHist = document.getElementById('tabla-comercio-historial');
        tbodyHist.innerHTML = miHistorial.length
            ? miHistorial.slice(0, 6).map(h => `
                <tr>
                    <td>${escapeHtml(h.lote)}</td>
                    <td>${formatCOP(h.precio_anterior)}</td>
                    <td><strong style="color:var(--accent)">${formatCOP(h.precio_nuevo)}</strong></td>
                    <td>${formatDateTime(h.fecha_cambio)}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">Aún no hay rebajas registradas.</td></tr>';

        const tbody = document.getElementById('tabla-comercio-lotes');
        tbody.innerHTML = misLotes.length
            ? misLotes.map(l => {
                const pillClass = l.estadoLote === 'ACTIVO' || l.estadoLote === 'VENTANA_DONACION'
                    ? ''
                    : (l.estadoLote === 'CANCELADO' ? ' danger' : ' warn');
                return `
                    <tr>
                        <td><strong>#${l.idLote}</strong></td>
                        <td>${escapeHtml(l.titulo)}</td>
                        <td>${l.stockDisponible} / ${l.stockInicial}</td>
                        <td>${formatCOP(l.precioOriginal)}</td>
                        <td><strong>${formatCOP(l.precioVigente)}</strong></td>
                        <td>${formatCOP(l.precioMinimo)}</td>
                        <td><span class="status-pill${pillClass}">${escapeHtml(l.estadoLote)}</span></td>
                        <td class="actions-cell">
                            <button class="btn-soft" onclick="editarLoteComercio(${l.idLote})">Editar</button>
                            <button class="btn-danger-soft" onclick="eliminarLoteComercio(${l.idLote})">Eliminar</button>
                        </td>
                    </tr>
                `;
            }).join('')
            : '<tr><td colspan="8" style="text-align:center;color:var(--text-muted)">No has publicado lotes todavía.</td></tr>';
    } catch (err) {
        showToast(err.message, true);
    }
}

function resetFormComercioLote() {
    state.editandoComercioLoteId = null;
    document.getElementById('comercio-form-titulo').textContent = 'Publicar nuevo lote';
    document.getElementById('btn-comercio-guardar').textContent = 'Publicar lote';
    document.getElementById('btn-comercio-cancelar').classList.add('hidden');
    document.getElementById('form-comercio-lote').reset();
}

window.editarLoteComercio = function(idLote) {
    const l = state.lotes.find(x => x.idLote === idLote);
    if (!l) return;
    state.editandoComercioLoteId = l.idLote;
    document.getElementById('comercio-form-titulo').textContent = `Editando lote #${l.idLote}`;
    document.getElementById('btn-comercio-guardar').textContent = 'Guardar cambios';
    document.getElementById('btn-comercio-cancelar').classList.remove('hidden');

    document.getElementById('cl-titulo').value = l.titulo || '';
    document.getElementById('cl-peso').value = l.pesoGramos;
    document.getElementById('cl-estado').value = l.estadoLote;
    document.getElementById('cl-stock-ini').value = l.stockInicial;
    document.getElementById('cl-stock-disp').value = l.stockDisponible;
    document.getElementById('cl-p-orig').value = l.precioOriginal;
    document.getElementById('cl-p-base').value = l.precioBase;
    document.getElementById('cl-p-min').value = l.precioMinimo;
    document.getElementById('cl-p-vig').value = l.precioVigente;
    document.getElementById('cl-inicio').value = String(l.ventanaInicio || '').slice(0, 16);
    document.getElementById('cl-fin').value = String(l.ventanaFin || '').slice(0, 16);
    document.getElementById('form-comercio-lote').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

window.eliminarLoteComercio = async function(idLote) {
    if (!confirm(`¿Eliminar el lote #${idLote}?`)) return;
    try {
        await apiRequest(`/api/lotes/${idLote}`, { method: 'DELETE' });
        showToast(`Lote #${idLote} eliminado (HTTP 204).`);
        await cargarVistaComercioLotes();
    } catch (err) {
        showToast(err.message, true);
    }
};

async function cargarVistaComercioEntregas() {
    if (!state.currentComercio) return;
    try {
        const [ordenes, lotes] = await Promise.all([
            apiRequest('/api/operaciones/ordenes'),
            apiRequest('/api/lotes')
        ]);
        state.ordenes = ordenes || [];
        state.lotes = lotes || [];

        const misLotesIds = new Set(
            state.lotes.filter(l => l.idComercio === state.currentComercio.idComercio).map(l => l.idLote)
        );
        const misOrdenes = state.ordenes.filter(o => misLotesIds.has(o.id_lote));

        const tbody = document.getElementById('tabla-comercio-ordenes');
        if (!misOrdenes.length) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Aún no tienes órdenes sobre tus lotes.</td></tr>';
            return;
        }

        tbody.innerHTML = misOrdenes.map(o => {
            const pillClass = o.estado_orden === 'ENTREGADA'
                ? ''
                : (o.estado_orden === 'CANCELADA' || o.estado_orden === 'EXPIRADA' ? ' danger' : ' warn');
            let accion = '—';
            if (o.estado_orden === 'PAGADA') {
                accion = `<button class="btn-primary" style="padding:7px 12px;font-size:0.78rem" onclick="entregarOrdenRapido(${o.id_orden}, '${escapeHtml(o.codigo_retiro || '')}')">Confirmar entrega</button>`;
            } else if (o.estado_orden === 'RESERVADA') {
                accion = '<span style="color:var(--text-muted);font-size:0.78rem">Esperando pago</span>';
            }

            return `
                <tr>
                    <td><strong>#${o.id_orden}</strong></td>
                    <td>${escapeHtml(o.lote)}</td>
                    <td>${escapeHtml(o.usuario)}<br><small style="color:var(--text-muted)">${escapeHtml(o.rol)}</small></td>
                    <td>${o.cantidad}</td>
                    <td><span class="status-pill${pillClass}">${escapeHtml(o.estado_orden)}</span></td>
                    <td><code>${escapeHtml(o.codigo_retiro || 'Pendiente')}</code></td>
                    <td>${accion}</td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        showToast(err.message, true);
    }
}

/* ==================== OPERACIONES ADMIN ==================== */

async function cargarSelectoresOperaciones() {
    try {
        const [lotes, usuarios] = await Promise.all([
            apiRequest('/api/lotes'),
            apiRequest('/api/usuarios')
        ]);
        state.lotes = lotes || [];
        state.usuarios = usuarios || [];

        const lotesOptions = state.lotes.map(l =>
            `<option value="${l.idLote}">#${l.idLote} · ${escapeHtml(l.titulo)} (${l.estadoLote} · Stock: ${l.stockDisponible} · ${formatCOP(l.precioVigente)})</option>`
        ).join('');

        const usuariosOptions = state.usuarios.map(u =>
            `<option value="${u.idUsuario}">#${u.idUsuario} · ${escapeHtml(u.nombreCompleto)} [${u.rol}${u.activo ? '' : ' - INACTIVO'}]</option>`
        ).join('');

        document.getElementById('op-res-lote').innerHTML = lotesOptions;
        document.getElementById('op-pre-lote').innerHTML = lotesOptions;
        document.getElementById('op-res-usuario').innerHTML = usuariosOptions;
        document.getElementById('modal-usuario').innerHTML = usuariosOptions;
    } catch (err) {
        showToast(err.message, true);
    }
}

async function cargarOrdenesAdmin() {
    try {
        const ordenes = await apiRequest('/api/operaciones/ordenes');
        state.ordenes = ordenes || [];
        const tbody = document.getElementById('tabla-ordenes');
        if (!state.ordenes.length) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted)">No hay órdenes registradas.</td></tr>';
            return;
        }
        tbody.innerHTML = state.ordenes.map(o => {
            const pillClass = o.estado_orden === 'ENTREGADA'
                ? ''
                : (o.estado_orden === 'CANCELADA' || o.estado_orden === 'EXPIRADA' ? ' danger' : ' warn');

            let acciones = '—';
            if (o.estado_orden === 'RESERVADA') {
                acciones = `<button class="btn-soft" onclick="pagarOrdenRapido(${o.id_orden}, 'TARJETA')">Registrar pago</button>`;
            } else if (o.estado_orden === 'PAGADA') {
                acciones = `<button class="btn-primary" style="padding:7px 12px;font-size:0.78rem" onclick="entregarOrdenRapido(${o.id_orden}, '${escapeHtml(o.codigo_retiro || '')}')">Confirmar entrega</button>`;
            }

            return `
                <tr>
                    <td><strong>#${o.id_orden}</strong></td>
                    <td>${escapeHtml(o.lote)}<br><small style="color:var(--text-muted)">${escapeHtml(o.comercio)}</small></td>
                    <td>${escapeHtml(o.usuario)}<br><small style="color:var(--text-muted)">${escapeHtml(o.rol)}</small></td>
                    <td>${o.cantidad}</td>
                    <td>${formatCOP(o.precio_unitario)}</td>
                    <td><span class="status-pill${pillClass}">${escapeHtml(o.estado_orden)}</span></td>
                    <td><code>${escapeHtml(o.codigo_retiro || 'Pendiente')}</code></td>
                    <td class="actions-cell">${acciones}</td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        showToast(err.message, true);
    }
}

/* ==================== IMPACTO ==================== */

async function cargarImpacto() {
    try {
        const resumen = await apiRequest('/api/consultas/resumen-impacto');
        const rows = resumen || [];
        const esComercio = state.currentUser?.rol === 'COMERCIO' && state.currentComercio;

        let totalKg = 0;
        let totalCo2 = 0;
        let totalIng = 0;

        if (esComercio) {
            const propio = rows.find(r => r.id_comercio === state.currentComercio.idComercio);
            totalKg = Number(propio?.total_kg_rescatados || 0);
            totalCo2 = Number(propio?.total_co2_evitado_kg || 0);
            totalIng = Number(propio?.total_ingresos_recuperados || 0);
            document.getElementById('impacto-heading').textContent = `Impacto de ${state.currentComercio.razonSocial}`;
            document.getElementById('impacto-tag').textContent = 'TUS MÉTRICAS VS. RED ECOBITE';
            document.getElementById('kpi-kg-label').textContent = 'Tus alimentos rescatados';
            document.getElementById('kpi-co2-label').textContent = 'Tu CO₂ evitado';
            document.getElementById('kpi-ing-label').textContent = 'Tus ingresos recuperados';
        } else {
            rows.forEach(r => {
                totalKg += Number(r.total_kg_rescatados || 0);
                totalCo2 += Number(r.total_co2_evitado_kg || 0);
                totalIng += Number(r.total_ingresos_recuperados || 0);
            });
            document.getElementById('impacto-heading').textContent = 'Impacto ambiental y financiero';
            document.getElementById('impacto-tag').textContent = 'MÉTRICAS ACUMULADAS POR COMERCIO';
            document.getElementById('kpi-kg-label').textContent = 'Alimentos rescatados';
            document.getElementById('kpi-co2-label').textContent = 'CO₂ evitado';
            document.getElementById('kpi-ing-label').textContent = 'Ingresos recuperados';
        }

        document.getElementById('kpi-kg').textContent = `${totalKg.toFixed(2)} kg`;
        document.getElementById('kpi-co2').textContent = `${totalCo2.toFixed(2)} kg`;
        document.getElementById('kpi-ingresos').textContent = formatCOP(totalIng);

        const tbody = document.getElementById('tabla-impacto');
        tbody.innerHTML = rows.length
            ? rows.map(r => {
                const highlight = esComercio && r.id_comercio === state.currentComercio.idComercio ? ' class="row-highlight"' : '';
                return `
                    <tr${highlight}>
                        <td><strong>${escapeHtml(r.comercio)}</strong></td>
                        <td>${escapeHtml(r.zona)}</td>
                        <td>${Number(r.total_kg_rescatados).toFixed(2)} kg</td>
                        <td>${Number(r.total_co2_evitado_kg).toFixed(2)} kg</td>
                        <td><strong>${formatCOP(r.total_ingresos_recuperados)}</strong></td>
                    </tr>
                `;
            }).join('')
            : '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Sin métricas registradas.</td></tr>';
    } catch (err) {
        showToast(err.message, true);
    }
}

/* ==================== MODAL RESERVA Y ACCIONES RÁPIDAS ==================== */

window.abrirModalReserva = async function(idLote) {
    if (!state.usuarios.length) {
        await cargarSelectoresOperaciones();
    }
    const lote = state.catalogo.find(l => l.id === idLote) || state.lotes.find(l => l.idLote === idLote);
    document.getElementById('modal-id-lote').value = idLote;
    document.getElementById('modal-lote-titulo').textContent = lote ? lote.titulo : `Reservar lote #${idLote}`;
    const estado = lote ? (lote.estado || lote.estadoLote) : '';
    const stock = lote ? (lote.stock ?? lote.stockDisponible) : '';
    document.getElementById('modal-lote-info').textContent =
        `Lote #${idLote} · Estado: ${estado} · Stock disponible: ${stock}.`;
    document.getElementById('modal-cantidad').value = 1;
    document.getElementById('modal-metodo').value =
        (estado === 'VENTANA_DONACION' || state.currentUser?.rol === 'ONG') ? 'DONACION' : 'TARJETA';

    const esAdmin = state.currentUser?.rol === 'ADMIN';
    document.getElementById('modal-usuario-wrap').classList.toggle('hidden', !esAdmin);
    const fijoBox = document.getElementById('modal-usuario-fijo');
    fijoBox.classList.toggle('hidden', esAdmin);

    if (!esAdmin && state.currentUser) {
        fijoBox.textContent = `Reservando como: ${state.currentUser.nombreCompleto} (${state.currentUser.rol})`;
    } else if (esAdmin) {
        document.getElementById('modal-usuario').value = String(state.currentUser.idUsuario);
    }

    document.getElementById('modal-reserva').classList.remove('hidden');
};

function cerrarModalReserva() {
    document.getElementById('modal-reserva').classList.add('hidden');
}

window.pagarOrdenRapido = async function(idOrden, metodoPago = 'TARJETA') {
    try {
        const res = await apiRequest(`/api/operaciones/ordenes/${idOrden}/pagar`, {
            method: 'POST',
            body: JSON.stringify({ metodoPago })
        });
        showToast(`Orden #${idOrden} confirmada (${res.estado_orden}). Código de retiro: ${res.codigo_retiro}`);
        await refrescarVistaActual();
    } catch (err) {
        showToast(err.message, true);
    }
};

window.entregarOrdenRapido = async function(idOrden, codigoRetiro) {
    try {
        await apiRequest('/api/operaciones/confirmar-entrega', {
            method: 'POST',
            body: JSON.stringify({ idOrden, codigoRetiro })
        });
        showToast(`Orden #${idOrden} entregada. Métricas de impacto actualizadas por trigger RN-10.`);
        await refrescarVistaActual();
    } catch (err) {
        showToast(err.message, true);
    }
};

/* ==================== CRUD ADMIN ==================== */

function renderFormularioCrud(registro = null) {
    const cfg = CRUD_CONFIG[state.entidadCrud];
    const camposDiv = document.getElementById('crud-campos');
    const titulo = document.getElementById('crud-form-titulo');
    const btnCancelar = document.getElementById('btn-crud-cancelar');
    const btnGuardar = document.getElementById('btn-crud-guardar');

    if (registro) {
        state.editandoId = registro[cfg.idKey];
        titulo.textContent = `Editando ${cfg.titulo} #${state.editandoId}`;
        btnCancelar.classList.remove('hidden');
        btnGuardar.textContent = 'Actualizar registro';
    } else {
        state.editandoId = null;
        titulo.textContent = `Nuevo registro · ${cfg.titulo}`;
        btnCancelar.classList.add('hidden');
        btnGuardar.textContent = 'Crear registro';
    }

    camposDiv.innerHTML = cfg.fields.map(f => {
        let val = registro ? registro[f.name] : (f.defaultValue ?? '');
        if (f.type === 'time' && typeof val === 'string' && val.length >= 5) val = val.slice(0, 5);
        if (f.type === 'datetime-local' && typeof val === 'string' && val.length >= 16) val = val.slice(0, 16);

        if (f.type === 'select') {
            const opts = f.options.map(o =>
                `<option value="${o}" ${String(val) === o ? 'selected' : ''}>${o}</option>`
            ).join('');
            return `<label>${f.label}<select name="${f.name}" ${f.required ? 'required' : ''}>${opts}</select></label>`;
        }

        if (f.type === 'boolean') {
            const boolVal = val === true || val === 'true';
            return `
                <label>${f.label}
                    <select name="${f.name}">
                        <option value="true" ${boolVal ? 'selected' : ''}>Sí</option>
                        <option value="false" ${!boolVal ? 'selected' : ''}>No</option>
                    </select>
                </label>
            `;
        }

        const inputType = f.type === 'decimal' ? 'number' : f.type;
        const stepAttr = f.type === 'decimal' ? 'step="0.01"' : '';
        return `
            <label>${f.label}
                <input type="${inputType}" name="${f.name}" value="${escapeHtml(val)}" ${stepAttr} ${f.required ? 'required' : ''}>
            </label>
        `;
    }).join('');
}

async function cargarCrud() {
    const cfg = CRUD_CONFIG[state.entidadCrud];
    renderFormularioCrud(null);
    try {
        const datos = await apiRequest(cfg.endpoint);
        state.datosCrud = datos || [];

        document.getElementById('crud-thead').innerHTML = `
            <tr>
                ${cfg.columns.map(c => `<th>${c.label}</th>`).join('')}
                <th>Acciones</th>
            </tr>
        `;

        const tbody = document.getElementById('crud-tbody');
        tbody.innerHTML = state.datosCrud.length
            ? state.datosCrud.map(row => {
                const id = row[cfg.idKey];
                return `
                    <tr>
                        ${cfg.columns.map(c => `<td>${escapeHtml(c.format ? c.format(row[c.key]) : row[c.key])}</td>`).join('')}
                        <td class="actions-cell">
                            <button class="btn-soft" onclick="editarRegistroCrud(${id})">Editar</button>
                            <button class="btn-danger-soft" onclick="eliminarRegistroCrud(${id})">Eliminar</button>
                        </td>
                    </tr>
                `;
            }).join('')
            : `<tr><td colspan="${cfg.columns.length + 1}" style="text-align:center;color:var(--text-muted)">Sin registros.</td></tr>`;
    } catch (err) {
        showToast(err.message, true);
    }
}

window.editarRegistroCrud = function(id) {
    const cfg = CRUD_CONFIG[state.entidadCrud];
    const registro = state.datosCrud.find(r => r[cfg.idKey] === id);
    if (registro) {
        renderFormularioCrud(registro);
        document.getElementById('form-crud').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
};

window.eliminarRegistroCrud = async function(id) {
    const cfg = CRUD_CONFIG[state.entidadCrud];
    if (!confirm(`¿Seguro que deseas eliminar el registro #${id}?`)) return;
    try {
        await apiRequest(`${cfg.endpoint}/${id}`, { method: 'DELETE' });
        showToast(`Registro #${id} eliminado correctamente (HTTP 204).`);
        await cargarCrud();
        await refrescarGlobal();
    } catch (err) {
        showToast(err.message, true);
    }
};

function construirPayloadCrud(form) {
    const cfg = CRUD_CONFIG[state.entidadCrud];
    const formData = new FormData(form);
    const payload = {};

    cfg.fields.forEach(f => {
        const raw = formData.get(f.name);
        if (f.type === 'number') payload[f.name] = raw !== '' ? parseInt(raw, 10) : null;
        else if (f.type === 'decimal') payload[f.name] = raw !== '' ? parseFloat(raw) : null;
        else if (f.type === 'boolean') payload[f.name] = raw === 'true';
        else if (f.type === 'time') payload[f.name] = raw && raw.length === 5 ? `${raw}:00` : raw;
        else if (f.type === 'datetime-local') payload[f.name] = raw && raw.length === 16 ? `${raw}:00` : raw;
        else payload[f.name] = raw;
    });
    return payload;
}

/* ==================== REFRESCO Y EVENTOS ==================== */

async function refrescarGlobal() {
    await Promise.all([
        cargarCatalogo(),
        cargarSelectoresOperaciones(),
        cargarImpacto()
    ]);
}

async function refrescarVistaActual() {
    await refrescarGlobal();
    if (state.activeView) {
        await activarVista(state.activeView);
    }
}

function inicializarEventos() {
    document.querySelectorAll('#auth-role-tabs .chip').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#auth-role-tabs .chip').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            state.authRoleTab = btn.dataset.role;
            renderAuthUsers();
        });
    });

    document.getElementById('form-login-email').addEventListener('submit', async e => {
        e.preventDefault();
        const email = document.getElementById('login-email-input').value.trim().toLowerCase();
        const user = state.usuarios.find(u => String(u.email || '').toLowerCase() === email);
        if (!user) {
            showToast(`No existe ningún usuario registrado con el correo "${email}".`, true);
            return;
        }
        await entrarComoUsuario(user);
    });

    document.getElementById('btn-cambiar-usuario').addEventListener('click', cerrarSesion);

    document.getElementById('buscador-catalogo').addEventListener('input', e => {
        state.busquedaCatalogo = e.target.value;
        renderCatalogo();
    });

    document.getElementById('btn-refrescar-catalogo').addEventListener('click', cargarCatalogo);

    document.querySelectorAll('#filtros-catalogo .chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('#filtros-catalogo .chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            state.filtroCatalogo = chip.dataset.filter;
            renderCatalogo();
        });
    });

    document.getElementById('btn-cerrar-modal').addEventListener('click', cerrarModalReserva);
    document.querySelector('#modal-reserva .modal-backdrop').addEventListener('click', cerrarModalReserva);

    document.getElementById('form-modal-reserva').addEventListener('submit', async e => {
        e.preventDefault();
        try {
            const idUsuario = state.currentUser?.rol === 'ADMIN'
                ? parseInt(document.getElementById('modal-usuario').value, 10)
                : state.currentUser.idUsuario;

            const payload = {
                idLote: parseInt(document.getElementById('modal-id-lote').value, 10),
                idUsuario,
                cantidad: parseInt(document.getElementById('modal-cantidad').value, 10),
                metodoPago: document.getElementById('modal-metodo').value
            };
            const orden = await apiRequest('/api/operaciones/reservar', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            cerrarModalReserva();
            showToast(`Reserva exitosa: Orden #${orden.id_orden} creada (${orden.estado_orden}).`);
            await refrescarVistaActual();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    /* Eventos Comercio */
    document.getElementById('btn-comercio-cancelar').addEventListener('click', resetFormComercioLote);

    document.getElementById('form-comercio-lote').addEventListener('submit', async e => {
        e.preventDefault();
        if (!state.currentComercio) {
            showToast('Este usuario no tiene un comercio vinculado.', true);
            return;
        }
        const inicio = document.getElementById('cl-inicio').value;
        const fin = document.getElementById('cl-fin').value;
        const payload = {
            idComercio: state.currentComercio.idComercio,
            titulo: document.getElementById('cl-titulo').value.trim(),
            pesoGramos: parseInt(document.getElementById('cl-peso').value, 10),
            stockInicial: parseInt(document.getElementById('cl-stock-ini').value, 10),
            stockDisponible: parseInt(document.getElementById('cl-stock-disp').value, 10),
            precioOriginal: parseFloat(document.getElementById('cl-p-orig').value),
            precioBase: parseFloat(document.getElementById('cl-p-base').value),
            precioMinimo: parseFloat(document.getElementById('cl-p-min').value),
            precioVigente: parseFloat(document.getElementById('cl-p-vig').value),
            ventanaInicio: inicio.length === 16 ? `${inicio}:00` : inicio,
            ventanaFin: fin.length === 16 ? `${fin}:00` : fin,
            estadoLote: document.getElementById('cl-estado').value
        };
        try {
            if (state.editandoComercioLoteId !== null) {
                await apiRequest(`/api/lotes/${state.editandoComercioLoteId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
                showToast(`Lote #${state.editandoComercioLoteId} actualizado (HTTP 200).`);
            } else {
                await apiRequest('/api/lotes', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                showToast('Lote publicado correctamente (HTTP 201).');
            }
            resetFormComercioLote();
            await cargarVistaComercioLotes();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    document.getElementById('form-comercio-precio').addEventListener('submit', async e => {
        e.preventDefault();
        const idLote = parseInt(document.getElementById('cp-lote').value, 10);
        if (!idLote) {
            showToast('No hay lotes activos seleccionados.', true);
            return;
        }
        try {
            const lote = await apiRequest('/api/operaciones/precio-dinamico', {
                method: 'POST',
                body: JSON.stringify({
                    idLote,
                    porcentajeDescuento: parseFloat(document.getElementById('cp-porcentaje').value)
                })
            });
            showToast(`Rebaja aplicada a "${lote.titulo}": nuevo precio ${formatCOP(lote.precio_vigente)} (auditado por RN-09).`);
            await cargarVistaComercioLotes();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    document.getElementById('form-comercio-entrega').addEventListener('submit', async e => {
        e.preventDefault();
        try {
            const payload = {
                idOrden: parseInt(document.getElementById('ce-orden').value, 10),
                codigoRetiro: document.getElementById('ce-codigo').value.trim()
            };
            await apiRequest('/api/operaciones/confirmar-entrega', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            showToast(`Entrega confirmada para orden #${payload.idOrden}. Impacto actualizado por trigger RN-10.`);
            e.target.reset();
            await cargarVistaComercioEntregas();
            await cargarImpacto();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    /* Eventos Operaciones Admin */
    document.getElementById('form-reservar').addEventListener('submit', async e => {
        e.preventDefault();
        try {
            const payload = {
                idLote: parseInt(document.getElementById('op-res-lote').value, 10),
                idUsuario: parseInt(document.getElementById('op-res-usuario').value, 10),
                cantidad: parseInt(document.getElementById('op-res-cantidad').value, 10),
                metodoPago: document.getElementById('op-res-metodo').value
            };
            const orden = await apiRequest('/api/operaciones/reservar', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            showToast(`Reserva confirmada: Orden #${orden.id_orden} (${orden.estado_orden}).`);
            await refrescarVistaActual();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    document.getElementById('form-precio').addEventListener('submit', async e => {
        e.preventDefault();
        try {
            const payload = {
                idLote: parseInt(document.getElementById('op-pre-lote').value, 10),
                porcentajeDescuento: parseFloat(document.getElementById('op-pre-porcentaje').value)
            };
            const lote = await apiRequest('/api/operaciones/precio-dinamico', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            showToast(`Nuevo precio vigente de "${lote.titulo}": ${formatCOP(lote.precio_vigente)} (auditado por RN-09).`);
            await refrescarVistaActual();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    document.getElementById('form-entrega').addEventListener('submit', async e => {
        e.preventDefault();
        try {
            const payload = {
                idOrden: parseInt(document.getElementById('op-ent-orden').value, 10),
                codigoRetiro: document.getElementById('op-ent-codigo').value.trim()
            };
            await apiRequest('/api/operaciones/confirmar-entrega', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            showToast(`Entrega confirmada para orden #${payload.idOrden}. Impacto ambiental actualizado.`);
            e.target.reset();
            await refrescarVistaActual();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    /* Eventos CRUD Admin */
    document.querySelectorAll('#selector-crud .chip').forEach(chip => {
        chip.addEventListener('click', async () => {
            document.querySelectorAll('#selector-crud .chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            state.entidadCrud = chip.dataset.entity;
            await cargarCrud();
        });
    });

    document.getElementById('btn-crud-cancelar').addEventListener('click', () => renderFormularioCrud(null));

    document.getElementById('form-crud').addEventListener('submit', async e => {
        e.preventDefault();
        const cfg = CRUD_CONFIG[state.entidadCrud];
        const payload = construirPayloadCrud(e.target);
        try {
            if (state.editandoId !== null) {
                await apiRequest(`${cfg.endpoint}/${state.editandoId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
                showToast(`Registro #${state.editandoId} actualizado (HTTP 200).`);
            } else {
                await apiRequest(cfg.endpoint, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                showToast('Registro creado correctamente (HTTP 201).');
            }
            await cargarCrud();
            await refrescarGlobal();
        } catch (err) {
            showToast(err.message, true);
        }
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    inicializarEventos();
    await cargarDatosAcceso();

    const savedId = sessionStorage.getItem('ecobite_user_id');
    if (savedId) {
        const user = state.usuarios.find(u => u.idUsuario === parseInt(savedId, 10));
        if (user) {
            await entrarComoUsuario(user);
        }
    }
});

// ==================== REGISTRO DE USUARIOS (TODOS LOS ROLES) ====================
(() => {
    const modal = document.getElementById('modalRegistroUsuario');
    const btnAbrir = document.getElementById('btnAbrirRegistro');
    const btnCerrar = document.getElementById('btnCerrarRegistro');
    const btnCancelar = document.getElementById('btnCancelarRegistro');
    const backdrop = document.getElementById('backdropRegistro');
    const form = document.getElementById('formRegistroUsuario');
    const selectRol = document.getElementById('regRol');

    if (!modal || !btnAbrir || !form) return;

    let cachedSample = {};

    const syncRolesFromDb = async () => {
        try {
            const resp = await fetch('/api/usuarios');
            if (!resp.ok) return;
            const list = await resp.json();
            if (!Array.isArray(list) || list.length === 0) return;

            cachedSample = list[0];
            const keys = Object.keys(cachedSample);
            const rolKey = ['rol', 'tipoUsuario', 'tipo_usuario'].find(k => keys.includes(k)) || 'rol';
            const dbRoles = [...new Set(list.map(u => u[rolKey]).filter(Boolean))];

            if (dbRoles.length > 0 && selectRol) {
                const labels = {
                    CONSUMIDOR: 'Consumidor',
                    COMERCIO: 'Comercio',
                    ONG: 'ONG',
                    ADMIN: 'Administrador',
                    ADMINISTRADOR: 'Administrador'
                };
                const currentVal = selectRol.value;
                selectRol.innerHTML = dbRoles
                    .map(r => `<option value="${r}">${labels[r] || r}</option>`)
                    .join('');
                if (dbRoles.includes(currentVal)) selectRol.value = currentVal;
            }
        } catch (_) {}
    };

    const abrirModal = async () => {
        await syncRolesFromDb();
        modal.classList.remove('hidden');
    };

    const cerrarModal = () => {
        modal.classList.add('hidden');
        form.reset();
    };

    const notificar = (mensaje, esError = false) => {
        if (typeof showToast === 'function') {
            showToast(mensaje, esError ? 'error' : 'ok');
            return;
        }
        const container = document.querySelector('.toast-container');
        if (!container) {
            alert(mensaje);
            return;
        }
        const el = document.createElement('div');
        el.className = `toast${esError ? ' error' : ''}`;
        el.textContent = mensaje;
        container.appendChild(el);
        setTimeout(() => el.remove(), 4000);
    };

    btnAbrir.addEventListener('click', abrirModal);
    btnCerrar?.addEventListener('click', cerrarModal);
    btnCancelar?.addEventListener('click', cerrarModal);
    backdrop?.addEventListener('click', cerrarModal);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (Object.keys(cachedSample).length === 0) {
            await syncRolesFromDb();
        }

        const keys = Object.keys(cachedSample);
        const pick = (candidates, fallback) => candidates.find(k => keys.includes(k)) || fallback;

        const nombreKey = pick(['nombreCompleto', 'nombre_completo', 'nombre'], 'nombre');
        const correoKey = pick(['correo', 'email', 'correoElectronico'], 'correo');
        const telKey = pick(['telefono', 'celular'], 'telefono');
        const rolKey = pick(['rol', 'tipoUsuario', 'tipo_usuario'], 'rol');
        const activoKey = pick(['activo', 'estado'], 'activo');
        const passKey = pick(['passwordHash', 'password_hash', 'contrasena', 'password'], null);

        const payload = {
            [nombreKey]: document.getElementById('regNombre').value.trim(),
            [correoKey]: document.getElementById('regCorreo').value.trim(),
            [telKey]: document.getElementById('regTelefono').value.trim(),
            [rolKey]: selectRol.value,
            [activoKey]: activoKey === 'estado' ? 'ACTIVO' : true
        };
        if (passKey) payload[passKey] = 'ecobite123';

        try {
            const resp = await fetch('/api/usuarios', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await resp.json().catch(() => ({}));
            if (!resp.ok) {
                throw new Error(data.error || data.message || `Error HTTP ${resp.status}`);
            }

            notificar(`Usuario (${selectRol.value}) creado correctamente.`);
            cerrarModal();
            setTimeout(() => window.location.reload(), 900);
        } catch (err) {
            notificar(err.message, true);
        }
    });
})();

// ==================== VISTA UBICACION ONGS PARA CONSUMIDOR ====================
(() => {
    const ONGS_SQL_SEED = [{"id_usuario":"8","nit":"800111222-1","nombre_entidad":"Fundacion Alimento Solidario","direccion":"Calle 45 # 16-30"},{"id_usuario":"9","nit":"800222333-2","nombre_entidad":"Red Comunitaria Comedores Bogota","direccion":"Carrera 10 # 22-15"},{"id_usuario":"10","nit":"800333444-3","nombre_entidad":"Corporacion Manos que Nutren","direccion":"Calle 127 # 19-50"},{"id_usuario":"11","nit":"800444555-4","nombre_entidad":"Asociacion Esperanza Viva","direccion":"Avenida Caracas # 36-12"},{"id_usuario":"12","nit":"800555666-5","nombre_entidad":"Colectivo Nutricion Infantil Sur","direccion":"Carrera 27 # 18-40 Sur"}];
    let ongDirectoryCache = null;
    let applying = false;

    const isConsumidor = () => {
        const badge = document.querySelector('.topbar .role-badge');
        return badge ? badge.textContent.trim().toUpperCase().includes('CONSUMIDOR') : false;
    };

    const getCatalogSection = () =>
        document.querySelector('#view-catalogo, [data-view-section="catalogo"], .view-section');

    const getOngChip = () => {
        const sec = getCatalogSection();
        if (!sec) return null;
        const chips = Array.from(sec.querySelectorAll('.chips-row .chip'));
        return chips.find(c => {
            const txt = (c.dataset.origLabel || c.textContent || '').toLowerCase();
            return txt.includes('donaci') || txt.includes('ong');
        }) || null;
    };

    const getCardsGrid = () => {
        const sec = getCatalogSection();
        return sec ? sec.querySelector('.cards-grid') : null;
    };

    const pickField = (obj, regex) => {
        if (!obj) return '';
        const key = Object.keys(obj).find(k => regex.test(k) && obj[k] !== null && obj[k] !== '');
        return key ? String(obj[key]) : '';
    };

    const loadOngLocations = async () => {
        if (ongDirectoryCache) return ongDirectoryCache;

        let usuarios = [];
        let zonas = [];
        let apiOngs = [];

        try {
            const [rU, rZ] = await Promise.all([
                fetch('/api/usuarios').catch(() => null),
                fetch('/api/zonas').catch(() => null)
            ]);
            if (rU && rU.ok) usuarios = await rU.json();
            if (rZ && rZ.ok) zonas = await rZ.json();

            for (const ep of ['/api/ongs', '/api/organizaciones-ong', '/api/consultas/ongs']) {
                const rO = await fetch(ep).catch(() => null);
                if (rO && rO.ok) {
                    const data = await rO.json();
                    if (Array.isArray(data) && data.length > 0) {
                        apiOngs = data;
                        break;
                    }
                }
            }
        } catch (_) {}

        const zonaMap = new Map();
        zonas.forEach(z => {
            const id = z.idZona ?? z.id_zona ?? z.id;
            if (id !== undefined) zonaMap.set(String(id), z);
        });

        const ongUsers = usuarios.filter(u =>
            String(u.rol || u.tipoUsuario || u.tipo_usuario || '').toUpperCase().includes('ONG')
        );
        const userMap = new Map();
        ongUsers.forEach(u => {
            const id = u.idUsuario ?? u.id_usuario ?? u.id;
            if (id !== undefined) userMap.set(String(id), u);
        });

        const baseRows = apiOngs.length > 0 ? apiOngs : ONGS_SQL_SEED;
        const result = [];

        if (baseRows.length > 0) {
            baseRows.forEach((row, idx) => {
                const uid = pickField(row, /^id_?usuario$/i);
                const zid = pickField(row, /^id_?zona$/i);
                const u = userMap.get(uid) || ongUsers[idx] || {};
                const z = zonaMap.get(zid) || zonas[idx % Math.max(zonas.length, 1)] || {};

                const nombre = pickField(row, /razon|nombre|organizacion/i)
                    || u.nombreCompleto || u.nombre_completo || u.nombre || `ONG Aliada #${idx + 1}`;
                const direccion = pickField(row, /dir|ubic|sede|calle|carrera/i)
                    || pickField(row, /cobertura|sector|barrio/i)
                    || (z.nombre ? `Sector ${z.nombre}, ${z.localidad || 'Bogotá'}` : 'Bogotá, Colombia');
                const zonaTexto = z.nombre
                    ? `${z.nombre}${z.localidad ? ' · ' + z.localidad : ''}`
                    : (pickField(row, /zona|localidad|ciudad|cobertura/i) || 'Bogotá D.C.');
                const correo = u.correo || u.email || pickField(row, /correo|email/i) || 'Contacto verificado en plataforma';
                const telefono = u.telefono || u.celular || pickField(row, /tel|cel/i) || '';
                const verificada = String(pickField(row, /verific/i) || 'true').toLowerCase() !== 'false';

                result.push({ nombre, direccion, zonaTexto, correo, telefono, verificada });
            });
        } else {
            ongUsers.forEach((u, idx) => {
                const z = zonas[idx % Math.max(zonas.length, 1)] || {};
                const zonaTexto = z.nombre ? `${z.nombre}${z.localidad ? ' · ' + z.localidad : ''}` : 'Bogotá D.C.';
                result.push({
                    nombre: u.nombreCompleto || u.nombre_completo || u.nombre || `ONG Aliada #${idx + 1}`,
                    direccion: z.nombre ? `Punto de acopio ${z.nombre}, ${z.localidad || 'Bogotá'}` : 'Bogotá, Colombia',
                    zonaTexto,
                    correo: u.correo || u.email || '',
                    telefono: u.telefono || '',
                    verificada: true
                });
            });
        }

        ongDirectoryCache = result;
        return result;
    };

    const renderOngLocations = async (grid) => {
        const ongs = await loadOngLocations();
        applying = true;
        try {
            if (!ongs.length) {
                grid.innerHTML = `<div class="empty-state ong-location-card">No hay ubicaciones de ONGs registradas por el momento.</div>`;
                return;
            }

            grid.innerHTML = ongs.map(ong => {
                const mapsQuery = encodeURIComponent(`${ong.nombre}, ${ong.direccion}, Bogotá, Colombia`);
                return `
                    <article class="lot-card ong-location-card">
                        <div class="lot-visual donacion">
                            <span class="lot-badge">${ong.verificada ? 'ONG VERIFICADA' : 'ONG ALIADA'}</span>
                            <span class="lot-discount-pill">UBICACIÓN</span>
                        </div>
                        <div class="lot-body">
                            <span class="lot-meta">${ong.zonaTexto}</span>
                            <h3 class="lot-title">${ong.nombre}</h3>
                            <p class="lot-comercio"><strong>Dirección:</strong> ${ong.direccion}</p>
                            <p class="lot-comercio">${ong.correo}${ong.telefono ? ' · Tel: ' + ong.telefono : ''}</p>
                            <div class="lot-footer">
                                <span>Punto de acopio solidario</span>
                                <strong>Solo entregas ONG</strong>
                            </div>
                            <div class="lot-actions">
                                <a href="https://www.google.com/maps/search/?api=1&query=${mapsQuery}"
                                   target="_blank" rel="noopener noreferrer"
                                   class="btn-primary" style="text-decoration:none; text-align:center; width:100%;">
                                    Ver ubicación en mapa
                                </a>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');
        } finally {
            applying = false;
        }
    };

    const syncConsumidorOngView = () => {
        if (applying) return;
        const ongChip = getOngChip();
        const grid = getCardsGrid();
        if (!ongChip || !grid) return;

        if (!ongChip.dataset.origLabel) {
            ongChip.dataset.origLabel = ongChip.textContent.trim();
        }

        if (isConsumidor()) {
            if (ongChip.textContent.trim() !== 'Dónde quedan las ONGs') {
                ongChip.textContent = 'Dónde quedan las ONGs';
            }

            if (ongChip.classList.contains('active')) {
                if (!grid.querySelector('.ong-location-card')) {
                    renderOngLocations(grid);
                }
            } else {
                applying = true;
                try {
                    grid.querySelectorAll('.ong-location-card').forEach(el => el.remove());
                    grid.querySelectorAll('.lot-card').forEach(card => {
                        if (card.querySelector('.lot-visual.donacion')) {
                            card.style.display = 'none';
                        }
                    });
                } finally {
                    applying = false;
                }
            }
        } else {
            if (ongChip.textContent.trim() !== ongChip.dataset.origLabel) {
                ongChip.textContent = ongChip.dataset.origLabel;
            }
            if (grid.querySelector('.ong-location-card')) {
                applying = true;
                try {
                    grid.querySelectorAll('.ong-location-card').forEach(el => el.remove());
                } finally {
                    applying = false;
                }
            }
        }
    };

    const observer = new MutationObserver(() => syncConsumidorOngView());
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('click', () => setTimeout(syncConsumidorOngView, 40));
    window.addEventListener('DOMContentLoaded', () => setTimeout(syncConsumidorOngView, 150));
})();