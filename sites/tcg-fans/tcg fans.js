// ==UserScript==
// @name         TCG Fans - Personalización de colección
// @namespace    local.tcgfans
// @version      1.0
// @description  Tres columnas, imágenes grandes y precios en USD
// @match        https://tcg.fans/pokemon/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
    "use strict";

    const tableSelector = "#singles-product-table";

    // Evitar ejecuciones duplicadas
    if (window.__tcgCombined) return;

    // Esperar a que aparezca la tabla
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

        // ESTILOS GENERALES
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

        /* BOTONES DE ACCIONES DE CARTAS */
        .tcg-card-actions {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
        margin-top: 5px !important;
        margin-bottom: 4px !important;
        }

        .tcg-card-action {
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 30px !important;
            height: 30px !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 5px !important;
            background: transparent !important;
            color: inherit !important;
            cursor: pointer !important;
            opacity: 0.75;
        }

        .tcg-card-action:hover {
            opacity: 1;
            background: rgba(128, 128, 128, 0.12) !important;
        }

        .tcg-card-action svg {
            width: 21px;
            height: 21px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.7;
            stroke-linecap: round;
            stroke-linejoin: round;
        }
        `;

        document.head.appendChild(style);

        // Desactivar navegación al hacer clic en el nombre de la carta
        function disableCardLinks(root = document) {
            root.querySelectorAll(
                "#singles-product-table .listing-card-mobile .name a"
            ).forEach(link => {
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

        // Abrir imágenes de cartas en una pestaña nueva
        function openImagesInNewTab(root = document) {
            root.querySelectorAll(
                "#singles-product-table a.image-container"
            ).forEach(link => {
                link.setAttribute("target", "_blank");
                link.setAttribute("rel", "noopener noreferrer");
            });
        }

        openImagesInNewTab(table);

        // NORMALIZAR NOMBRE DE LA CARTA

        function normalizeCardName(rawName) {
            const stringsToRemove = [
                "Gym Theme Deck",
                "No Rarity",
                "Ultra Rare",
                "Illustration Rare",
                "Special Illustration Rare",
                "Shiny Ultra Rare",
                "Secret Rare",
                "Art Rare",
                "Holo Rare",
                "Shiny Rare",
                "Full Art",
                "Full-Art",
                "Alternate Art",
                "Rainbow Rare",
                "Hyper Rare",
                "Double Rare",
                "Single Strike",
                "Rapid Strike",
                "Reverse Holo",
                "Cosmos Holo",
                "Shiny"
            ];

            let name = String(rawName || "").trim();

            // Eliminar niveles (Lv.21, Lv. 21, etc.)
            name = name.replace(/\bLv\.\s*\d+/gi, "");

            // Extraer número de carta después de "No."
            const noMatch = name.match(/\bNo\.\s*(\d+)/i);

            // Si no existe "No.", extraer número de colección
            const numberMatch = name.match(
                /(?:\||\b)(\d{1,4})\s*\/\s*[A-Z0-9-]+\b/
            );

            let cardNumber = "";

            if (noMatch) {
                cardNumber = String(parseInt(noMatch[1], 10));
            } else if (numberMatch) {
                cardNumber = String(parseInt(numberMatch[1], 10));
            }

            // Extraer el número de carta (002/125 → 2).
            //const cardNumberMatch = name.match(/\b0*(\d+)\s*\/\s*\d+\b/);
            //const cardNumber = cardNumberMatch
            //    ? String(Number(cardNumberMatch[1]))
            //    : "";

            // Eliminar la numeración original (002/125).
            name = name.replace(/\b0*\d+\s*\/\s*\d+\b/g, " ");

            // Eliminar códigos de colección (ej.: CS3aC).
            name = name.replace(/\b[A-Z]{1,5}\d[A-Za-z0-9]*\b/g, " ");

            // Eliminar los términos de rareza y variantes.
            stringsToRemove.forEach(str => {
                const escaped = str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                name = name.replace(new RegExp(escaped, "gi"), " ");
            });

            // Limpiar separadores y espacios.
            name = name
                .replace(/\|/g, " ")
                .replace(/\s+/g, " ")
                .trim();

            // Agregar el número de carta al final.
            if (cardNumber) {
                name = `${name} ${cardNumber}`;
            }

            return name.trim();
        }

        // BOTONES: COPIAR NOMBRE Y BUSCAR EN PRICECHARTING
        function addPriceChartingButtons(root = document) {
            if (root.nodeType !== 1) return;

            const cards = [];

            if (root.matches(".listing-details")) {
                cards.push(root);
            }

            root.querySelectorAll(".listing-details").forEach(card => {
                cards.push(card);
            });

            cards.forEach(details => {
                // Evitar agregar botones duplicados
                if (details.querySelector(".tcg-card-actions")) return;

                const nameLink = details.querySelector(".name a");
                const setElement = details.querySelector(".set");

                if (!nameLink || !setElement) return;

                const cardName = nameLink.textContent.trim();
                const setName = setElement.textContent.trim();

                // Contenedor de botones
                const actions = document.createElement("div");
                actions.className = "tcg-card-actions";

                // BOTÓN COPIAR
                const copyButton = document.createElement("button");
                copyButton.type = "button";
                copyButton.className = "tcg-card-action";
                copyButton.title = "Copiar nombre de la carta";

                copyButton.innerHTML = `
                    <svg viewBox="0 0 24 24">
                        <rect x="8" y="8" width="13" height="13" rx="2"/>
                        <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>
                    </svg>
                `;

                copyButton.addEventListener("click", async event => {
                    event.preventDefault();
                    event.stopPropagation();

                    try {
                        await navigator.clipboard.writeText(cardName);

                    } catch (error) {
                        console.error("Error al copiar el nombre:", error);
                    }
                });

                // BOTÓN PRICECHARTING
                const priceChartingButton = document.createElement("button");
                priceChartingButton.type = "button";
                priceChartingButton.className = "tcg-card-action";
                priceChartingButton.title = "Buscar en PriceCharting";

                priceChartingButton.innerHTML = `
                    <svg viewBox="0 0 24 24">
                        <circle cx="10.5" cy="10.5" r="6.5"/>
                        <path d="m16 16 5 5"/>
                    </svg>
                `;

                priceChartingButton.addEventListener("click", event => {
                    event.preventDefault();
                    event.stopPropagation();
                    
                    const query = normalizeCardName(`${cardName}`);

                    const url =
                        "https://www.pricecharting.com/search-products" +
                        "?type=prices&q=" +
                        encodeURIComponent(query) +
                        "&broad-category=trading-cards";

                    window.open(url, "_blank", "noopener,noreferrer");
                });

                // BOTÓN PKMN.GG
                // 1. Crear botón pkmn.gg
                const pkmnButton = document.createElement("button");
                pkmnButton.type = "button";
                pkmnButton.className = "tcg-card-action";
                pkmnButton.title = "Buscar en pkmn.gg";

                pkmnButton.innerHTML = `
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9"/>
                        <path d="M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9"/>
                        <path d="M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9"/>
                        <path d="M3 12h18"/>
                    </svg>
                `;

                // 2. Evento del botón
                pkmnButton.addEventListener("click", event => {
                    event.preventDefault();
                    event.stopPropagation();

                    const searchName = normalizeCardName(cardName);

                    const url = "https://www.pkmn.gg/search?q=" +
                        encodeURIComponent(searchName);

                    window.open(url, "_blank", "noopener,noreferrer");
                });

                
                // Agregar los botones
                actions.appendChild(copyButton);
                actions.appendChild(priceChartingButton);
                actions.appendChild(pkmnButton);
                
                // Insertar debajo del set
                setElement.insertAdjacentElement("afterend", actions);
            });
        }

        // Procesar cartas existentes
        addPriceChartingButtons(table);

        // ESPACIADO DEL BLOQUE DE PRECIOS
        function applySpacing(root) {
            if (root.nodeType !== 1) return;

            if (root.matches(".price-add-to-cart")) {
                setSpacing(root);
            }

            root.querySelectorAll?.(".listing-card-mobile .price-add-to-cart")
                .forEach(setSpacing);

            const parent = root.closest?.(
                ".listing-card-mobile .price-add-to-cart"
            );

            if (parent) setSpacing(parent);
        }

        function setSpacing(el) {
            el.style.setProperty("padding-bottom", "0px", "important");
            el.style.setProperty("height", "50px", "important");
        }

        // TIPO DE CAMBIO
        function getRate() {
            const tooltip = document.querySelector(
                ".currency-toggle label"
            )?.getAttribute("x-tooltip") || "";

            const match = tooltip.match(
                /Precio USD\s*=\s*([\d.,]+)/i
            );

            return match
                ? parseFloat(match[1].replace(/\./g, "").replace(",", "."))
                : 0;
        }

        // EXTRAER PRECIO EN ARS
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

        // PROCESAR PRECIO
        function processPrice(el) {
            if (!el || el.closest(".tcg-usd-equivalent")) return;

            const toggle = document.querySelector(
                ".currency-toggle input[type=checkbox]"
            );

            const label = el.querySelector(".tcg-usd-equivalent");

            if (!toggle || toggle.checked) {
                label?.remove();
                return;
            }

            const rate = getRate();
            const amount = parseAmount(el.textContent);

            if (!rate || amount === null) {
                label?.remove();
                return;
            }

            const value = amount / rate;

            const formatted = new Intl.NumberFormat("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(value);

            const text = formatted + " USD";

            if (label?.textContent === text) return;

            const output = label || document.createElement("span");

            output.className = "tcg-usd-equivalent";
            output.textContent = text;

            if (!label) el.appendChild(output);
        }

        const selectors = ".price-add-to-cart .price, td.text-right.sap";

        // PROCESAR NODOS MODIFICADOS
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

        // PROCESAMIENTO INICIAL
        table.querySelectorAll(selectors).forEach(processPrice);

        table.querySelectorAll(
            ".listing-card-mobile .price-add-to-cart"
        ).forEach(setSpacing);

        // OBSERVAR CAMBIOS EN LA TABLA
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
                        addPriceChartingButtons(node);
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

        // CAMBIO ENTRE ARS Y USD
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

        window.__tcgCombined = {
            observer,
            handler,
            style
        };
    }
})();