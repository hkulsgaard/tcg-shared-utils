    // ==UserScript==
    // @name         TCG Fans - Checkout mejorado
    // @namespace    https://tcg.fans/
    // @version      2.4
    // @description  Ordena cartas, calcula subtotales personalizados en ARS y USD y controla la selección.
    // @match        https://tcg.fans/pokemon/checkout/*
    // @run-at       document-idle
    // @grant        GM_setClipboard
    // @require      https://raw.githubusercontent.com/hkulsgaard/tcg-shared-utils/refs/heads/master/common/card-utils.js?v=1
    // @require      https://raw.githubusercontent.com/hkulsgaard/tcg-shared-utils/refs/heads/master/common/card-buttons.js?v=1
    // ==/UserScript==

    (() => {
        "use strict";

        const STYLE_ID = "tcg-custom-style";

        // --------------------------------------------------
        // ESTILOS
        // --------------------------------------------------

        function addStyles() {
            if (document.getElementById(STYLE_ID)) return;

            const style = document.createElement("style");
            style.id = STYLE_ID;

            style.textContent = `
                .product-detail {
                    position: relative;
                    row-gap: 8px !important;
                }

                .tcg-selector {
                    position: absolute;
                    top: 8px;
                    left: -8px;
                    z-index: 5;
                    width: 22px;
                    height: 22px;
                    cursor: pointer;
                    accent-color: #22c55e;
                }

                .product-detail.tcg-excluded {
                    opacity: 0.45;
                }

                #tcg-subtotal-panel {
                    position: fixed;
                    left: 20px;
                    bottom: 20px;
                    z-index: 99999;
                    background: #20242b;
                    color: #f3f4f6;
                    border: 1px solid #414752;
                    border-radius: 10px;
                    padding: 14px 18px;
                    min-width: 220px;
                    box-shadow: 0 4px 16px rgba(0,0,0,.35);
                    font-family: sans-serif;
                }

                #tcg-subtotal-panel .tcg-panel-title {
                    font-size: 12px;
                    color: #a1a1aa;
                    margin-bottom: 5px;
                }

                #tcg-subtotal-panel .tcg-panel-total {
                    font-size: 23px;
                    font-weight: bold;
                    color: #4ade80;
                }

                #tcg-subtotal-panel .tcg-panel-usd {
                    font-size: 14px;
                    font-weight: bold;
                    color: #a1a1aa;
                    margin-top: 2px;
                }

                #tcg-subtotal-panel .tcg-panel-details {
                    font-size: 11px;
                    color: #a1a1aa;
                    margin-top: 5px;
                }

                a.button.tcg-disabled {
                    opacity: 0.4 !important;
                    pointer-events: none !important;
                    cursor: not-allowed !important;
                }

                /* Precio: debajo del nombre y detalles */
                .product-detail {
                    display: grid !important;
                    grid-template-columns: 70px minmax(0, 1fr) auto;
                    grid-template-rows: auto auto;
                    align-items: center;
                    column-gap: 12px;
                }

                /* Cantidad y borrar: a la derecha */
                .product-detail .quantity-handler {
                    grid-column: 2;
                    grid-row: 1 / 3;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center;
                    margin: 0 !important;
                }

                .product-detail .image-container {
                    grid-column: 1;
                    grid-row: 1 / 3;
                    align-self: center;
                }

                .product-detail .info {
                    grid-column: 2;
                    grid-row: 1;
                }

                .product-detail .price-detail {
                    grid-column: 2;
                    grid-row: 2;
                    display: flex !important;
                    flex-direction: column;
                    align-items: flex-start !important;
                    text-align: left !important;
                    gap: 0 !important;
                }

                .product-detail .price-detail .price {
                    font-size: 19px !important;
                    line-height: 1.2 !important;
                    color: #4da3ff !important;
                    font-weight: 700 !important;
                }

                .product-detail .price-detail small {
                    font-size: 14px !important;
                    line-height: 1.2 !important;
                }

                .product-detail .quantity-handler {
                    grid-column: 3;
                    grid-row: 1 / 3;
                }

                .product-detail .info {
                    display: flex !important;
                    flex-direction: column !important;
                    gap: 10px !important;
                }

                .product-detail .info > div:first-child {
                    margin: 0 !important;
                    padding: 0 !important;
                }

                .product-detail .info small {
                    display: block;
                    margin: 0 !important;
                    line-height: 1 !important;
                }

                .product-detail .info .extras {
                    margin: 0 !important;
                    padding: 0 !important;
                }

                .product-detail .info h3 {
                    column-gap: 5px;
                }

                .product-detail .info h3 {
                    display: flex !important;
                    align-items: center !important;
                    flex-wrap: wrap;
                    gap: 5px;
                }

                .product-detail .info h3 .tcg-card-actions {
                    flex-shrink: 0;
                }

            `;

            document.head.appendChild(style);
        }

        // --------------------------------------------------
        // INTERPRETACIÓN DE PRECIOS
        // --------------------------------------------------

        function parseAmount(text) {
            const match = text.match(/-?[\d.,]+/);

            if (!match) return null;

            let value = match[0];

            const lastDot = value.lastIndexOf(".");
            const lastComma = value.lastIndexOf(",");

            if (lastDot !== -1 && lastComma !== -1) {
                if (lastDot > lastComma) {
                    value = value.replace(/,/g, "");
                } else {
                    value = value.replace(/\./g, "").replace(",", ".");
                }
            } else if (lastDot !== -1 || lastComma !== -1) {
                const separator = lastDot !== -1 ? "." : ",";
                const decimalPosition = value.lastIndexOf(separator);
                const decimals = value.length - decimalPosition - 1;

                if (decimals <= 2) {
                    value = value.replace(separator, ".");
                } else {
                    value = value.replace(/[.,]/g, "");
                }
            }

            const result = Number(value);

            return Number.isFinite(result) ? result : null;
        }

        function getLineAmounts(product) {
            const primaryText = product.querySelector(
                ".price-detail .price"
            )?.textContent || "";

            const secondaryText = product.querySelector(
                ".price-detail small"
            )?.textContent || "";

            const primaryValue = parseAmount(primaryText);
            const secondaryValue = parseAmount(secondaryText);

            const primaryIsARS = /\bARS\b/i.test(primaryText);
            const primaryIsUSD = /\bUSD\b/i.test(primaryText);

            const secondaryIsARS = /\bARS\b/i.test(secondaryText);
            const secondaryIsUSD = /\bUSD\b/i.test(secondaryText);

            let ars = null;
            let usd = null;

            if (primaryIsARS) {
                ars = primaryValue;
                usd = secondaryValue;
            } else if (primaryIsUSD) {
                usd = primaryValue;
                ars = secondaryValue;
            } else if (secondaryIsARS) {
                ars = secondaryValue;
                usd = primaryValue;
            } else if (secondaryIsUSD) {
                usd = secondaryValue;
                ars = primaryValue;
            } else {
                const currencyToggle = document.querySelector(
                    ".currency-toggle input[type='checkbox']"
                );

                if (currencyToggle?.checked) {
                    usd = primaryValue;
                    ars = secondaryValue;
                } else {
                    ars = primaryValue;
                    usd = secondaryValue;
                }
            }

            return { ars, usd };
        }

        function getPrice(product) {
            return getLineAmounts(product).ars || 0;
        }

        // --------------------------------------------------
        // ORDENAMIENTO
        // --------------------------------------------------

        function sortProducts() {
            const container = document.querySelector(
                "#my-cart .products"
            );

            if (!container) return;

            const products = [
                ...container.querySelectorAll(
                    ":scope > .product-detail"
                )
            ];

            const sorted = [...products].sort(
                (a, b) => getPrice(b) - getPrice(a)
            );

            if (products.every((product, i) => product === sorted[i])) {
                return;
            }

            const fragment = document.createDocumentFragment();

            sorted.forEach(product => fragment.appendChild(product));

            container.appendChild(fragment);
        }

        // --------------------------------------------------
        // PANEL DE SUBTOTAL
        // --------------------------------------------------

        function createPanel() {
            let panel = document.getElementById(
                "tcg-subtotal-panel"
            );

            if (panel) return panel;

            panel = document.createElement("div");
            panel.id = "tcg-subtotal-panel";

            panel.innerHTML = `
                <div class="tcg-panel-title">
                    SUBTOTAL DE SELECCIÓN
                </div>

                <div class="tcg-panel-total">
                    $0 ARS
                </div>

                <div class="tcg-panel-usd">
                    USD 0,00
                </div>

                <div class="tcg-panel-details">
                    0 cartas seleccionadas
                </div>
            `;

            document.body.appendChild(panel);

            return panel;
        }

        function updateSubtotal() {
            const panel = createPanel();

            const products = document.querySelectorAll(
                "#my-cart .products > .product-detail"
            );

            let subtotalARS = 0;
            let subtotalUSD = 0;
            let selectedCount = 0;
            let missingUSD = false;

            products.forEach(product => {
                const checkbox = product.querySelector(
                    ".tcg-selector"
                );

                if (!checkbox || !checkbox.checked) return;

                const prices = getLineAmounts(product);

                subtotalARS += prices.ars ?? 0;

                if (prices.usd === null) {
                    missingUSD = true;
                } else {
                    subtotalUSD += prices.usd;
                }

                selectedCount++;
            });

            panel.querySelector(".tcg-panel-total").textContent =
                "$" + Math.round(subtotalARS).toLocaleString("es-AR") + " ARS";

            panel.querySelector(".tcg-panel-usd").textContent =
                missingUSD
                    ? "USD —"
                    : "USD " + subtotalUSD.toLocaleString("es-AR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    });

            panel.querySelector(".tcg-panel-details").textContent =
                `${selectedCount} ${selectedCount === 1 ? "carta seleccionada" : "cartas seleccionadas"}`;

            updateConfirmButton();
        }

        // --------------------------------------------------
        // BOTÓN CONFIRMAR
        // --------------------------------------------------

        function hasExcludedProducts() {
            const products = document.querySelectorAll(
                "#my-cart .products > .product-detail"
            );

            return [...products].some(product => {
                const checkbox = product.querySelector(".tcg-selector");

                return checkbox && !checkbox.checked;
            });
        }

        function updateConfirmButton() {
            const buttons = document.querySelectorAll(
                'a.button[href*="/shipping"], a.button[data-tcg-confirm="true"]'
            );

            const disabled = hasExcludedProducts();

            buttons.forEach(button => {
                button.dataset.tcgConfirm = "true";

                button.classList.toggle(
                    "tcg-disabled",
                    disabled
                );

                button.setAttribute(
                    "aria-disabled",
                    String(disabled)
                );

                button.tabIndex = disabled ? -1 : 0;
            });
        }

        function blockConfirmNavigation(event) {
            const target = event.target instanceof Element
                ? event.target
                : event.target?.parentElement;

            const button = target?.closest(
                'a.button[data-tcg-confirm="true"], a.button[href*="/shipping"]'
            );

            if (!button) return;

            if (hasExcludedProducts()) {
                event.preventDefault();
                event.stopImmediatePropagation();

                updateConfirmButton();
            }
        }

        // --------------------------------------------------
        // CHECKBOX POR CARTA
        // --------------------------------------------------

        function setupProducts() {
            const products = document.querySelectorAll(
                "#my-cart .products > .product-detail"
            );

            products.forEach(product => {
                if (product.querySelector(".tcg-selector")) return;

                const checkbox = document.createElement("input");

                checkbox.type = "checkbox";
                checkbox.className = "tcg-selector";
                checkbox.checked = true;
                checkbox.title = "Incluir en subtotal personalizado";

                checkbox.addEventListener("change", () => {
                    product.classList.toggle(
                        "tcg-excluded",
                        !checkbox.checked
                    );

                    updateSubtotal();
                });

                product.appendChild(checkbox);
            });

            // Aplicar estado visual
            products.forEach(product => {
                const checkbox = product.querySelector(
                    ".tcg-selector"
                );

                product.classList.toggle(
                    "tcg-excluded",
                    checkbox && !checkbox.checked
                );
            });

            updateSubtotal();
        }

        // --------------------------------------------------
        // ABRIR CARTA EN NUEVA PESTAÑA
        // --------------------------------------------------

        function openCardLinksInNewTab() {
            document.querySelectorAll(
                '.product-detail .info h3 a'
            ).forEach(link => {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            });
        }

        // --------------------------------------------------
        // BOTONES DE ACCIONES DE CARTAS
        // --------------------------------------------------

        function addCardActionButtons() {
            document.querySelectorAll(
                ".product-detail .info h3"
            ).forEach(h3 => {
                const cardLink = h3.querySelector("a");

                if (!cardLink || h3.querySelector(".tcg-card-actions")) {
                    return;
                }

                const actions = TCGCardButtons.create({
                    getName: () => cardLink.textContent.trim(),
                    buttons: ["copy", "pricecharting", "pkmngg"],
                    variant: "compact"
                });

                h3.appendChild(actions);
            });
        }

        // --------------------------------------------------
        // INICIALIZACIÓN
        // --------------------------------------------------

        function refresh() {
            addStyles();
            sortProducts();
            setupProducts();
            updateConfirmButton();
            openCardLinksInNewTab();
            addCardActionButtons();
        }

        // Bloquear navegación antes que otros eventos de la web.
        document.addEventListener(
            "click",
            blockConfirmNavigation,
            true
        );

        document.addEventListener(
            "auxclick",
            blockConfirmNavigation,
            true
        );

        // Actualizar subtotal cuando cambia la cantidad.
        document.addEventListener("change", event => {
            if (event.target.matches('input[name="quantity"]')) {
                updateSubtotal();
            }
        });

        // Actualizar cuando cambia la moneda de la web.
        document.addEventListener("change", event => {
            if (event.target.matches(
                ".currency-toggle input[type='checkbox']"
            )) {
                updateSubtotal();
                sortProducts();
            }
        });

        refresh();

        document.addEventListener(
            "htmx:afterSettle",
            refresh
        );

    })();