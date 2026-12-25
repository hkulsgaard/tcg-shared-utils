// ==UserScript==
// @name         Pokémon Singles - Copy & PriceCharting
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Agrega botones para copiar el nombre y buscar cartas en PriceCharting
// @match        https://arcadiatcg.ar/*
// @grant        GM_setClipboard
// ==/UserScript==

(function () {
    'use strict';

    const STYLE = `
       .lgsc-custom-actions {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            margin-left: 7px;
            vertical-align: middle;
        }

        .lgsc-custom-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            padding: 0;
            border: none;
            border-radius: 4px;
            background: transparent;
            color: #888;
            cursor: pointer;
            transition: background 0.15s, color 0.15s;
        }

        .lgsc-custom-btn:hover {
            background: rgba(128, 128, 128, 0.18);
            color: #fff;
        }

        .lgsc-custom-btn svg {
            width: 15px;
            height: 15px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.8;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .lgsc-catalog-title-link {
            display: inline !important;
        }

        .lgsc-title-wrapper {
            display: inline-flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 7px;
            max-width: 100%;
        }

        .lgsc-title-wrapper .lgsc-catalog-title-link {
            display: inline !important;
            width: auto !important;
        }

        .lgsc-custom-actions {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            margin: 0;
            white-space: nowrap;
        }
    `;

    const ICON_COPY = `
        <svg viewBox="0 0 24 24">
            <rect x="8" y="8" width="12" height="12" rx="2"/>
            <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>
        </svg>
    `;

    const ICON_SEARCH = `
        <svg viewBox="0 0 24 24">
            <circle cx="10.5" cy="10.5" r="6.5"/>
            <path d="m15.5 15.5 5 5"/>
            <path d="M8 10.5h5M10.5 8v5"/>
        </svg>
    `;

    function addStyles() {
        if (document.getElementById('lgsc-custom-style')) return;

        const style = document.createElement('style');
        style.id = 'lgsc-custom-style';
        style.textContent = STYLE;
        document.head.appendChild(style);
    }

    function processCards() {
        document.querySelectorAll('.lgsc-catalog-product').forEach(card => {
            const title = card.querySelector('.lgsc-catalog-title-link');
            const set = card.querySelector('.lgsc-catalog-set-name');

            if (!title || card.querySelector('.lgsc-custom-actions')) return;

            const actions = document.createElement('span');
            actions.className = 'lgsc-custom-actions';

            // Botón copiar nombre
            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'lgsc-custom-btn';
            copyBtn.title = 'Copiar nombre de la carta';
            copyBtn.innerHTML = ICON_COPY;

            copyBtn.addEventListener('click', async (event) => {
                event.preventDefault();
                event.stopPropagation();

                const name = title.textContent.trim();

                try {
                    await GM_setClipboard(name);
                    copyBtn.title = '¡Copiado!';
                } catch (error) {
                    console.error('Error al copiar:', error);
                }

                setTimeout(() => {
                    copyBtn.title = 'Copiar nombre de la carta';
                }, 1200);
            });

            // Botón PriceCharting
            const searchBtn = document.createElement('button');
            searchBtn.type = 'button';
            searchBtn.className = 'lgsc-custom-btn';
            searchBtn.title = 'Buscar en PriceCharting';
            searchBtn.innerHTML = ICON_SEARCH;

            searchBtn.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();

                const name = title.textContent.trim();
                const setName = set ? set.textContent.trim() : '';

                const query = `${name}`;
                const url = `https://www.pricecharting.com/search-products?q=${encodeURIComponent(query)}&type=prices`;

                window.open(url, '_blank', 'noopener,noreferrer');
            });

            const titleWrapper = document.createElement('span');
            titleWrapper.className = 'lgsc-title-wrapper';

            title.parentNode.insertBefore(titleWrapper, title);
            titleWrapper.append(title, actions);

            actions.append(copyBtn, searchBtn);
        });
    }

    addStyles();
    processCards();

    // Detectar cartas agregadas dinámicamente
    const observer = new MutationObserver(() => {
        processCards();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

})();