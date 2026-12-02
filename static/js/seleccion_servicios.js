const camposServicios = document.querySelectorAll('.service-qty');
    const totalServicios = document.getElementById('total-servicios');
    const precioTotalServicios = document.getElementById('precio-total-servicios');

    const formatoPesos = new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 2
    });

    function actualizarTotalServicios() {
        let totalUnidades = 0;
        let precioTotal = 0;

        camposServicios.forEach(campo => {
            const cantidad = Math.max(0, Math.min(10, parseInt(campo.value) || 0));
            const precio = parseFloat(campo.dataset.precio) || 0;

            const subtotal = cantidad * precio;

            totalUnidades += cantidad;
            precioTotal += subtotal;

            const tarjeta = campo.closest('.service-card');
            const subtotalElemento = tarjeta.querySelector('[data-subtotal]');

            subtotalElemento.textContent = formatoPesos.format(subtotal);
        });

        totalServicios.textContent = totalUnidades;
        precioTotalServicios.textContent = formatoPesos.format(precioTotal);
    }

    camposServicios.forEach(campo => {
        campo.addEventListener('input', actualizarTotalServicios);
        campo.addEventListener('change', actualizarTotalServicios);
    });

    actualizarTotalServicios();