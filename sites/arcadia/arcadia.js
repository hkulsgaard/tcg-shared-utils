// ==UserScript==
// @name         Arcadia TCG - Botones de cartas
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  Botones compartidos para copiar y buscar cartas
// @match        https://arcadiatcg.ar/*
// @run-at       document-idle
// @grant        GM_setClipboard
// @require      https://raw.githubusercontent.com/hkulsgaard/tcg-shared-utils/refs/heads/master/common/card-utils.js?v=1
// @require      https://raw.githubusercontent.com/hkulsgaard/tcg-shared-utils/refs/heads/master/common/card-buttons.js?v=1
// ==/UserScript==

(function () {
    'use strict';

    const STYLE = `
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

        .lgsc-title-wrapper .tcg-card-actions--compact {
            display: inline-flex !important;
            align-items: center;
            vertical-align: middle;
        }
    `;

    function addStyles() {
        if (document.getElementById('lgsc-custom-style')) return;

        const style = document.createElement('style');
        style.id = 'lgsc-custom-style';
        style.textContent = STYLE;

        document.head.appendChild(style);
    }

    function processCards(root = document) {
        if (!root || !root.querySelectorAll) return;

        const selector = '.lgsc-catalog-product';

        const cards = [];

        if (root.nodeType === 1 && root.matches(selector)) {
            cards.push(root);
        }

        root.querySelectorAll(selector).forEach(card => {
            cards.push(card);
        });

        cards.forEach(card => {
            const title = card.querySelector('.lgsc-catalog-title-link');

            if (
                !title ||
                card.querySelector('.tcg-card-actions')
            ) return;

            // Crear botones compartidos
            const actions = TCGCardButtons.create({
                getName: () => title.textContent.trim(),
                buttons: ['copy', 'pricecharting', 'pkmngg'],
                variant: 'compact'
            });

            // Mantener la posición original
            const titleWrapper = document.createElement('span');
            titleWrapper.className = 'lgsc-title-wrapper';

            title.parentNode.insertBefore(titleWrapper, title);

            titleWrapper.append(title, actions);
        });
    }

    addStyles();
    processCards();

    // Detectar cartas agregadas dinámicamente
    const observer = new MutationObserver(records => {
        records.forEach(record => {
            record.addedNodes.forEach(node => {
                if (node.nodeType === 1) {
                    processCards(node);
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

})();