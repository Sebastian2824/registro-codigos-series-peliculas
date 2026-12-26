import { ENV } from '../../Config/config.js';
// ========== CONFIGURACIÓN FIREBASE ==========
    const firebaseConfig = {
      apiKey: ENV.FIREBASE_API_KEY,
  authDomain: ENV.FIREBASE_AUTH_DOMAIN,
  projectId: ENV.FIREBASE_PROYECT_ID,
  storageBucket: ENV.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: ENV.FIREBASE_MESSAGING_SENDER_ID,
  appId: ENV.FIREBASE_APP_ID,
  measurementId: ENV.FIREBASE_MEASUREMENT_ID
    };

    firebase.initializeApp(firebaseConfig);
    const db = firebase.firestore();

    // ========== CONFIGURACIÓN DE COLECCIONES ==========
    const collections = {
      iframe: { name: "animes-series", field: "iframe" },
      enlaces: { name: "animes-series-enlaces", field: "url" },
      descargas: { name: "animes-series-descargas", field: "iframe" },
      original: { name: "animes-series-original", field: "url" }
    };

    let episodiosData = { iframe: [], enlaces: [], descargas: [], original: [] };

    // ========== UTILIDADES ==========
    function showMessage(message, type = 'success') {
      const msgDiv = document.getElementById('message');
      msgDiv.className = `message ${type}`;
      msgDiv.innerHTML = message;
      msgDiv.style.display = 'block';
      clearTimeout(msgDiv._timeout);
      msgDiv._timeout = setTimeout(() => {
        msgDiv.style.display = 'none';
        msgDiv.className = 'message';
      }, 5000);
    }

    function escapeHtml(text) {
      if (!text) return '';
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    function actualizarContador(tipo, total) {
      const counterDiv = document.getElementById(`${tipo}-counter`);
      if (total === 0) {
        counterDiv.style.display = 'none';
      } else {
        counterDiv.style.display = 'inline-block';
        const span = counterDiv.querySelector('span');
        if (span) span.textContent = total;
        else counterDiv.innerHTML = `<i class="fas fa-list"></i> ${total} episodio(s)`;
      }
    }

    // ========== FUNCIONES DE CARGA ==========
    async function cargarSeries(tipo) {
      try {
        const snapshot = await db.collection(collections[tipo].name).get();
        const series = [];
        snapshot.forEach(doc => series.push(doc.id));
        series.sort();
        const select = document.getElementById(`${tipo}-serie`);
        select.innerHTML = '<option value="">Seleccionar serie...</option>';
        series.forEach(serie => {
          const opt = document.createElement('option');
          opt.value = serie;
          opt.textContent = serie;
          select.appendChild(opt);
        });
      } catch (error) {
        console.error(error);
        showMessage(`Error cargando series: ${error.message}`, 'error');
      }
    }

    async function cargarTemporadas(tipo) {
      const serie = document.getElementById(`${tipo}-serie`).value;
      if (!serie) return;
      try {
        const snapshot = await db.collection(collections[tipo].name).doc(serie).collection("Temporadas").get();
        const temporadas = [];
        snapshot.forEach(doc => temporadas.push(doc.id));
        temporadas.sort();
        const select = document.getElementById(`${tipo}-temporada`);
        select.innerHTML = '<option value="">Seleccionar temporada...</option>';
        temporadas.forEach(temp => {
          const opt = document.createElement('option');
          opt.value = temp;
          opt.textContent = temp;
          select.appendChild(opt);
        });
        select.disabled = false;
        // Resetear siguientes selects
        document.getElementById(`${tipo}-idioma`).innerHTML = '<option value="">Selecciona temporada</option>';
        document.getElementById(`${tipo}-idioma`).disabled = true;
        document.getElementById(`${tipo}-servidor`).innerHTML = '<option value="">Selecciona idioma</option>';
        document.getElementById(`${tipo}-servidor`).disabled = true;
        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">Selecciona los filtros para ver los episodios</td></tr>';
        actualizarContador(tipo, 0);
      } catch (error) {
        console.error(error);
      }
    }

    async function cargarIdiomas(tipo) {
      const serie = document.getElementById(`${tipo}-serie`).value;
      const temporada = document.getElementById(`${tipo}-temporada`).value;
      if (!serie || !temporada) return;
      try {
        const snapshot = await db.collection(collections[tipo].name).doc(serie)
          .collection("Temporadas").doc(temporada).collection("Idiomas").get();
        const idiomas = [];
        snapshot.forEach(doc => idiomas.push(doc.id));
        idiomas.sort();
        const select = document.getElementById(`${tipo}-idioma`);
        select.innerHTML = '<option value="">Seleccionar idioma...</option>';
        idiomas.forEach(idi => {
          const opt = document.createElement('option');
          opt.value = idi;
          opt.textContent = idi;
          select.appendChild(opt);
        });
        select.disabled = false;
        document.getElementById(`${tipo}-servidor`).innerHTML = '<option value="">Selecciona idioma</option>';
        document.getElementById(`${tipo}-servidor`).disabled = true;
        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">Selecciona un servidor</td></tr>';
        actualizarContador(tipo, 0);
      } catch (error) {
        console.error(error);
      }
    }

    async function cargarServidores(tipo) {
      const serie = document.getElementById(`${tipo}-serie`).value;
      const temporada = document.getElementById(`${tipo}-temporada`).value;
      const idioma = document.getElementById(`${tipo}-idioma`).value;
      if (!serie || !temporada || !idioma) return;
      try {
        const snapshot = await db.collection(collections[tipo].name).doc(serie)
          .collection("Temporadas").doc(temporada)
          .collection("Idiomas").doc(idioma).collection("Servidores").get();
        const servidores = [];
        snapshot.forEach(doc => servidores.push(doc.id));
        servidores.sort();
        const select = document.getElementById(`${tipo}-servidor`);
        select.innerHTML = '<option value="">Seleccionar servidor...</option>';
        servidores.forEach(serv => {
          const opt = document.createElement('option');
          opt.value = serv;
          opt.textContent = serv;
          select.appendChild(opt);
        });
        select.disabled = false;
        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">Selecciona un servidor para ver episodios</td></tr>';
        actualizarContador(tipo, 0);
      } catch (error) {
        console.error(error);
      }
    }

    async function cargarEpisodios(tipo) {
      const serie = document.getElementById(`${tipo}-serie`).value;
      const temporada = document.getElementById(`${tipo}-temporada`).value;
      const idioma = document.getElementById(`${tipo}-idioma`).value;
      const servidor = document.getElementById(`${tipo}-servidor`).value;

      if (!serie || !temporada || !idioma || !servidor) return;

      try {
        const episodiosRef = db.collection(collections[tipo].name).doc(serie)
          .collection("Temporadas").doc(temporada)
          .collection("Idiomas").doc(idioma)
          .collection("Servidores").doc(servidor)
          .collection("Episodios");

        const snapshot = await episodiosRef.get();
        const episodios = [];
        snapshot.forEach(doc => {
          const data = doc.data();
          episodios.push({
            episodio: doc.id,
            contenido: data[collections[tipo].field] || 'N/A'
          });
        });

        // Ordenar numéricamente
        episodios.sort((a, b) => {
          const numA = parseInt(a.episodio.match(/\d+/)) || 0;
          const numB = parseInt(b.episodio.match(/\d+/)) || 0;
          return numA - numB;
        });

        episodiosData[tipo] = episodios;
        const tbody = document.getElementById(`${tipo}-tbody`);

        if (episodios.length === 0) {
          tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">No hay episodios en este servidor</td></tr>';
          actualizarContador(tipo, 0);
          return;
        }

        actualizarContador(tipo, episodios.length);

        let html = '';
        for (const ep of episodios) {
          const contenido = ep.contenido;
          const displayContenido = contenido.length > 200
            ? `<div class="content-wrapper">${escapeHtml(contenido)}</div>`
            : `<span class="url-text">${escapeHtml(contenido)}</span>`;

          html += `
            <tr>
              <td class="checkbox-cell"><input type="checkbox" value="${escapeHtml(ep.episodio)}" class="episodio-checkbox-${tipo}"></td>
              <td><strong>${escapeHtml(ep.episodio)}</strong></td>
              <td>${displayContenido}</td>
            </tr>
          `;
        }
        tbody.innerHTML = html;

        // Desmarcar "seleccionar todos"
        const selectAll = document.getElementById(`${tipo}-select-all`);
        if (selectAll) selectAll.checked = false;

        console.log(`✅ ${tipo}: ${episodios.length} episodios mostrados`);
      } catch (error) {
        console.error(error);
        document.getElementById(`${tipo}-tbody`).innerHTML = `<tr><td colspan="3" style="text-align:center; padding:30px; color:#dc2626;">Error: ${error.message}</td></tr>`;
        showMessage(`Error cargando episodios: ${error.message}`, 'error');
      }
    }

    // ========== FUNCIONES DE ACCIÓN ==========
    function recargarEpisodios(tipo) {
      cargarEpisodios(tipo);
      showMessage('Episodios recargados', 'info');
    }

    function seleccionarTodos(tipo) {
      const selectAll = document.getElementById(`${tipo}-select-all`);
      const checkboxes = document.querySelectorAll(`.episodio-checkbox-${tipo}`);
      checkboxes.forEach(cb => cb.checked = selectAll.checked);
    }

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

      if (!confirm(`¿Estás seguro de eliminar ${checkboxes.length} episodio(s)?\n\nEsta acción no se puede deshacer.`)) return;

      let eliminados = 0;
      const errores = [];
      for (const cb of checkboxes) {
        try {
          await db.collection(collections[tipo].name).doc(serie)
            .collection("Temporadas").doc(temporada)
            .collection("Idiomas").doc(idioma)
            .collection("Servidores").doc(servidor)
            .collection("Episodios").doc(cb.value).delete();
          eliminados++;
        } catch (error) {
          errores.push(`${cb.value}: ${error.message}`);
        }
      }

      // Verificar si el servidor quedó vacío
      const restantes = await db.collection(collections[tipo].name).doc(serie)
        .collection("Temporadas").doc(temporada)
        .collection("Idiomas").doc(idioma)
        .collection("Servidores").doc(servidor)
        .collection("Episodios").get();

      if (restantes.size === 0) {
        try {
          await db.collection(collections[tipo].name).doc(serie)
            .collection("Temporadas").doc(temporada)
            .collection("Idiomas").doc(idioma)
            .collection("Servidores").doc(servidor).delete();
          showMessage(`✅ Servidor "${servidor}" eliminado automáticamente (quedó vacío)`, 'success');
          await cargarServidores(tipo);
        } catch (error) {
          console.error(error);
        }
      }

      if (errores.length > 0) {
        showMessage(`⚠️ ${eliminados} eliminados, ${errores.length} errores: ${errores.join('; ')}`, 'error');
      } else {
        showMessage(`✅ ${eliminados} episodios eliminados correctamente`, 'success');
      }
      await cargarEpisodios(tipo);
    }

    async function eliminarServidorCompleto(tipo) {
      const serie = document.getElementById(`${tipo}-serie`).value;
      const temporada = document.getElementById(`${tipo}-temporada`).value;
      const idioma = document.getElementById(`${tipo}-idioma`).value;
      const servidor = document.getElementById(`${tipo}-servidor`).value;

      if (!serie || !temporada || !idioma || !servidor) {
        showMessage('Selecciona todos los filtros antes de eliminar un servidor completo', 'error');
        return;
      }

      const total = episodiosData[tipo]?.length || 0;
      if (total === 0) {
        showMessage('Este servidor ya está vacío', 'info');
        return;
      }

      if (!confirm(`⚠️ ADVERTENCIA: Esto eliminará TODOS los ${total} episodios del servidor "${servidor}"\n\nEsta acción es irreversible.\n\n¿Estás completamente seguro?`)) return;

      try {
        const servidorRef = db.collection(collections[tipo].name).doc(serie)
          .collection("Temporadas").doc(temporada)
          .collection("Idiomas").doc(idioma)
          .collection("Servidores").doc(servidor);

        const episodiosRef = servidorRef.collection("Episodios");
        const snapshot = await episodiosRef.get();
        const batch = db.batch();
        snapshot.forEach(doc => batch.delete(doc.ref));
        batch.delete(servidorRef);
        await batch.commit();

        showMessage(`✅ Servidor "${servidor}" eliminado correctamente con todos sus ${snapshot.size} episodios`, 'success');
        await cargarServidores(tipo);
        document.getElementById(`${tipo}-tbody`).innerHTML = '<tr><td colspan="3" style="text-align:center; padding:30px; color:#94a3b8;">Servidor eliminado</td></tr>';
        actualizarContador(tipo, 0);
      } catch (error) {
        showMessage(`Error: ${error.message}`, 'error');
      }
    }

    // ========== ELIMINACIÓN UNIVERSAL DE SERVIDOR ==========
    async function cargarServidoresGlobales() {
      const select = document.getElementById('universal-servidor');
      const status = document.getElementById('universal-status');
      select.innerHTML = '<option value="">Escaneando servidores...</option>';
      select.disabled = true;
      status.classList.add('visible');
      status.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando todos los servidores en las 4 colecciones...';

      try {
        const servidoresSet = new Set();

        for (const tipo of Object.keys(collections)) {
          const colName = collections[tipo].name;
          const seriesSnap = await db.collection(colName).get();

          const promesasSeries = seriesSnap.docs.map(async (serieDoc) => {
            const tempSnap = await serieDoc.ref.collection('Temporadas').get();
            const promesasTemp = tempSnap.docs.map(async (tempDoc) => {
              const idiSnap = await tempDoc.ref.collection('Idiomas').get();
              const promesasIdi = idiSnap.docs.map(async (idiDoc) => {
                const servSnap = await idiDoc.ref.collection('Servidores').get();
                servSnap.forEach(servDoc => servidoresSet.add(servDoc.id));
              });
              await Promise.all(promesasIdi);
            });
            await Promise.all(promesasTemp);
          });
          await Promise.all(promesasSeries);
        }

        const servidores = Array.from(servidoresSet).sort((a, b) => a.localeCompare(b));
        if (servidores.length === 0) {
          select.innerHTML = '<option value="">No se encontraron servidores</option>';
          status.innerHTML = 'No hay servidores registrados en las colecciones.';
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
        status.innerHTML = `<i class="fas fa-check-circle" style="color:#34a853;"></i> ${servidores.length} servidor(es) único(s) encontrados en las 4 colecciones.`;
      } catch (error) {
        console.error(error);
        select.innerHTML = '<option value="">Error al cargar</option>';
        status.innerHTML = `<span style="color:#dc2626;">Error escaneando servidores: ${escapeHtml(error.message)}</span>`;
      }
    }

    function abrirModalUniversal() {
      document.getElementById('modal-universal').classList.add('open');
      cargarServidoresGlobales();
    }

    function cerrarModalUniversal() {
      document.getElementById('modal-universal').classList.remove('open');
    }

    async function borrarEnLotes(refs, chunkSize = 450) {
      for (let i = 0; i < refs.length; i += chunkSize) {
        const batch = db.batch();
        refs.slice(i, i + chunkSize).forEach(ref => batch.delete(ref));
        await batch.commit();
      }
    }

    async function ejecutarEliminacionUniversal() {
      const servidorObjetivo = document.getElementById('universal-servidor').value;
      const checks = document.querySelectorAll('.univ-col-check:checked');
      const coleccionesElegidas = Array.from(checks).map(c => c.value);
      const status = document.getElementById('universal-status');
      const btn = document.getElementById('btn-ejecutar-universal');

      if (!servidorObjetivo) {
        showMessage('Selecciona un servidor para eliminar', 'error');
        return;
      }
      if (coleccionesElegidas.length === 0) {
        showMessage('Marca al menos una colección', 'error');
        return;
      }

      const nombresCols = coleccionesElegidas.join(', ').toUpperCase();
      if (!confirm(`⚠️ ELIMINACIÓN UNIVERSAL\n\nSe eliminará el servidor "${servidorObjetivo}" y TODOS sus episodios/iframes/URLs de TODAS las series en:\n${nombresCols}\n\nEsta acción es irreversible. ¿Continuar?`)) {
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Eliminando...';
      status.classList.add('visible');
      status.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Recopilando documentos a eliminar...';

      let totalEpisodios = 0;
      let totalServidores = 0;
      const resumen = [];

      try {
        for (const tipo of coleccionesElegidas) {
          const colName = collections[tipo].name;
          const refsAEliminar = [];
          let epCol = 0;
          let servCol = 0;

          const seriesSnap = await db.collection(colName).get();
          const promesasSeries = seriesSnap.docs.map(async (serieDoc) => {
            const tempSnap = await serieDoc.ref.collection('Temporadas').get();
            const promesasTemp = tempSnap.docs.map(async (tempDoc) => {
              const idiSnap = await tempDoc.ref.collection('Idiomas').get();
              const promesasIdi = idiSnap.docs.map(async (idiDoc) => {
                const servRef = idiDoc.ref.collection('Servidores').doc(servidorObjetivo);
                const servDoc = await servRef.get();
                if (!servDoc.exists) return;

                const epSnap = await servRef.collection('Episodios').get();
                epSnap.forEach(ep => refsAEliminar.push(ep.ref));
                refsAEliminar.push(servRef);

                epCol += epSnap.size;
                servCol++;
              });
              await Promise.all(promesasIdi);
            });
            await Promise.all(promesasTemp);
          });
          await Promise.all(promesasSeries);

          if (refsAEliminar.length > 0) {
            await borrarEnLotes(refsAEliminar, 450);
          }

          totalEpisodios += epCol;
          totalServidores += servCol;
          resumen.push(`<strong>${tipo.toUpperCase()}</strong>: ${servCol} servidor(es), ${epCol} episodio(s)`);
        }

        status.innerHTML = `✅ Eliminación completada para <strong>${escapeHtml(servidorObjetivo)}</strong>:<br>${resumen.join('<br>')}`;
        showMessage(`✅ Servidor "${servidorObjetivo}" eliminado universalmente (${totalServidores} instancias, ${totalEpisodios} episodios)`, 'success');

        // Refrescar el selector de servidores globales
        await cargarServidoresGlobales();
      } catch (error) {
        console.error(error);
        status.innerHTML = `<span style="color:#dc2626;">Error durante la eliminación: ${escapeHtml(error.message)}</span>`;
        showMessage(`Error en eliminación universal: ${error.message}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-trash-alt"></i> Eliminar de todas las series';
      }
    }

    // Exponer funciones del modal al scope global
    window.abrirModalUniversal = abrirModalUniversal;
    window.cerrarModalUniversal = cerrarModalUniversal;
    window.ejecutarEliminacionUniversal = ejecutarEliminacionUniversal;

    // ========== EXPONER FUNCIONES GLOBALES ==========
    window.cargarSeries = cargarSeries;
    window.cargarTemporadas = cargarTemporadas;
    window.cargarIdiomas = cargarIdiomas;
    window.cargarServidores = cargarServidores;
    window.cargarEpisodios = cargarEpisodios;
    window.recargarEpisodios = recargarEpisodios;
    window.seleccionarTodos = seleccionarTodos;
    window.eliminarSeleccionados = eliminarSeleccionados;
    window.eliminarServidorCompleto = eliminarServidorCompleto;

    // ========== INICIALIZACIÓN ==========
    cargarSeries('iframe');
    cargarSeries('enlaces');
    cargarSeries('descargas');
    cargarSeries('original');

    // ========== MANEJO DE TABS ==========
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('cloudflare')) return; // ya tiene su propio handler
        const tabId = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        document.getElementById(`panel-${tabId}`).classList.add('active');
      });
    });