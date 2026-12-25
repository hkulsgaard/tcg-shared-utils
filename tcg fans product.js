
 // ==UserScript==
 // @name         TCG Fans - USD + Card Links
 // @namespace    local.tcgfans
 // @version      3.0
 // @description  Conversión de precios USD y accesos rápidos para cartas
 // @match        https://tcg.fans/pokemon/products/*
 // @run-at       document-idle
 // @grant        none
 // ==/UserScript==

 (() => {
     "use strict";

     // Evitar ejecuciones duplicadas
     if (window.__tcgProductTools) return;
     window.__tcgProductTools = true;

     // ==========================================
     // NORMALIZAR NOMBRE DE LA CARTA
     // ==========================================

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

         // Eliminar niveles
         name = name.replace(/\bLv\.\s*\d+/gi, "");

         // Extraer número después de No.
         const noMatch = name.match(/\bNo\.\s*(\d+)/i);

         // Extraer número de colección
         const numberMatch = name.match(
             /(?:\||\b)(\d{1,4})\s*\/\s*[A-Z0-9-]+\b/
         );

         let cardNumber = "";

         if (noMatch) {
             cardNumber = String(parseInt(noMatch[1], 10));
         } else if (numberMatch) {
             cardNumber = String(parseInt(numberMatch[1], 10));
         }

         // Eliminar numeración original
         name = name.replace(/\b0*\d+\s*\/\s*\d+\b/g, " ");

         // Eliminar códigos de colección
         name = name.replace(/\b[A-Z]{1,5}\d[A-Za-z0-9]*\b/g, " ");

         // Eliminar rarezas y variantes
         stringsToRemove.forEach(str => {
             const escaped = str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
             name = name.replace(new RegExp(escaped, "gi"), " ");
         });

         // Limpiar separadores y espacios
         name = name
             .replace(/\|/g, " ")
             .replace(/\s+/g, " ")
             .trim();

         // Agregar número al final
         if (cardNumber) {
             name = `${name} ${cardNumber}`;
         }

         return name.trim();
     }


     // ==========================================
     // ESTILOS
     // ==========================================

     const style = document.createElement("style");

     style.textContent = `
         /* PRECIO EN USD */
         .tcg-usd-equivalent {
             display: block !important;
             font-size: 0.85em !important;
             font-weight: 500 !important;
             color: #16803c !important;
             line-height: 1.3 !important;
             margin-top: 2px !important;
         }

         /* BOTONES */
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


     // ==========================================
     // BOTONES DE LA CARTA
     // ==========================================

     function addLinksRow() {
         const info = document.querySelector(".card-info");
         const title = document.querySelector(".card-title h1");

         if (!info || !title) return;

         // Evitar duplicados
         if (info.querySelector(".tcg-card-actions")) return;

         const cardName = title.textContent.trim();

         // Primera columna
         const label = document.createElement("div");
         label.textContent = "Links";

         // Segunda columna
         const actions = document.createElement("div");
         actions.className = "tcg-card-actions";

         // Crear botón reutilizable
         function createButton(title, icon) {
             const button = document.createElement("button");

             button.type = "button";
             button.className = "tcg-card-action";
             button.title = title;

             button.innerHTML = `
                 <svg viewBox="0 0 24 24">
                     ${icon}
                 </svg>
             `;

             return button;
         }

         // COPIAR NOMBRE
         const copyButton = createButton(
             "Copiar nombre de la carta",
             `
                 <rect x="8" y="8" width="13" height="13" rx="2"/>
                 <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>
             `
         );

         copyButton.addEventListener("click", async event => {
             event.preventDefault();
             event.stopPropagation();

             try {
                 await navigator.clipboard.writeText(cardName);
                 copyButton.title = "¡Copiado!";

                 setTimeout(() => {
                     copyButton.title = "Copiar nombre de la carta";
                 }, 1200);

             } catch (error) {
                 console.error("Error al copiar:", error);
             }
         });

         // PRICECHARTING
         const priceChartingButton = createButton(
             "Buscar en PriceCharting",
             `
                 <circle cx="10.5" cy="10.5" r="6.5"/>
                 <path d="m16 16 5 5"/>
             `
         );

         priceChartingButton.addEventListener("click", event => {
             event.preventDefault();
             event.stopPropagation();

             const query = normalizeCardName(cardName);

             const url =
                 "https://www.pricecharting.com/search-products" +
                 "?type=prices&q=" +
                 encodeURIComponent(query) +
                 "&broad-category=trading-cards";

             window.open(url, "_blank", "noopener,noreferrer");
         });

         // PKMN.GG
         const pkmnButton = createButton(
             "Buscar en pkmn.gg",
             `
                 <circle cx="12" cy="12" r="9"/>
                 <path d="M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9"/>
                 <path d="M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9"/>
                 <path d="M3 12h18"/>
             `
         );

         pkmnButton.addEventListener("click", event => {
             event.preventDefault();
             event.stopPropagation();

             const query = normalizeCardName(cardName);

             const url =
                 "https://www.pkmn.gg/search?q=" +
                 encodeURIComponent(query);

             window.open(url, "_blank", "noopener,noreferrer");
         });

         // Agregar botones
         actions.append(
             copyButton,
             priceChartingButton,
             pkmnButton
         );

         // Agregar fila al final de card-info
         info.append(label, actions);
     }


     // ==========================================
     // CONVERSIÓN DE PRECIOS ARS → USD
     // ==========================================

     // Obtener cotización desde x-tooltip
     function getRate() {
         const tooltip = document.querySelector(
             ".currency-toggle label"
         )?.getAttribute("x-tooltip") || "";

         const match = tooltip.match(
             /Precio USD\s*=\s*([\d.,]+)/i
         );

         return match
             ? parseFloat(
                 match[1].replace(/\./g, "").replace(",", ".")
             )
             : 0;
     }

     // Extraer precio en ARS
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

     // Procesar precio
     function processPrice(el) {
         if (!el || el.closest(".tcg-usd-equivalent")) return;

         const toggle = document.querySelector(
             ".currency-toggle input[type=checkbox]"
         );

         const label = el.querySelector(".tcg-usd-equivalent");

         // Mostrar USD solamente cuando está seleccionado ARS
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

         if (!label) {
             el.appendChild(output);
         }
     }


     // ==========================================
     // OBSERVAR CAMBIOS EN LA PÁGINA
     // ==========================================

     const selectors = ".price-add-to-cart .price, td.sap .price";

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

     // Procesamiento inicial
     document.querySelectorAll(selectors).forEach(processPrice);

     // Agregar fila de enlaces
     addLinksRow();

     // Observer para precios y contenido dinámico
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
                 record.addedNodes.forEach(processNode);
             }
         }
     });

     observer.observe(document.body, {
         subtree: true,
         childList: true,
         characterData: true
     });

     // Cambio entre ARS y USD
     document.addEventListener("change", event => {
         if (
             event.target.matches(
                 ".currency-toggle input[type=checkbox]"
             )
         ) {
             document.querySelectorAll(selectors).forEach(processPrice);
         }
     });

     // Actualizar cuando cambie la cotización del tooltip
     // o cuando se actualice la página dinámicamente.
     window.__tcgProductToolsObserver = observer;

 })();
