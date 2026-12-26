   import { ENV } from '../../Config/config.js';

// ============================================================
// CONFIGURACIÓN DE ENTORNO
// ============================================================
const IS_LOCAL =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';

const SQLSERVER_BASE_URL = IS_LOCAL
    ? 'http://localhost:3001'
    : ENV.AZURE_API_KEY_URL;

console.log(`🔌 Backend SQL Server: (${IS_LOCAL ? 'LOCAL' : 'PRODUCCIÓN'})`);

// ============================================================
// ESTADO
// ============================================================
let episodiosData = {
    iframe: [],
    enlaces: [],
    descargas: [],
    original: []
};

// Mapeo de tipos a endpoints (idénticos al backend)
const endpoints = {
    iframe: {
        series:          '/nombres-series',
        temporadas:      '/temporadas',
        idiomas:         '/idiomas',
        servidores:      '/servidores',
        episodios:       '/episodios',
        deleteEpisodio:  '/eliminar-episodio',
        deleteServidor:  '/eliminar-servidor'
    },
    enlaces: {
        series:          '/nombres-series-url',
        temporadas:      '/temporadas-url',
        idiomas:         '/idiomas-url',
        servidores:      '/servidores-url',
        episodios:       '/episodios-url',
        deleteEpisodio:  '/eliminar-episodio-url',
        deleteServidor:  '/eliminar-servidor-url'
    },
    descargas: {
        series:          '/nombres-series-descargas',
        temporadas:      '/temporadas-descargas',
        idiomas:         '/idiomas-descargas',
        servidores:      '/servidores-descargas',
        episodios:       '/episodios-descargas',
        deleteEpisodio:  '/eliminar-episodio-descargas',
        deleteServidor:  '/eliminar-servidor-descargas'
    },
    original: {
        series:          '/nombres-series-original',
        temporadas:      '/temporadas-original',
        idiomas:         '/idiomas-original',
        servidores:      '/servidores-original',
        episodios:       '/episodios-original',
        deleteEpisodio:  '/eliminar-episodio-original',
        deleteServidor:  '/eliminar-servidor-original'
    }
};

// ============================================================
// MENSAJES
// ============================================================
function showMessage(message, type = 'success') {
    const msgDiv = document.getElementById('message');
    msgDiv.className = `message ${type}`;
    msgDiv.innerHTML = message;
    clearTimeout(msgDiv._timeout);
    msgDiv._timeout = setTimeout(() => {
        msgDiv.style.display = 'none';
        msgDiv.className = 'message';
    }, 5000);
}

// ============================================================
// CARGAR SERIES
// ============================================================
async function cargarSeries(tipo) {
    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}${endpoints[tipo].series}`);
        const series = await response.json();
        const select = document.getElementById(`${tipo}-serie`);
        select.innerHTML = '<option value="">Seleccionar serie...</option>';
        series.forEach(serie => {
            select.innerHTML += `<option value="${serie}">${serie}</option>`;
        });
    } catch (error) {
        console.error(`Error cargando series para ${tipo}:`, error);
    }
}

// ============================================================
// CARGAR TEMPORADAS
// ============================================================
async function cargarTemporadas(tipo) {
    const serie = document.getElementById(`${tipo}-serie`).value;
    const temporadaSelect = document.getElementById(`${tipo}-temporada`);
    const idiomaSelect = document.getElementById(`${tipo}-idioma`);
    const servidorSelect = document.getElementById(`${tipo}-servidor`);

    if (!serie) {
        temporadaSelect.innerHTML = '<option value="">Primero selecciona una serie</option>';
        temporadaSelect.disabled = true;
        return;
    }

    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}${endpoints[tipo].temporadas}?serie=${encodeURIComponent(serie)}`);
        const temporadas = await response.json();
        temporadaSelect.innerHTML = '<option value="">Seleccionar temporada...</option>';
        temporadas.forEach(temp => {
            temporadaSelect.innerHTML += `<option value="${temp}">${temp}</option>`;
        });
        temporadaSelect.disabled = false;

        idiomaSelect.innerHTML = '<option value="">Primero selecciona una temporada</option>';
        idiomaSelect.disabled = true;
        servidorSelect.innerHTML = '<option value="">Primero selecciona un idioma</option>';
        servidorSelect.disabled = true;

        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">Selecciona los filtros para ver los episodios</td></tr>';
    } catch (error) {
        console.error(`Error cargando temporadas para ${tipo}:`, error);
    }
}

// ============================================================
// CARGAR IDIOMAS
// ============================================================
async function cargarIdiomas(tipo) {
    const serie = document.getElementById(`${tipo}-serie`).value;
    const temporada = document.getElementById(`${tipo}-temporada`).value;
    const idiomaSelect = document.getElementById(`${tipo}-idioma`);
    const servidorSelect = document.getElementById(`${tipo}-servidor`);

    if (!serie || !temporada) return;

    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}${endpoints[tipo].idiomas}?serie=${encodeURIComponent(serie)}&temporada=${encodeURIComponent(temporada)}`);
        const idiomas = await response.json();
        idiomaSelect.innerHTML = '<option value="">Seleccionar idioma...</option>';
        idiomas.forEach(idi => {
            idiomaSelect.innerHTML += `<option value="${idi}">${idi}</option>`;
        });
        idiomaSelect.disabled = false;

        servidorSelect.innerHTML = '<option value="">Primero selecciona un idioma</option>';
        servidorSelect.disabled = true;

        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">Selecciona los filtros para ver los episodios</td></tr>';
    } catch (error) {
        console.error(`Error cargando idiomas para ${tipo}:`, error);
    }
}

// ============================================================
// CARGAR SERVIDORES
// ============================================================
async function cargarServidores(tipo) {
    const serie = document.getElementById(`${tipo}-serie`).value;
    const temporada = document.getElementById(`${tipo}-temporada`).value;
    const idioma = document.getElementById(`${tipo}-idioma`).value;
    const servidorSelect = document.getElementById(`${tipo}-servidor`);

    if (!serie || !temporada || !idioma) return;

    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}${endpoints[tipo].servidores}?serie=${encodeURIComponent(serie)}&temporada=${encodeURIComponent(temporada)}&idioma=${encodeURIComponent(idioma)}`);
        const servidores = await response.json();
        servidorSelect.innerHTML = '<option value="">Seleccionar servidor...</option>';
        servidores.forEach(serv => {
            servidorSelect.innerHTML += `<option value="${serv}">${serv}</option>`;
        });
        servidorSelect.disabled = false;

        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">Selecciona un servidor para ver los episodios</td></tr>';
    } catch (error) {
        console.error(`Error cargando servidores para ${tipo}:`, error);
    }
}

// ============================================================
// CARGAR EPISODIOS
// ============================================================
async function cargarEpisodios(tipo) {
    const serie = document.getElementById(`${tipo}-serie`).value;
    const temporada = document.getElementById(`${tipo}-temporada`).value;
    const idioma = document.getElementById(`${tipo}-idioma`).value;
    const servidor = document.getElementById(`${tipo}-servidor`).value;

    if (!serie || !temporada || !idioma || !servidor) return;

    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}${endpoints[tipo].episodios}?serie=${encodeURIComponent(serie)}&temporada=${encodeURIComponent(temporada)}&idioma=${encodeURIComponent(idioma)}&servidor=${encodeURIComponent(servidor)}`);
        const episodios = await response.json();
        episodiosData[tipo] = episodios;

        const tbody = document.getElementById(`${tipo}-tbody`);
        if (episodios.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">No hay episodios para esta selección</td></tr>';
            return;
        }

        const esJumpshare = (tipo === 'iframe' && servidor && servidor.toLowerCase().includes('jumpshare'));
        const esTelegram = (servidor && servidor.toLowerCase().includes('telegram'));

        tbody.innerHTML = episodios.map(ep => {
            // 🔑 Acepta: iframe (SQL Server), URL (SQL Server mayúsculas), url (minúsculas)
            let contenido = ep.iframe || ep.URL || ep.url || 'N/A';

            // Si es Telegram o apunta a Railway, escapamos el HTML para mostrarlo como texto (evita 24+ streams simultáneos)
            if (contenido !== 'N/A' && (esTelegram || contenido.includes('railway.app'))) {
                const textoEscapado = contenido
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
                contenido = `<code style="word-break:break-all; font-size:0.85rem; color:#0f172a;">${textoEscapado}</code>`;
            } else if (esJumpshare && contenido && contenido.includes('<iframe')) {
                contenido = `<div class="iframe-wrapper">${contenido}</div>`;
            }

            return `
                <tr>
                    <td class="checkbox-cell"><input type="checkbox" value="${ep.episodio}" class="episodio-checkbox-${tipo}"></td>
                    <td>${ep.episodio}</td>
                    <td>${contenido}</td>
                </tr>
            `;
        }).join('');

        const selectAll = document.getElementById(`${tipo}-select-all`);
        if (selectAll) selectAll.checked = false;

    } catch (error) {
        console.error(`Error cargando episodios para ${tipo}:`, error);
        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#dc2626;">Error al cargar episodios</td></tr>';
    }
}

// ============================================================
// SELECCIONAR TODOS
// ============================================================
function seleccionarTodos(tipo) {
    const selectAll = document.getElementById(`${tipo}-select-all`);
    const checkboxes = document.querySelectorAll(`.episodio-checkbox-${tipo}`);
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// ============================================================
// ELIMINAR SELECCIONADOS
// ============================================================
async function eliminarSeleccionados(tipo) {
    const serie = document.getElementById(`${tipo}-serie`).value;
    const temporada = document.getElementById(`${tipo}-temporada`).value;
    const idioma = document.getElementById(`${tipo}-idioma`).value;
    const servidor = document.getElementById(`${tipo}-servidor`).value;

    const checkboxes = document.querySelectorAll(`.episodio-checkbox-${tipo}:checked`);
    if (checkboxes.length === 0) {
        showMessage('Selecciona al menos un episodio para eliminar', 'error');
        return;
    }

    const episodiosAEliminar = Array.from(checkboxes).map(cb => cb.value);

    if (!confirm(`¿Estás seguro de eliminar ${episodiosAEliminar.length} episodio(s)?`)) return;

    let eliminados = 0;
    let errores = 0;

    for (const episodio of episodiosAEliminar) {
        try {
            const response = await fetch(`${SQLSERVER_BASE_URL}${endpoints[tipo].deleteEpisodio}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ serie, temporada, idioma, servidor, episodio })
            });

            if (response.ok) eliminados++;
            else errores++;
        } catch (error) {
            errores++;
            console.error(`Error eliminando episodio ${episodio}:`, error);
        }
    }

    showMessage(
        `✅ ${eliminados} episodios eliminados correctamente${errores > 0 ? `, ${errores} errores` : ''}`,
        eliminados > 0 ? 'success' : 'error'
    );

    await cargarEpisodios(tipo);
}

// ============================================================
// ELIMINAR SERVIDOR COMPLETO
// ============================================================
async function eliminarServidorCompleto(tipo) {
    const serie = document.getElementById(`${tipo}-serie`).value;
    const temporada = document.getElementById(`${tipo}-temporada`).value;
    const idioma = document.getElementById(`${tipo}-idioma`).value;
    const servidor = document.getElementById(`${tipo}-servidor`).value;

    if (!serie || !temporada || !idioma || !servidor) {
        showMessage('Selecciona todos los filtros antes de eliminar un servidor completo', 'error');
        return;
    }

    const totalEpisodios = episodiosData[tipo].length;
    if (totalEpisodios === 0) {
        showMessage('No hay episodios para eliminar en este servidor', 'error');
        return;
    }

    if (!confirm(`⚠️ ADVERTENCIA: Esto eliminará TODOS los ${totalEpisodios} episodios del servidor "${servidor}"\n\n¿Estás completamente seguro?`)) return;

    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}${endpoints[tipo].deleteServidor}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ serie, temporada, idioma, servidor })
        });

        const result = await response.json();

        if (response.ok) {
            showMessage(result.message, 'success');
            await cargarEpisodios(tipo);
        } else {
            showMessage(result.error || 'Error al eliminar el servidor', 'error');
        }
    } catch (error) {
        console.error(`Error eliminando servidor completo para ${tipo}:`, error);
        showMessage('Error de conexión al eliminar el servidor', 'error');
    }
}

// ============================================================
// ELIMINACIÓN UNIVERSAL DE SERVIDOR (AZURE SQL)
// ============================================================
async function cargarServidoresGlobales() {
    const select = document.getElementById('universal-servidor');
    const status = document.getElementById('universal-status');
    select.innerHTML = '<option value="">Cargando servidores...</option>';
    select.disabled = true;
    status.classList.add('visible');
    status.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Consultando servidores únicos en las 4 tablas...';

    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}/servidores-globales`);
        const servidores = await response.json();

        if (!response.ok) throw new Error(servidores.error || 'Error obteniendo servidores');

        if (!Array.isArray(servidores) || servidores.length === 0) {
            select.innerHTML = '<option value="">No se encontraron servidores</option>';
            status.innerHTML = 'No hay servidores registrados en las tablas.';
            return;
        }

        select.innerHTML = '<option value="">Seleccionar servidor...</option>';
        servidores.forEach(serv => {
            const opt = document.createElement('option');
            opt.value = serv;
            opt.textContent = serv;
            select.appendChild(opt);
        });
        select.disabled = false;
        status.innerHTML = `<i class="fas fa-check-circle" style="color:#34a853;"></i> ${servidores.length} servidor(es) único(s) encontrados.`;
    } catch (error) {
        console.error(error);
        select.innerHTML = '<option value="">Error al cargar</option>';
        status.innerHTML = `<span style="color:#dc2626;">Error: ${error.message}</span>`;
    }
}

function abrirModalUniversal() {
    document.getElementById('modal-universal').classList.add('open');
    cargarServidoresGlobales();
}

function cerrarModalUniversal() {
    document.getElementById('modal-universal').classList.remove('open');
}

async function ejecutarEliminacionUniversal() {
    const servidorObjetivo = document.getElementById('universal-servidor').value;
    const checks = document.querySelectorAll('.univ-col-check:checked');
    const colecciones = Array.from(checks).map(c => c.value);
    const status = document.getElementById('universal-status');
    const btn = document.getElementById('btn-ejecutar-universal');

    if (!servidorObjetivo) {
        showMessage('Selecciona un servidor para eliminar', 'error');
        return;
    }
    if (colecciones.length === 0) {
        showMessage('Marca al menos una tabla', 'error');
        return;
    }

    const nombres = colecciones.join(', ').toUpperCase();
    if (!confirm(`⚠️ ELIMINACIÓN UNIVERSAL\n\nSe eliminará el servidor "${servidorObjetivo}" y TODOS sus episodios/iframes/URLs de TODAS las series en:\n${nombres}\n\nEsta acción es irreversible. ¿Continuar?`)) {
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Eliminando...';
    status.classList.add('visible');
    status.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Eliminando registros en Azure SQL...';

    try {
        const response = await fetch(`${SQLSERVER_BASE_URL}/eliminar-servidor-universal`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ servidor: servidorObjetivo, colecciones })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error en la eliminación universal');

        const detalle = (data.resumen || [])
            .map(r => `<strong>${r.tipo.toUpperCase()}</strong>: ${r.eliminados} registro(s)`)
            .join('<br>');

        status.innerHTML = `✅ Eliminación completada para <strong>${servidorObjetivo}</strong>:<br>${detalle}`;
        showMessage(data.message, 'success');

        await cargarServidoresGlobales();
    } catch (error) {
        console.error(error);
        status.innerHTML = `<span style="color:#dc2626;">Error: ${error.message}</span>`;
        showMessage(`Error en eliminación universal: ${error.message}`, 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-trash-alt"></i> Eliminar de todas las series';
    }
}

// ============================================================
// CAMBIO DE PESTAÑA
// ============================================================
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        // Si no es un tab de contenido (no tiene data-tab), salir
        if (!tabId) return;

        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
        document.getElementById(`panel-${tabId}`).classList.add('active');

        const select = document.getElementById(`${tabId}-serie`);
        if (select.options.length <= 1) {
            cargarSeries(tabId);
        }
    });
});

// ============================================================
// INICIALIZACIÓN
// ============================================================
cargarSeries('iframe');
cargarSeries('enlaces');
cargarSeries('descargas');
cargarSeries('original');


Object.assign(window, {
  cargarTemporadas,
  cargarIdiomas,
  cargarServidores,
  cargarEpisodios,
  seleccionarTodos,
  eliminarSeleccionados,
  eliminarServidorCompleto,
  abrirModalUniversal,
  cerrarModalUniversal,
  ejecutarEliminacionUniversal
});