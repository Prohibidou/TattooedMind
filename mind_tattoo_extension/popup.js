document.addEventListener('DOMContentLoaded', () => {
  const contentDiv = document.getElementById('content');
  const addButton = document.getElementById('add-button');
  const testNotificationButton = document.getElementById('test-notification-button');
  const newTattooInput = document.getElementById('new-tattoo-input');

  // 1. Quitar la insignia del icono. (This was for the old badge system, can be removed later)
  chrome.action.setBadgeText({ text: '' });

  // 2. Cargar y mostrar un tatuaje al azar desde el almacenamiento.
  chrome.storage.local.get('tattoos', (data) => {
    const tattoos = data.tattoos || [];
    if (tattoos.length > 0) {
      const randomIndex = Math.floor(Math.random() * tattoos.length);
      const selectedTattoo = tattoos[randomIndex];
      displayTattoo(selectedTattoo);
    } else {
      contentDiv.innerHTML = '<p>Añade tu primer tatuaje mental abajo.</p>';
    }
  });

  // 3. Manejar el evento de añadir un nuevo tatuaje.
  addButton.addEventListener('click', () => {
    let newTattoo = newTattooInput.value.trim();
    if (newTattoo) {
      // Revisa si es un enlace de página de Imgur y lo convierte.
      const imgurRegex = /^https:\/\/imgur\.com\/([a-zA-Z0-9]{7})$/;
      const match = newTattoo.match(imgurRegex);

      if (match && match[1]) {
        const imageId = match[1];
        // Convierte a enlace directo y añade el prefijo IMG:
        newTattoo = `IMG:https://i.imgur.com/${imageId}.jpg`;
      } 
      // Si no, revisa si es un enlace de Postimages y le añade el prefijo.
      else if (newTattoo.includes('postimg.cc') && !newTattoo.startsWith('IMG:')) {
        newTattoo = `IMG:${newTattoo}`;
      }

      chrome.storage.local.get('tattoos', (data) => {
        const tattoos = data.tattoos || [];
        tattoos.push(newTattoo);
        chrome.storage.local.set({ tattoos: tattoos }, () => {
          newTattooInput.value = '';
          displayTattoo(newTattoo);
        });
      });
    }
  });

  // 4. Manejar el evento del botón de prueba de notificación.
  testNotificationButton.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: "injectNotification" });
  });

  function displayTattoo(tattoo) {
    contentDiv.innerHTML = ''; // Limpiar contenido anterior
    if (tattoo.startsWith('IMG:')) {
      const imageUrl = tattoo.substring(4);
      const imgElement = document.createElement('img');
      imgElement.src = imageUrl;
      contentDiv.appendChild(imgElement);
    } else {
      const textElement = document.createElement('p');
      textElement.textContent = tattoo;
      contentDiv.appendChild(textElement);
    }
  }
});
