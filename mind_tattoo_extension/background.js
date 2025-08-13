// Este script se ejecuta en segundo plano.

/**
 * Esta es la función que se inyectará en la página web.
 * Muestra un pop-up que, al ser clickeado, revela el tatuaje.
 * @param {string} tattoo - El contenido a mostrar.
 */
function showNotification(tattoo) {
  if (document.getElementById('mind-tattoo-notification')) return;

  const container = document.createElement('div');
  container.id = 'mind-tattoo-notification';
  Object.assign(container.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '20px',
    backgroundColor: 'rgba(255, 0, 0, 0.9)',
    color: 'white',
    zIndex: '999999',
    borderRadius: '10px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
    fontFamily: 'sans-serif',
    fontSize: '18px',
    maxWidth: '350px',
    cursor: 'pointer'
  });

  // Estado inicial: el aviso
  container.textContent = "tienes un tatoo esperandote. click aqui";

  // Función que se ejecuta al hacer clic
  const revealTattoo = () => {
    // Limpiar el contenido del aviso
    container.innerHTML = '';
    container.style.cursor = 'default';

    // Mostrar el tatuaje (texto o imagen)
    if (tattoo.startsWith('IMG:')) {
      const imageUrl = tattoo.substring(4);
      const imgElement = document.createElement('img');
      Object.assign(imgElement.style, {
        maxWidth: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: '5px'
      });
      imgElement.src = imageUrl;
      container.appendChild(imgElement);
    } else {
      container.textContent = tattoo;
    }

    // Quitar el listener para que no se pueda volver a clickear
    container.removeEventListener('click', revealTattoo);
  };

  // Añadir el listener para el clic
  container.addEventListener('click', revealTattoo);

  document.body.appendChild(container);

  // Desaparecer después de 1 minuto (independientemente de si se hizo clic o no)
  setTimeout(() => {
    container.style.transition = 'opacity 0.5s ease-out';
    container.style.opacity = '0';
    setTimeout(() => { container.remove(); }, 500);
  }, 60000);
}

/**
 * Obtiene los tatuajes, elige uno al azar y lo inyecta en la pestaña activa.
 */
function triggerNotification() {
  chrome.storage.local.get('tattoos', (data) => {
    const tattoos = data.tattoos || [];
    if (tattoos.length === 0) {
      console.log("No hay tatuajes para mostrar.");
      // Opcional: inyectar un mensaje pidiendo añadir tatuajes.
      return;
    }

    const randomIndex = Math.floor(Math.random() * tattoos.length);
    const randomTattoo = tattoos[randomIndex];

    chrome.tabs.query({ active: true, lastFocusedWindow: true, windowType: 'normal' }, (tabs) => {
      if (tabs.length > 0) {
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: showNotification,
          args: [randomTattoo]
        }).catch(err => console.error("Error al inyectar script:", err));
      }
    });
  });
}

// --- Listeners ---

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ tattoos: [] });
  chrome.alarms.create('mindTattooAlarm', {
    delayInMinutes: 1,
    periodInMinutes: 1 // 1 minuto para pruebas
  });
});

chrome.alarms.onAlarm.addListener(() => {
  console.log("Alarma sonó.");
  triggerNotification();
});

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === "injectNotification") {
    console.log("Mensaje de testeo recibido.");
    triggerNotification();
  }
});
