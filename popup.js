// JavaScript para el popup de la extensión
// Developer: Unnamed10110
// Contact: trojan.v6@gmail.com | sergiobritos10110@gmail.com
document.addEventListener('DOMContentLoaded', async function() {
    const currentUrlElement = document.getElementById('currentUrl');
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    const toggleBtn = document.getElementById('toggleBtn');
    const toggleText = document.getElementById('toggleText');
    const sitesList = document.getElementById('sitesList');
    const noSites = document.getElementById('noSites');
    const featuresInfo = document.getElementById('featuresInfo');
    
    let currentDomain = '';
    let isEnabled = false;
    
    // Función para obtener el dominio de una URL
    function getDomainFromUrl(url) {
        try {
            return new URL(url).hostname;
        } catch (e) {
            return null;
        }
    }
    
    // Función para actualizar la interfaz
    function updateUI(enabled, domain) {
        isEnabled = enabled;
        currentDomain = domain;
        
        // Update displayed URL
        currentUrlElement.textContent = domain || 'Invalid page';
        
        // Update status indicator
        if (enabled) {
            statusIndicator.classList.add('active');
            statusText.textContent = 'Enabled';
            toggleBtn.classList.add('active');
            toggleText.textContent = 'Disable';
            featuresInfo.style.display = 'block';
        } else {
            statusIndicator.classList.remove('active');
            statusText.textContent = 'Disabled';
            toggleBtn.classList.remove('active');
            toggleText.textContent = 'Enable';
            featuresInfo.style.display = 'none';
        }
    }
    
    // Función para cargar la lista de sitios guardados
    async function loadSavedSites() {
        try {
            const allData = await chrome.storage.sync.get(null);
            const enabledSites = Object.keys(allData).filter(key => allData[key] === true);
            
            if (enabledSites.length === 0) {
                sitesList.innerHTML = '<p class="no-sites">No saved sites</p>';
                return;
            }
            
            const sitesHTML = enabledSites.map(site => `
                <div class="site-item" data-domain="${site}">
                    <span class="site-name">${site}</span>
                    <button class="remove-btn" data-domain="${site}">Remove</button>
                </div>
            `).join('');
            
            sitesList.innerHTML = sitesHTML;
            
            // Agregar event listeners para los botones de eliminar
            const removeButtons = sitesList.querySelectorAll('.remove-btn');
            removeButtons.forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const domain = btn.getAttribute('data-domain');
                    await removeSite(domain);
                });
            });
            
        } catch (error) {
            console.error('Error loading saved sites:', error);
            sitesList.innerHTML = '<p class="no-sites">Error loading sites</p>';
        }
    }
    
    // Función para eliminar un sitio guardado
    async function removeSite(domain) {
        try {
            await chrome.storage.sync.remove([domain]);
            await loadSavedSites();
            
            // Si es el sitio actual, actualizar la UI
            if (domain === currentDomain) {
                updateUI(false, currentDomain);
                
                // Enviar mensaje al content script para deshabilitar
                const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
                if (tab) {
                    try {
                        await chrome.tabs.sendMessage(tab.id, { action: 'toggle' });
                    } catch (error) {
                        console.error('Error sending message to content script:', error);
                    }
                }
            }
        } catch (error) {
            console.error('Error removing site:', error);
        }
    }
    
    // Función para alternar el estado
    async function toggleRightClick() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.url) {
                console.error('No active tab found');
                return;
            }
            
            const domain = getDomainFromUrl(tab.url);
            if (!domain) {
                console.error('Invalid domain');
                return;
            }
            
            // Enviar mensaje al content script
            const response = await chrome.tabs.sendMessage(tab.id, { action: 'toggle' });
            
            if (response) {
                const newEnabled = response.enabled;
                
                // Guardar el estado
                if (newEnabled) {
                    await chrome.storage.sync.set({ [domain]: true });
                } else {
                    await chrome.storage.sync.remove([domain]);
                }
                
                // Actualizar UI
                updateUI(newEnabled, domain);
                await loadSavedSites();
                
                // Notificar al background script para actualizar el icono
                chrome.runtime.sendMessage({
                    action: 'updateIcon',
                    enabled: newEnabled
                });
            }
        } catch (error) {
            console.error('Error toggling right click:', error);
            
            // If there's an error, the page probably doesn't allow scripts
            // Show error message or reload page
            if (error.message.includes('Could not establish connection')) {
                alert('This page does not allow script execution. Try reloading the page.');
            }
        }
    }
    
    // Función para inicializar el popup
    async function initialize() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.url) {
                updateUI(false, 'Invalid page');
                return;
            }
            
            const domain = getDomainFromUrl(tab.url);
            if (!domain) {
                updateUI(false, 'Invalid page');
                return;
            }
            
            // Verificar si el dominio está en la lista de guardados
            const result = await chrome.storage.sync.get([domain]);
            const saved = result[domain] === true;
            
            // Intentar obtener el estado actual del content script
            try {
                const response = await chrome.tabs.sendMessage(tab.id, { action: 'getStatus' });
                if (response) {
                    updateUI(response.enabled, domain);
                } else {
                    updateUI(saved, domain);
                }
            } catch (error) {
                // Si no se puede comunicar con el content script, usar el estado guardado
                updateUI(saved, domain);
            }
            
            await loadSavedSites();
        } catch (error) {
            console.error('Error initializing popup:', error);
            updateUI(false, 'Error');
        }
    }
    
    // Event listener para el botón de toggle
    toggleBtn.addEventListener('click', toggleRightClick);
    
    // Inicializar
    await initialize();
});
