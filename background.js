// Background script para manejar el estado global de la extensión
// Developer: Unnamed10110
// Contact: trojan.v6@gmail.com | sergiobritos10110@gmail.com
chrome.runtime.onInstalled.addListener(() => {
    console.log('Selective Right Click extension installed');
});

// Función para obtener el dominio de una URL
function getDomainFromUrl(url) {
    try {
        return new URL(url).hostname;
    } catch (e) {
        return null;
    }
}

// Función para actualizar el icono de la extensión
async function updateIcon(tabId, enabled) {
    const iconPath = enabled ? {
        "16": "icons/icon16-active.png",
        "32": "icons/icon32-active.png",
        "48": "icons/icon48-active.png",
        "128": "icons/icon128-active.png"
    } : {
        "16": "icons/icon16.png",
        "32": "icons/icon32.png",
        "48": "icons/icon48.png",
        "128": "icons/icon128.png"
    };
    
    try {
        await chrome.action.setIcon({ tabId, path: iconPath });
    } catch (error) {
        // Si no hay iconos activos, usar los normales
        await chrome.action.setIcon({ 
            tabId, 
            path: {
                "16": "icons/icon16.png",
                "32": "icons/icon32.png",
                "48": "icons/icon48.png",
                "128": "icons/icon128.png"
            }
        });
    }
}

// Escuchar cuando se actualiza una pestaña
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        const domain = getDomainFromUrl(tab.url);
        if (domain) {
            try {
                const result = await chrome.storage.sync.get([domain]);
                const isEnabled = result[domain] === true;
                await updateIcon(tabId, isEnabled);
            } catch (error) {
                console.error('Error checking domain state:', error);
            }
        }
    }
});

// Escuchar cuando se activa una pestaña
chrome.tabs.onActivated.addListener(async (activeInfo) => {
    try {
        const tab = await chrome.tabs.get(activeInfo.tabId);
        if (tab.url) {
            const domain = getDomainFromUrl(tab.url);
            if (domain) {
                const result = await chrome.storage.sync.get([domain]);
                const isEnabled = result[domain] === true;
                await updateIcon(activeInfo.tabId, isEnabled);
            }
        }
    } catch (error) {
        console.error('Error updating icon on tab activation:', error);
    }
});

// Función para limpiar dominios antiguos (mantener solo los últimos 100)
async function cleanupOldDomains() {
    try {
        const allData = await chrome.storage.sync.get(null);
        const domains = Object.keys(allData).filter(key => allData[key] === true);
        
        if (domains.length > 100) {
            // Remover los más antiguos (esto es una simplificación, idealmente guardaríamos timestamps)
            const toRemove = domains.slice(0, domains.length - 100);
            await chrome.storage.sync.remove(toRemove);
            console.log(`Cleaned up ${toRemove.length} old domains`);
        }
    } catch (error) {
        console.error('Error cleaning up old domains:', error);
    }
}

// Limpiar dominios antiguos cada día
chrome.alarms.create('cleanupDomains', { delayInMinutes: 1440 }); // 24 horas

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'cleanupDomains') {
        cleanupOldDomains();
    }
});

// Manejar mensajes del content script y popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateIcon' && sender.tab) {
        updateIcon(sender.tab.id, request.enabled);
    }
});
