    const camposServicios = document.querySelectorAll('.service-qty');
    const totalServicios = document.getElementById('total-servicios');

    function actualizarTotalServicios() {
        let total = 0;

        camposServicios.forEach(campo => {
            total += parseInt(campo.value) || 0;
        });

        totalServicios.textContent = total;
    }

    camposServicios.forEach(campo => {
        campo.addEventListener('input', actualizarTotalServicios);
    });

    actualizarTotalServicios();
