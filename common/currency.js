
/**
 * TCG Shared Utils - Currency
 * Conversión ARS - USD utilizando dólar blue venta.
 */

(function () {
    "use strict";

    const API_URL = "https://dolarapi.com/v1/dolares/blue";
    const CACHE_DURATION = 5 * 60 * 60 * 1000;

    let cachedRate = null;
    let cacheTimestamp = 0;
    let ratePromise = null;

    function getExchangeRate() {
        const now = Date.now();

        if (
            cachedRate !== null &&
            now - cacheTimestamp < CACHE_DURATION
        ) {
            return Promise.resolve(cachedRate);
        }

        if (ratePromise) {
            return ratePromise;
        }

        ratePromise = new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: "GET",
                url: API_URL,
                timeout: 10000,

                onload(response) {
                    try {
                        if (response.status !== 200) {
                            throw new Error(
                                `HTTP ${response.status}`
                            );
                        }

                        const data = JSON.parse(response.responseText);
                        const rate = Number(data.venta);

                        if (!Number.isFinite(rate) || rate <= 0) {
                            throw new Error("Cotización inválida");
                        }

                        cachedRate = rate;
                        cacheTimestamp = Date.now();

                        resolve(rate);
                    } catch (error) {
                        reject(error);
                    }
                },

                onerror() {
                    reject(
                        new Error("Error de conexión con DolarAPI")
                    );
                },

                ontimeout() {
                    reject(
                        new Error("Timeout consultando DolarAPI")
                    );
                }
            });
        }).finally(() => {
            ratePromise = null;
        });

        return ratePromise;
    }

    async function arsToUsd(amount) {
        const rate = await getExchangeRate();
        return Number(amount) / rate;
    }

    async function usdToArs(amount) {
        const rate = await getExchangeRate();
        return Number(amount) * rate;
    }

    function formatUSD(amount) {
        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "USD"
        }).format(amount);
    }

    function formatARS(amount) {
        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS"
        }).format(amount);
    }

    window.TCGCurrency = {
        getExchangeRate,
        arsToUsd,
        usdToArs,
        formatUSD,
        formatARS
    };
})();