const state = {
    catalogo: [],
    lotes: [],
    usuarios: [],
    filtroCatalogo: 'TODOS',
    busquedaCatalogo: '',
    entidadCrud: 'zonas',
    editandoId: null,
    datosCrud: []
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
    setTimeout(() => toast.remove(), isError ? 6000 : 3800);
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

        const grid = document.getElementById('grid-ofertas');
        const items = (ofertas || []).map(normalizeLoteVista);
        grid.innerHTML = items.length
            ? items.map(item => renderLotCard(item, true)).join('')
            : '<div class="empty-state">No se encontraron ofertas destacadas actualmente.</div>';

        const tbody = document.getElementById('tabla-historial');
        tbody.innerHTML = (historial && historial.length)
            ? historial.map(h => `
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

async function cargarOrdenes() {
    try {
        const ordenes = await apiRequest('/api/operaciones/ordenes');
        const tbody = document.getElementById('tabla-ordenes');
        if (!ordenes || !ordenes.length) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted)">No hay órdenes registradas.</td></tr>';
            return;
        }
        tbody.innerHTML = ordenes.map(o => {
            const pillClass = o.estado_orden === 'ENTREGADA'
                ? ''
                : (o.estado_orden === 'CANCELADA' || o.estado_orden === 'EXPIRADA' ? ' danger' : ' warn');

            let acciones = '—';
            if (o.estado_orden === 'RESERVADA') {
                acciones = `<button class="btn-soft" onclick="pagarOrdenRapido(${o.id_orden})">Registrar pago</button>`;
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

async function cargarImpacto() {
    try {
        const resumen = await apiRequest('/api/consultas/resumen-impacto');
        let totalKg = 0;
        let totalCo2 = 0;
        let totalIng = 0;

        (resumen || []).forEach(r => {
            totalKg += Number(r.total_kg_rescatados || 0);
            totalCo2 += Number(r.total_co2_evitado_kg || 0);
            totalIng += Number(r.total_ingresos_recuperados || 0);
        });

        document.getElementById('kpi-kg').textContent = `${totalKg.toFixed(2)} kg`;
        document.getElementById('kpi-co2').textContent = `${totalCo2.toFixed(2)} kg`;
        document.getElementById('kpi-ingresos').textContent = formatCOP(totalIng);

        const tbody = document.getElementById('tabla-impacto');
        tbody.innerHTML = (resumen && resumen.length)
            ? resumen.map(r => `
                <tr>
                    <td><strong>${escapeHtml(r.comercio)}</strong></td>
                    <td>${escapeHtml(r.zona)}</td>
                    <td>${Number(r.total_kg_rescatados).toFixed(2)} kg</td>
                    <td>${Number(r.total_co2_evitado_kg).toFixed(2)} kg</td>
                    <td><strong>${formatCOP(r.total_ingresos_recuperados)}</strong></td>
                </tr>
            `).join('')
            : '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Sin métricas registradas.</td></tr>';
    } catch (err) {
        showToast(err.message, true);
    }
}

window.abrirModalReserva = async function(idLote) {
    if (!state.usuarios.length) {
        await cargarSelectoresOperaciones();
    }
    const lote = state.catalogo.find(l => l.id === idLote) || state.lotes.find(l => l.idLote === idLote);
    document.getElementById('modal-id-lote').value = idLote;
    document.getElementById('modal-lote-titulo').textContent = lote ? (lote.titulo) : `Reservar lote #${idLote}`;
    const estado = lote ? (lote.estado || lote.estadoLote) : '';
    const stock = lote ? (lote.stock ?? lote.stockDisponible) : '';
    document.getElementById('modal-lote-info').textContent =
        `Lote #${idLote} · Estado: ${estado} · Stock disponible: ${stock}.`;
    document.getElementById('modal-cantidad').value = 1;
    document.getElementById('modal-metodo').value = estado === 'VENTANA_DONACION' ? 'DONACION' : 'TARJETA';
    document.getElementById('modal-reserva').classList.remove('hidden');
};

function cerrarModalReserva() {
    document.getElementById('modal-reserva').classList.add('hidden');
}

window.pagarOrdenRapido = async function(idOrden) {
    try {
        const res = await apiRequest(`/api/operaciones/ordenes/${idOrden}/pagar`, {
            method: 'POST',
            body: JSON.stringify({ metodoPago: 'TARJETA' })
        });
        showToast(`Orden #${idOrden} pagada. Código de retiro: ${res.codigo_retiro}`);
        await cargarOrdenes();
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
        await Promise.all([cargarOrdenes(), cargarImpacto()]);
    } catch (err) {
        showToast(err.message, true);
    }
};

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
        if (f.type === 'time' && typeof val === 'string' && val.length >= 5) {
            val = val.slice(0, 5);
        }
        if (f.type === 'datetime-local' && typeof val === 'string' && val.length >= 16) {
            val = val.slice(0, 16);
        }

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
        if (f.type === 'number') {
            payload[f.name] = raw !== '' ? parseInt(raw, 10) : null;
        } else if (f.type === 'decimal') {
            payload[f.name] = raw !== '' ? parseFloat(raw) : null;
        } else if (f.type === 'boolean') {
            payload[f.name] = raw === 'true';
        } else if (f.type === 'time') {
            payload[f.name] = raw && raw.length === 5 ? `${raw}:00` : raw;
        } else if (f.type === 'datetime-local') {
            payload[f.name] = raw && raw.length === 16 ? `${raw}:00` : raw;
        } else {
            payload[f.name] = raw;
        }
    });
    return payload;
}

async function refrescarGlobal() {
    await Promise.all([
        cargarCatalogo(),
        cargarSelectoresOperaciones(),
        cargarOrdenes(),
        cargarOfertasYHistorial(),
        cargarImpacto()
    ]);
}

function inicializarEventos() {
    document.querySelectorAll('.nav-pill').forEach(btn => {
        btn.addEventListener('click', async () => {
            document.querySelectorAll('.nav-pill').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.dataset.view;
            document.getElementById(`vista-${view}`).classList.add('active');

            if (view === 'catalogo') await cargarCatalogo();
            if (view === 'ofertas') await cargarOfertasYHistorial();
            if (view === 'operaciones') {
                await cargarSelectoresOperaciones();
                await cargarOrdenes();
            }
            if (view === 'impacto') await cargarImpacto();
            if (view === 'crud') await cargarCrud();
        });
    });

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
            const payload = {
                idLote: parseInt(document.getElementById('modal-id-lote').value, 10),
                idUsuario: parseInt(document.getElementById('modal-usuario').value, 10),
                cantidad: parseInt(document.getElementById('modal-cantidad').value, 10),
                metodoPago: document.getElementById('modal-metodo').value
            };
            const orden = await apiRequest('/api/operaciones/reservar', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            cerrarModalReserva();
            showToast(`Reserva exitosa: Orden #${orden.id_orden} creada (estado ${orden.estado_orden}).`);
            await refrescarGlobal();
        } catch (err) {
            showToast(err.message, true);
        }
    });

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
            await refrescarGlobal();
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
            await refrescarGlobal();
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
            await Promise.all([cargarOrdenes(), cargarImpacto()]);
        } catch (err) {
            showToast(err.message, true);
        }
    });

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
                showToast(`Registro creado correctamente (HTTP 201).`);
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
    await refrescarGlobal();
});