// Content script para manejar el clic derecho y Ctrl+Click en las páginas web
// Developer: Unnamed10110
// Contact: trojan.v6@gmail.com | sergiobritos10110@gmail.com
(function() {
    'use strict';
    
    let isRightClickEnabled = false;
    let originalListeners = new Map();
    let currentDomain = '';
    let ctrlClickListeners = new Set();
    
    // Sitios que requieren manejo especial (SPAs complejas)
    const problematicSites = [
        'tiktok.com',
        'instagram.com',
        'facebook.com',
        'twitter.com',
        'x.com',
        'youtube.com',
        'twitch.tv',
        'discord.com'
    ];
    
    // Función para obtener el dominio actual
    function getCurrentDomain() {
        try {
            return new URL(window.location.href).hostname;
        } catch (e) {
            return window.location.hostname;
        }
    }
    
    // Función para verificar si el sitio requiere manejo especial
    function isProblematicSite(domain) {
        return problematicSites.some(site => domain.includes(site));
    }
    
    // Función para prevenir el comportamiento por defecto del clic derecho
    function preventContextMenu(e) {
        if (isRightClickEnabled) {
            // Solo prevenir si realmente están tratando de bloquear el clic derecho
            if (e.defaultPrevented) {
                e.stopPropagation();
                e.stopImmediatePropagation();
                // Restaurar el comportamiento normal
                const newEvent = new MouseEvent('contextmenu', {
                    bubbles: true,
                    cancelable: true,
                    button: 2,
                    buttons: 2
                });
                e.target.dispatchEvent(newEvent);
            }
            return true;
        }
    }
    
    // Función para prevenir la selección de texto
    function preventSelection(e) {
        if (isRightClickEnabled) {
            // Solo intervenir si la selección fue bloqueada
            if (e.defaultPrevented) {
                e.stopPropagation();
                e.stopImmediatePropagation();
                return true;
            }
        }
    }
    
    // Función para prevenir el arrastre
    function preventDragStart(e) {
        if (isRightClickEnabled) {
            // Solo intervenir si el arrastre fue bloqueado
            if (e.defaultPrevented) {
                e.stopPropagation();
                e.stopImmediatePropagation();
                return true;
            }
        }
    }
    
    // Función para manejar Ctrl+Click y abrir en nueva pestaña
    function handleCtrlClick(e) {
        if (!isRightClickEnabled) return;
        
        // Solo procesar si se presionó Ctrl (o Cmd en Mac)
        if (!(e.ctrlKey || e.metaKey)) return;
        
        // Buscar el enlace más cercano
        let target = e.target;
        let link = null;
        
        // Buscar hacia arriba en el DOM hasta encontrar un enlace
        while (target && target !== document) {
            if (target.tagName === 'A' && target.href) {
                link = target;
                break;
            }
            target = target.parentElement;
        }
        
        // Si encontramos un enlace, abrir en nueva pestaña
        if (link) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            // Abrir en nueva pestaña
            window.open(link.href, '_blank', 'noopener,noreferrer');
            return false;
        }
        
        // Si no es un enlace, buscar elementos con onclick o data-href
        target = e.target;
        while (target && target !== document) {
            // Verificar si tiene onclick
            if (target.onclick || target.getAttribute('onclick')) {
                // Si tiene Ctrl+Click, intentar abrir en nueva pestaña
                const href = target.getAttribute('data-href') || 
                           target.getAttribute('href') ||
                           target.dataset.url ||
                           target.dataset.link;
                
                if (href) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                    window.open(href, '_blank', 'noopener,noreferrer');
                    return false;
                }
            }
            target = target.parentElement;
        }
    }
    
    // Función para habilitar el clic derecho
    function enableRightClick() {
        if (isRightClickEnabled) return;
        
        isRightClickEnabled = true;
        const domain = getCurrentDomain();
        const isProblematic = isProblematicSite(domain);
        
        // Remover CSS que puede deshabilitar la selección
        const style = document.createElement('style');
        style.id = 'selective-right-click-override';
        
        if (isProblematic) {
            // CSS menos agresivo para sitios problemáticos
            style.textContent = `
                body, p, div, span, h1, h2, h3, h4, h5, h6, article, section {
                    -webkit-user-select: text !important;
                    -moz-user-select: text !important;
                    -ms-user-select: text !important;
                    user-select: text !important;
                }
            `;
        } else {
            // CSS completo para sitios normales
            style.textContent = `
                * {
                    -webkit-user-select: text !important;
                    -moz-user-select: text !important;
                    -ms-user-select: text !important;
                    user-select: text !important;
                    -webkit-touch-callout: default !important;
                }
            `;
        }
        document.head.appendChild(style);
        
        // Agregar event listeners para prevenir la prevención del clic derecho
        document.addEventListener('contextmenu', preventContextMenu, true);
        document.addEventListener('selectstart', preventSelection, true);
        document.addEventListener('dragstart', preventDragStart, true);
        
        // Agregar listener para Ctrl+Click
        document.addEventListener('click', handleCtrlClick, true);
        
        // Remover atributos que deshabilitan el clic derecho de manera más selectiva
        if (!isProblematic) {
            // Solo manipular atributos en sitios no problemáticos
            const elementsWithOnContextMenu = document.querySelectorAll('[oncontextmenu]');
            elementsWithOnContextMenu.forEach(el => {
                const originalHandler = el.getAttribute('oncontextmenu');
                // Solo remover si es claramente para deshabilitar clic derecho
                if (originalHandler && (
                    originalHandler.includes('return false') || 
                    originalHandler.includes('preventDefault') ||
                    originalHandler.includes('contextmenu')
                )) {
                    el.removeAttribute('oncontextmenu');
                }
            });
        }
        
        console.log(`Selective Right Click: Right-click and Ctrl+Click enabled ${isProblematic ? '(safe mode for SPA)' : '(full mode)'}`);
    }
    
    // Función para deshabilitar el clic derecho (restaurar estado original)
    function disableRightClick() {
        if (!isRightClickEnabled) return;
        
        isRightClickEnabled = false;
        
        // Remover el estilo override
        const overrideStyle = document.getElementById('selective-right-click-override');
        if (overrideStyle) {
            overrideStyle.remove();
        }
        
        // Remover event listeners
        document.removeEventListener('contextmenu', preventContextMenu, true);
        document.removeEventListener('selectstart', preventSelection, true);
        document.removeEventListener('dragstart', preventDragStart, true);
        document.removeEventListener('click', handleCtrlClick, true);
        
        console.log('Selective Right Click: Right-click and Ctrl+Click disabled');
        
        // Recargar la página para restaurar completamente el estado original
        setTimeout(() => {
            window.location.reload();
        }, 100);
    }
    
    // Función para verificar el estado guardado
    async function checkSavedState() {
        currentDomain = getCurrentDomain();
        
        try {
            const result = await chrome.storage.sync.get([currentDomain]);
            if (result[currentDomain] === true) {
                // Pequeño delay para sitios problemáticos
                const delay = isProblematicSite(currentDomain) ? 1000 : 100;
                setTimeout(() => {
                    enableRightClick();
                }, delay);
            }
        } catch (error) {
            console.error('Error al verificar estado guardado:', error);
        }
    }
    
    // Escuchar mensajes del popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'toggle') {
            if (isRightClickEnabled) {
                disableRightClick();
            } else {
                enableRightClick();
            }
            sendResponse({ enabled: isRightClickEnabled });
        } else if (request.action === 'getStatus') {
            sendResponse({ 
                enabled: isRightClickEnabled,
                domain: currentDomain
            });
        }
    });
    
    // Inicializar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkSavedState);
    } else {
        checkSavedState();
    }
    
    // También verificar cuando la página cambie (para SPAs)
    let lastUrl = location.href;
    new MutationObserver(() => {
        const url = location.href;
        if (url !== lastUrl) {
            lastUrl = url;
            setTimeout(checkSavedState, 100);
        }
    }).observe(document, { subtree: true, childList: true });
    
})();
