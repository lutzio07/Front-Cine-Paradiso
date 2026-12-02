(function() {
    const formButacas = document.getElementById('form-butacas');
    if (!formButacas) {
        return;
    }

    const PRECIO_UNITARIO = parseFloat(formButacas.dataset.precio) || 0;
    const MAX_BUTACAS = parseInt(formButacas.dataset.max, 10) || 6;
    const TOTAL_INICIAL_DISPONIBLES = parseInt(formButacas.dataset.disponibles, 10) || 0;

    const checkboxes = document.querySelectorAll('.seat-checkbox:not(:disabled)');
    const badgesContainer = document.getElementById('selected-badges-list');
    const labelDesglose = document.getElementById('label-desglose');
    const valSubtotal = document.getElementById('val-subtotal');
    const valTotal = document.getElementById('val-total');
    const btnSubmit = document.getElementById('btn-submit-butacas');
    const statDisponibles = document.getElementById('stat-disponibles');

    function formatearPesos(monto) {
        return '$' + Number(monto).toLocaleString('es-AR', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        });
    }

    function actualizarInterfaz() {
        const seleccionados = Array.from(checkboxes).filter(cb => cb.checked);
        const cantidad = seleccionados.length;

        // 1. Actualizar badges en la barra lateral
        badgesContainer.innerHTML = '';
        if (cantidad === 0) {
            badgesContainer.innerHTML = '<span class="muted text-small italic" id="empty-seats-notice">Ninguna butaca seleccionada</span>';
            labelDesglose.textContent = `0x Entrada General (${formatearPesos(PRECIO_UNITARIO)} c/u)`;
            valSubtotal.textContent = '$0';
            valTotal.textContent = '$0';
            btnSubmit.disabled = true;
        } else {
            btnSubmit.disabled = false;
            seleccionados.forEach(cb => {
                const fila = cb.dataset.fila;
                const numero = cb.dataset.numero;
                const chip = document.createElement('div');
                chip.className = 'selected-seat-chip';
                chip.innerHTML = `<span class="material-symbols-outlined">event_seat</span><span>Fila ${fila} - Butaca ${numero}</span>`;
                badgesContainer.appendChild(chip);
            });

            const subtotal = cantidad * PRECIO_UNITARIO;
            labelDesglose.textContent = `${cantidad}x Entrada General (${formatearPesos(PRECIO_UNITARIO)} c/u)`;
            valSubtotal.textContent = formatearPesos(subtotal);
            valTotal.textContent = formatearPesos(subtotal);
        }

        // 2. Actualizar estado visual de cada celda
        checkboxes.forEach(cb => {
            const cell = cb.closest('.seat-cell');
            if (cell) {
                if (cb.checked) {
                    cell.classList.add('selected');
                } else {
                    cell.classList.remove('selected');
                }
            }
        });

        // 3. Actualizar aforo restante visible
        if (statDisponibles) {
            statDisponibles.textContent = Math.max(0, TOTAL_INICIAL_DISPONIBLES - cantidad);
        }
    }

    // Escuchar clics/cambios en cada butaca
    checkboxes.forEach(cb => {
        cb.addEventListener('change', () => {
            const seleccionados = Array.from(checkboxes).filter(c => c.checked);
            if (seleccionados.length > MAX_BUTACAS) {
                cb.checked = false;
                alert(`Podés seleccionar un máximo de ${MAX_BUTACAS} butacas por compra.`);
                return;
            }
            actualizarInterfaz();
        });
    });

    // Sincronizar estado inicial (por si viene selección previa de sesión)
    actualizarInterfaz();
})();
