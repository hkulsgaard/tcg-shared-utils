/**
 * TCG Shared Utils - Card Buttons
 * Botones para copiar y buscar cartas.
 */

(function () {
    "use strict";

    if (window.TCGCardButtons) return;

    const TCGCardButtons = {};

    // =========================================================
    // ESTILOS
    // =========================================================

    function injectStyles() {
        if (document.getElementById("tcg-card-button-styles")) return;

        const style = document.createElement("style");
        style.id = "tcg-card-button-styles";

        style.textContent = `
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
    }

    // =========================================================
    // CREAR BOTÓN
    // =========================================================

    function createButton(title, svgContent) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "tcg-card-action";
        button.title = title;

        button.innerHTML = `
            <svg viewBox="0 0 24 24">
                ${svgContent}
            </svg>
        `;

        return button;
    }

    // =========================================================
    // AGREGAR BOTONES
    // =========================================================

    /**
     * Agrega botones a las cartas.
     *
     * root: elemento donde buscar las cartas.
     * options.selectors: selectores personalizados.
     *
     * Retorna la cantidad de cartas modificadas.
     */
    TCGCardButtons.add = function (root = document, options = {}) {

        if (!root || !root.querySelectorAll) return 0;

        const selectors = {
            card: ".listing-details",
            name: ".name a",
            set: ".set",
            container: ".tcg-card-actions",
            ...(options.selectors || {})
        };

        injectStyles();

        const cards = [];

        if (root.nodeType === 1 && root.matches(selectors.card)) {
            cards.push(root);
        }

        root.querySelectorAll(selectors.card).forEach(card => {
            cards.push(card);
        });

        let added = 0;

        cards.forEach(details => {

            if (details.querySelector(selectors.container)) return;

            const nameLink = details.querySelector(selectors.name);
            const setElement = details.querySelector(selectors.set);

            if (!nameLink || !setElement) return;

            const cardName = nameLink.textContent.trim();

            const actions = document.createElement("div");
            actions.className = "tcg-card-actions";

            // BOTÓN COPIAR
            const copyButton = createButton(
                "Copiar nombre de la carta",
                `<rect x="8" y="8" width="13" height="13" rx="2"/>
                 <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>`
            );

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
            const priceChartingButton = createButton(
                "Buscar en PriceCharting",
                `<circle cx="10.5" cy="10.5" r="6.5"/>
                 <path d="m16 16 5 5"/>`
            );

            priceChartingButton.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();

                const query = TCGCardUtils.normalizeCardName(cardName);

                const url =
                    "https://www.pricecharting.com/search-products" +
                    "?type=prices&q=" +
                    encodeURIComponent(query) +
                    "&broad-category=trading-cards";

                window.open(url, "_blank", "noopener,noreferrer");
            });

            // BOTÓN PKMN.GG
            const pkmnButton = createButton(
                "Buscar en pkmn.gg",
                `<circle cx="12" cy="12" r="9"/>
                 <path d="M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9"/>
                 <path d="M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9"/>
                 <path d="M3 12h18"/>`
            );

            pkmnButton.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();

                const query = TCGCardUtils.normalizeCardName(cardName);

                const url =
                    "https://www.pkmn.gg/search?q=" +
                    encodeURIComponent(query);

                window.open(url, "_blank", "noopener,noreferrer");
            });

            actions.append(
                copyButton,
                priceChartingButton,
                pkmnButton
            );

            setElement.insertAdjacentElement("afterend", actions);

            added++;
        });

        return added;
    };

    window.TCGCardButtons = TCGCardButtons;

})();