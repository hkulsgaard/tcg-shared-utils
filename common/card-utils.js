/**
 * TCG Shared Utils - Card Utils
 * Normalización de nombres de cartas Pokémon.
 */

(function () {
    "use strict";

    if (window.TCGCardUtils) return;

    const TCGCardUtils = {};

    TCGCardUtils.normalizeCardName = function (rawName) {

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

        // Extraer número después de "No."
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

        // Eliminar numeración original (002/125)
        name = name.replace(/\b0*\d+\s*\/\s*\d+\b/g, " ");

        // Eliminar códigos de colección (ej.: CS3aC)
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

        // Agregar número de carta
        if (cardNumber) {
            name = `${name} ${cardNumber}`;
        }

        return name.trim();
    };

    window.TCGCardUtils = TCGCardUtils;

})();