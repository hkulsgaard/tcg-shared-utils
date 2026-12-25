/**
 * TCG Shared Utils - Card Buttons
 * Crea botones reutilizables para copiar y buscar cartas.
 * No decide dónde insertar los botones.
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
                display: flex;
                align-items: center;
                gap: 10px;
                margin-top: 5px;
                margin-bottom: 4px;
            }

            .tcg-card-action {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 30px;
                height: 30px;
                padding: 0;
                border: none;
                border-radius: 5px;
                background: transparent;
                color: inherit;
                cursor: pointer;
                opacity: 0.75;
                transition: background 0.15s, opacity 0.15s;
            }

            .tcg-card-action:hover {
                opacity: 1;
                background: rgba(128, 128, 128, 0.12);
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

            /* Variante compacta */
            .tcg-card-actions--compact {
                gap: 5px;
                margin: 0;
                white-space: nowrap;
            }

            .tcg-card-actions--compact .tcg-card-action {
                width: 24px;
                height: 24px;
                border-radius: 4px;
                color: #888;
                opacity: 1;
            }

            .tcg-card-actions--compact .tcg-card-action:hover {
                background: rgba(128, 128, 128, 0.18);
                color: #fff;
            }

            .tcg-card-actions--compact .tcg-card-action svg {
                width: 15px;
                height: 15px;
                stroke-width: 1.8;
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
    // CREAR CONTENEDOR DE BOTONES
    // =========================================================

    /**
     * Crea un contenedor con los botones solicitados.
     *
     * options:
     *   getName: función que devuelve el nombre de la carta.
     *   buttons: botones a mostrar.
     *   variant: "default" o "compact".
     *
     * Botones disponibles:
     *   copy
     *   pricecharting
     *   pkmngg
     *
     * Retorna un elemento DOM.
     * No lo inserta automáticamente en la página.
     */
    TCGCardButtons.create = function (options = {}) {

        const {
            getName = () => "",
            buttons = ["copy", "pricecharting", "pkmngg"],
            variant = "default"
        } = options;

        injectStyles();

        const actions = document.createElement("div");

        actions.className = "tcg-card-actions";

        if (variant === "compact") {
            actions.classList.add("tcg-card-actions--compact");
        }

        // -----------------------------------------------------
        // COPIAR NOMBRE
        // -----------------------------------------------------

        if (buttons.includes("copy")) {

            const copyButton = createButton(
                "Copiar nombre de la carta",
                `<rect x="8" y="8" width="13" height="13" rx="2"/>
                 <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>`
            );

            copyButton.addEventListener("click", async event => {
                event.preventDefault();
                event.stopPropagation();

                try {
                    const name = String(getName() || "").trim();

                    if (!name) return;

                    await GM_setClipboard(name);

                    copyButton.title = "¡Copiado!";

                    setTimeout(() => {
                        copyButton.title = "Copiar nombre de la carta";
                    }, 1200);

                } catch (error) {
                    console.error(
                        "[TCG Card Buttons] Error al copiar:",
                        error
                    );
                }
            });

            actions.appendChild(copyButton);
        }

        // -----------------------------------------------------
        // PRICECHARTING
        // -----------------------------------------------------

        if (buttons.includes("pricecharting")) {

            const priceChartingButton = createButton(
                "Buscar en PriceCharting",
                `<circle cx="10.5" cy="10.5" r="6.5"/>
                 <path d="m16 16 5 5"/>`
            );

            priceChartingButton.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();

                const name = String(getName() || "").trim();

                if (!name) return;

                const query = TCGCardUtils.normalizeCardName(name);

                const url =
                    "https://www.pricecharting.com/search-products" +
                    "?type=prices&q=" +
                    encodeURIComponent(query) +
                    "&broad-category=trading-cards";

                window.open(url, "_blank", "noopener,noreferrer");
            });

            actions.appendChild(priceChartingButton);
        }

        // -----------------------------------------------------
        // PKMN.GG
        // -----------------------------------------------------

        if (buttons.includes("pkmngg")) {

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

                const name = String(getName() || "").trim();

                if (!name) return;

                const query = TCGCardUtils.normalizeCardName(name);

                const url =
                    "https://www.pkmn.gg/search?q=" +
                    encodeURIComponent(query);

                window.open(url, "_blank", "noopener,noreferrer");
            });

            actions.appendChild(pkmnButton);
        }

        return actions;
    };

    window.TCGCardButtons = TCGCardButtons;

})();