(function() {
  const btnCamara = document.getElementById('btn-camara');
  const scannerContainer = document.getElementById('qr-scanner');
  const video = document.getElementById('qr-video');
  const canvas = document.getElementById('qr-canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const statusDiv = document.getElementById('qr-status');
  const codigoInput = document.getElementById('codigo_qr');
  const selectFuncion = document.getElementById('id_funcion');
  const btnConsultar = document.getElementById('btn-consultar');

  let scanning = false;
  let stream = null;
  let animationId = null;
  let lastScanTime = 0;
  const SCAN_INTERVAL = 100;

  function showStatus(message, type) {
    statusDiv.style.display = 'block';
    statusDiv.textContent = message;
    statusDiv.className = 'qr-scanner-status ' + (type || '');
  }

  function hideStatus() {
    statusDiv.style.display = 'none';
  }

  function stopCamera() {
    scanning = false;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      stream = null;
    }
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    video.srcObject = null;
    scannerContainer.classList.remove('active');
    btnCamara.innerHTML = '<span class="material-symbols-outlined">qr_code_scanner</span> Escanear código QR';
    hideStatus();
  }

  function scanFrame(timestamp) {
    if (!scanning) return;

    // Limitar frecuencia de escaneo
    if (timestamp - lastScanTime < SCAN_INTERVAL) {
      animationId = requestAnimationFrame(scanFrame);
      return;
    }
    lastScanTime = timestamp;

    // Dibujar frame del video en el canvas
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.height = video.videoHeight;
      canvas.width = video.videoWidth;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // Intentar decodificar
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        // Código QR detectado
        scanning = false;
        stopCamera();

        // Rellenar el campo con el código
        codigoInput.value = code.data;
        codigoInput.focus();

        // Mostrar mensaje de éxito
        showStatus('✓ Código detectado: ' + code.data, 'success');

        // Reproducir un sonido breve (opcional)
        try {
          const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.frequency.value = 800;
          gainNode.gain.value = 0.1;
          oscillator.start();
          oscillator.stop(audioCtx.currentTime + 0.1);
        } catch(e) {}

        // Consultar mediante el envío estándar del formulario
        btnConsultar.click();

        return;
      }
    }

    animationId = requestAnimationFrame(scanFrame);
  }

  async function startCamera() {
    if (scanning) {
      stopCamera();
      return;
    }

    // Limpiar resultados anteriores antes de iniciar escaneo
    document.getElementById('qr-resumen-error').classList.remove('active');
    document.getElementById('qr-resumen').classList.remove('active');

    // Limpiar mensajes de validación del servidor ("Acceso Permitido"/"Denegado")
    document.querySelectorAll('.notice').forEach(function(n) { n.remove(); });

    try {
      showStatus('Solicitando permiso de cámara...');

      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Preferir cámara trasera
      });

      video.srcObject = stream;
      await video.play();

      scanning = true;
      scannerContainer.classList.add('active');
      btnCamara.innerHTML = '<span class="scan-indicator"></span> Detener cámara';
      showStatus('Escaneando... Apuntá la cámara al código QR');

      animationId = requestAnimationFrame(scanFrame);

    } catch (err) {
      console.error('Error al acceder a la cámara:', err);
      stopCamera();

      let message = 'No se pudo acceder a la cámara.';
      if (err.name === 'NotAllowedError') {
        message = 'Permiso de cámara denegado. Habilitalo en la configuración del navegador.';
      } else if (err.name === 'NotFoundError') {
        message = 'No se encontró una cámara en el dispositivo.';
      }
      showStatus(message, 'error');
    }
  }

  // Event listener para el botón
  btnCamara.addEventListener('click', startCamera);

  // Ocultar el resumen anterior al editar el código; la consulta requiere enviar el formulario.
  codigoInput.addEventListener('input', function() {
    document.getElementById('qr-resumen-error').classList.remove('active');
    document.getElementById('qr-resumen').classList.remove('active');
  });

  // Rellenar manualmente
  const btnManual = document.getElementById('btn-manual');
  const accordionContent = document.getElementById('accordion-content');
  btnManual.addEventListener('click', function() {
    const isActive = accordionContent.classList.contains('active');
    if (isActive) {
      accordionContent.classList.remove('active');
      btnManual.classList.remove('active');
    } else {
      accordionContent.classList.add('active');
      btnManual.classList.add('active');
    }
  });

  // Mostrar/ocultar botón "Validar acceso" según campos completados
  const btnValidar = document.getElementById('btn-validar');

  function checkFormCompleteness() {
    const hasCodigo = codigoInput.value.trim().length > 0;
    const hasFuncion = selectFuncion.value !== '';
    if (hasCodigo && hasFuncion) {
      btnValidar.style.display = 'inline-block';
    } else {
      btnValidar.style.display = 'none';
    }
  }

  codigoInput.addEventListener('input', checkFormCompleteness);

  selectFuncion.addEventListener('change', checkFormCompleteness);
  checkFormCompleteness();
})();
