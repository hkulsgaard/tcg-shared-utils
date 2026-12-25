// ==UserScript==
// @name         TCG Fans - Personalización de colección v2
// @namespace    local.tcgfans
// @version      2.1
// @description  Tres columnas, imágenes grandes y precios en USD
// @match        https://tcg.fans/pokemon/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @connect      dolarapi.com
// @require      https://raw.githubusercontent.com/hkulsgaard/tcg-shared-utils/refs/heads/master/common/currency.js?v=1
// @require      https://raw.githubusercontent.com/hkulsgaard/tcg-shared-utils/refs/heads/master/common/card-utils.js?v=1
// @require      https://raw.githubusercontent.com/hkulsgaard/tcg-shared-utils/refs/heads/master/common/card-buttons.js?v=1
// ==/UserScript==

(() => {
    "use strict";

    const tableSelector = "#singles-product-table";

    if (window.__tcgCombined) return;

    const waitForTable = new MutationObserver(() => {
        const table = document.querySelector(tableSelector);
        if (!table) return;

        waitForTable.disconnect();
        initialize(table);
    });

    const existingTable = document.querySelector(tableSelector);

    if (existingTable) {
        initialize(existingTable);
    } else {
        waitForTable.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    function initialize(table) {

        // =====================================================
        // ESTILOS GENERALES
        // =====================================================

        const style = document.createElement("style");

        style.textContent = `
            .profile-products-for-sale,
            .profile-products-for-sale .products-list,
            #singles-product-table-container,
            #singles-product-table {
                padding-inline: auto !important;
                margin-inline: 0 !important;
            }

            #singles-product-table {
                display: block !important;
                width: 1380px !important;
                max-width: none !important;
            }

            #singles-product-table thead {
                display: none !important;
            }

            #singles-product-table tbody {
                display: grid !important;
                grid-template-columns: repeat(3, 450px) !important;
                gap: 12px 15px !important;
                padding-inline: 0 !important;
                margin-inline: 0 !important;
            }

            #singles-product-table tr.listings-seller-desktop {
                display: block !important;
                width: 450px !important;
                margin: 0 !important;
                padding-inline: 0 !important;
            }

            #singles-product-table tr.listings-seller-desktop > td:not(.mobile-table) {
                display: none !important;
            }

            #singles-product-table tr.listings-seller-desktop > td.mobile-table {
                display: block !important;
                width: 450px !important;
                min-width: 450px !important;
                max-width: 450px !important;
                box-sizing: border-box !important;
                padding-inline: 0 !important;
                margin-inline: 0 !important;
            }

            #singles-product-table .listing-card-mobile {
                display: block !important;
                width: 450px !important;
                max-width: 450px !important;
                box-sizing: border-box !important;
                padding-inline: 0 !important;
                margin-inline: 0 !important;
            }

            #singles-product-table .listing-data {
                min-width: 0 !important;
            }

            #singles-product-table .listing-card-mobile .image-container {
                width: 200px !important;
                height: 280px !important;
                min-width: 200px !important;
                flex-shrink: 0 !important;
            }

            #singles-product-table .listing-card-mobile .image-container img {
                width: 100% !important;
                height: 100% !important;
                object-fit: contain !important;
            }

            #singles-product-table .listing-card-mobile .price-add-to-cart {
                min-width: 0 !important;
            }

            .tcg-usd-equivalent {
                display: block !important;
                font-size: 0.7em !important;
                font-weight: 500 !important;
                color: #16803c !important;
                line-height: 1.3 !important;
                margin-top: 2px !important;
            }
        `;

        document.head.appendChild(style);


        // =====================================================
        // DESACTIVAR NAVEGACIÓN EN NOMBRES
        // =====================================================

        function disableCardLinks(root = document) {
            root.querySelectorAll(
                "#singles-product-table .listing-card-mobile .name a"
            ).forEach(link => {

                if (link.dataset.tcgLinkHandled) return;

                link.dataset.tcgLinkHandled = "true";

                link.style.setProperty("cursor", "text", "important");
                link.style.setProperty("user-select", "text", "important");
                link.style.setProperty("-webkit-user-select", "text", "important");

                link.addEventListener("click", event => {
                    event.preventDefault();
                    event.stopPropagation();
                });
            });
        }

        disableCardLinks(table);


        // =====================================================
        // ABRIR IMÁGENES EN PESTAÑA NUEVA
        // =====================================================

        function openImagesInNewTab(root = document) {
            root.querySelectorAll(
                "#singles-product-table a.image-container"
            ).forEach(link => {
                link.setAttribute("target", "_blank");
                link.setAttribute("rel", "noopener noreferrer");
            });
        }

        openImagesInNewTab(table);


        // =====================================================
        // BOTONES COMPARTIDOS
        // =====================================================

        function processCardButtons(root = document) {
            if (!root || !root.querySelectorAll) return;

            const selector = ".listing-details";

            const cards = [];

            if (root.nodeType === 1 && root.matches(selector)) {
                cards.push(root);
            }

            root.querySelectorAll(selector).forEach(card => {
                cards.push(card);
            });

            cards.forEach(card => {
                const name = card.querySelector(".name a");
                const set = card.querySelector(".set");

                if (
                    !name ||
                    !set ||
                    card.querySelector(".tcg-card-actions")
                ) return;

                const actions = TCGCardButtons.create({
                    getName: () => name.textContent.trim(),
                    buttons: ["copy", "pricecharting", "pkmngg"],
                    variant: "default"
                });

                set.insertAdjacentElement("afterend", actions);
            });
        }

        processCardButtons(table);


        // =====================================================
        // ESPACIADO DEL BLOQUE DE PRECIOS
        // =====================================================

        function setSpacing(el) {
            el.style.setProperty("padding-bottom", "0px", "important");
            el.style.setProperty("height", "50px", "important");
        }

        function applySpacing(root) {
            if (root.nodeType !== 1) return;

            if (root.matches(".price-add-to-cart")) {
                setSpacing(root);
            }

            root.querySelectorAll?.(
                ".listing-card-mobile .price-add-to-cart"
            ).forEach(setSpacing);

            const parent = root.closest?.(
                ".listing-card-mobile .price-add-to-cart"
            );

            if (parent) setSpacing(parent);
        }


        // =====================================================
        // EXTRAER PRECIO EN ARS
        // =====================================================

        function parseAmount(txt) {
            const match = txt.match(
                /([\d.]+(?:,\d{1,2})?)\s*ARS/i
            );

            if (!match) return null;

            const number = parseFloat(
                match[1].replace(/\./g, "").replace(",", ".")
            );

            return Number.isFinite(number) ? number : null;
        }


        // =====================================================
        // PROCESAR PRECIO
        // =====================================================

        async function processPrice(el) {
            if (!el || el.closest(".tcg-usd-equivalent")) return;

            const toggle = document.querySelector(
                ".currency-toggle input[type=checkbox]"
            );

            const label = el.querySelector(".tcg-usd-equivalent");

            if (!toggle || toggle.checked) {
                label?.remove();
                return;
            }

            const amount = parseAmount(el.textContent);

            if (amount === null) {
                label?.remove();
                return;
            }

            try {
                const value = await TCGCurrency.arsToUsd(amount);

                if (!el.isConnected) return;

                const currentToggle = document.querySelector(
                    ".currency-toggle input[type=checkbox]"
                );

                if (!currentToggle || currentToggle.checked) {
                    el.querySelector(".tcg-usd-equivalent")?.remove();
                    return;
                }

                const formatted = TCGCurrency.formatUSD(value);
                const text = formatted + " USD";

                const currentLabel = el.querySelector(
                    ".tcg-usd-equivalent"
                );

                if (currentLabel?.textContent === text) return;

                const output = currentLabel || document.createElement("span");

                output.className = "tcg-usd-equivalent";
                output.textContent = text;

                if (!currentLabel) {
                    el.appendChild(output);
                }

            } catch (error) {
                console.error(
                    "TCG Fans: Error convirtiendo precio:",
                    error
                );
            }
        }


        // =====================================================
        // SELECTORES DE PRECIOS
        // =====================================================

        const selectors = ".price-add-to-cart .price, td.text-right.sap";


        // =====================================================
        // PROCESAR NODOS MODIFICADOS
        // =====================================================

        function processNode(node) {
            if (node.nodeType === 3) {
                processPrice(node.parentElement?.closest(selectors));
                return;
            }

            if (node.nodeType !== 1) return;

            if (
                node.matches(".tcg-usd-equivalent") ||
                node.closest(".tcg-usd-equivalent")
            ) return;

            if (node.matches(selectors)) {
                processPrice(node);
            } else {
                const parent = node.closest(selectors);

                if (parent) {
                    processPrice(parent);
                } else {
                    node.querySelectorAll(selectors).forEach(processPrice);
                }
            }
        }


        // =====================================================
        // PROCESAMIENTO INICIAL
        // =====================================================

        table.querySelectorAll(selectors).forEach(processPrice);

        table.querySelectorAll(
            ".listing-card-mobile .price-add-to-cart"
        ).forEach(setSpacing);


        // =====================================================
        // OBSERVAR CAMBIOS EN LA TABLA
        // =====================================================

        const observer = new MutationObserver(records => {

            for (const record of records) {

                if (
                    record.target.nodeType === 1 &&
                    record.target.closest(".tcg-usd-equivalent")
                ) continue;

                if (
                    record.target.parentElement?.closest(
                        ".tcg-usd-equivalent"
                    )
                ) continue;

                if (record.type === "childList") {
                    const changed = [
                        ...record.addedNodes,
                        ...record.removedNodes
                    ];

                    if (
                        changed.length &&
                        changed.every(
                            n => n.nodeType === 1 &&
                            n.matches(".tcg-usd-equivalent")
                        )
                    ) continue;
                }

                if (record.type === "characterData") {
                    processNode(record.target);
                } else {
                    record.addedNodes.forEach(node => {
                        processNode(node);
                        applySpacing(node);
                        disableCardLinks(node);
                        openImagesInNewTab(node);
                        processCardButtons(node);
                    });
                }
            }
        });

        const observerRoot =
            document.querySelector("#singles-product-table-container") ||
            table.parentElement ||
            document.body;

        observer.observe(observerRoot, {
            subtree: true,
            childList: true,
            characterData: true
        });


        // =====================================================
        // CAMBIO ENTRE ARS Y USD
        // =====================================================

        const handler = event => {
            if (
                event.target.matches(
                    ".currency-toggle input[type=checkbox]"
                )
            ) {
                table.querySelectorAll(selectors).forEach(processPrice);
            }
        };

        document.addEventListener("change", handler);


        // =====================================================
        // REGISTRO DE INICIALIZACIÓN
        // =====================================================

        window.__tcgCombined = {
            observer,
            handler,
            style
        };
    }

})();