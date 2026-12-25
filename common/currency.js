/**
 * TCG Shared Utils - Currency
 * Conversión ARS / USD utilizando dólar blue venta.
 */

(function () {
    "use strict";

    if (window.TCGCurrency) return;

    const API_URL = "https://dolarapi.com/v1/dolares";
    const CACHE_DURATION = 2 * 60 * 1000;

    let cachedRate = null;
    let lastFetch = 0;
    let ratePromise = null;

    const TCGCurrency = {};

    /**
     * Obtiene la cotización del dólar blue (venta).
     */
    TCGCurrency.getExchangeRate = async function () {
        const now = Date.now();

        if (
            cachedRate !== null &&
            now - lastFetch < CACHE_DURATION
        ) {
            return cachedRate;
        }

        if (ratePromise) return ratePromise;

        ratePromise = (async () => {
            try {
                const response = await fetch(API_URL, {
                    cache: "no-store"
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const dolares = await response.json();
                const blue = dolares.find(d => d.casa === "blue");

                if (
                    !blue ||
                    !Number.isFinite(Number(blue.venta)) ||
                    Number(blue.venta) <= 0
                ) {
                    throw new Error("Cotización blue no disponible");
                }

                cachedRate = Number(blue.venta);
                lastFetch = Date.now();

                return cachedRate;

            } finally {
                ratePromise = null;
            }
        })();

        return ratePromise;
    };

    /**
     * Convierte ARS a USD.
     */
    TCGCurrency.arsToUsd = async function (amount) {
        const rate = await TCGCurrency.getExchangeRate();
        return Number(amount) / rate;
    };

    /**
     * Convierte USD a ARS.
     */
    TCGCurrency.usdToArs = async function (amount) {
        const rate = await TCGCurrency.getExchangeRate();
        return Number(amount) * rate;
    };

    /**
     * Formatea USD.
     */
    TCGCurrency.formatUSD = function (amount) {
        return new Intl.NumberFormat("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };

    /**
     * Formatea ARS.
     */
    TCGCurrency.formatARS = function (amount) {
        return new Intl.NumberFormat("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };

    window.TCGCurrency = TCGCurrency;

})();