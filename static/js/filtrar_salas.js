    const selectorSucursal = document.getElementById('funcion-sucursal');
    const selectorSala = document.getElementById('funcion-sala');

    if (selectorSucursal && selectorSala) {
        function filtrarSalas() {
            const sucursalId = selectorSucursal.value;
            selectorSala.value = '';

            for (const opcion of selectorSala.options) {
                const perteneceAOtraSucursal = Boolean(opcion.value) && opcion.dataset.sucursal !== sucursalId;
                opcion.hidden = perteneceAOtraSucursal;
                opcion.disabled = perteneceAOtraSucursal;
            }
        }

        selectorSucursal.addEventListener('change', filtrarSalas);
        filtrarSalas();
    }
