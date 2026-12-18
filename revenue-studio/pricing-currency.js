(() => {
  "use strict";

  const SELECTOR_ID = "pricing-currency";
  const STATUS_ID = "pricing-currency-status";
  const STORAGE_KEY = "revenue-studio-pricing-currency";
  const RATE_CACHE_KEY = "revenue-studio-pricing-rates-v1";
  const RATE_CACHE_TTL = 24 * 60 * 60 * 1000;
  const RATE_ENDPOINT = "https://api.frankfurter.dev/v2/rates?base=PLN&quotes=GBP,EUR,USD";
  const PRICE_SELECTOR = ".price-value, .pricing-package__price";
  const MONEY_TOKEN = /\d[\d\s\u00a0]*(?:[.,]\d+)?/g;

  const currencySelect = document.getElementById(SELECTOR_ID);
  const statusElement = document.getElementById(STATUS_ID);
  if (!currencySelect) return;

  const pageLanguage = document.documentElement.lang === "pl" ? "pl-PL" : "en-GB";
  const isPolish = pageLanguage === "pl-PL";
  const priceElements = Array.from(document.querySelectorAll(PRICE_SELECTOR));
  const rateFormatDate = new Intl.DateTimeFormat(pageLanguage, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });

  let rateBook = readRateCache();
  let ratesPromise = null;

  priceElements.forEach((element) => {
    if (!element.dataset.basePriceText) {
      element.dataset.basePriceText = element.textContent.trim();
    }
  });

  function setStatus(message) {
    if (statusElement) statusElement.textContent = message;
  }

  function readRateCache() {
    try {
      const cached = JSON.parse(localStorage.getItem(RATE_CACHE_KEY) || "null");
      if (
        cached &&
        cached.rates &&
        typeof cached.rates.GBP === "number" &&
        typeof cached.rates.EUR === "number" &&
        typeof cached.rates.USD === "number" &&
        typeof cached.date === "string"
      ) {
        return cached;
      }
    } catch (error) {
      // Storage may be disabled; conversions can still use a live response.
    }
    return null;
  }

  async function loadRates() {
    if (rateBook && Date.now() - rateBook.fetchedAt < RATE_CACHE_TTL) {
      return rateBook;
    }

    if (ratesPromise) return ratesPromise;

    ratesPromise = (async () => {
      const response = await fetch(RATE_ENDPOINT, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("Reference exchange rates are currently unavailable.");
      }

      const records = await response.json();
      if (!Array.isArray(records)) {
        throw new Error("Unexpected exchange-rate response.");
      }

      const nextRates = { PLN: 1 };
      let rateDate = "";

      records.forEach((record) => {
        if (record && record.base === "PLN" && ["GBP", "EUR", "USD"].includes(record.quote)) {
          const value = Number(record.rate);
          if (Number.isFinite(value) && value > 0) {
            nextRates[record.quote] = value;
            rateDate = record.date || rateDate;
          }
        }
      });

      if (!nextRates.GBP || !nextRates.EUR || !nextRates.USD || !rateDate) {
        throw new Error("The exchange-rate response is incomplete.");
      }

      const freshBook = {
        base: "PLN",
        date: rateDate,
        rates: nextRates,
        fetchedAt: Date.now()
      };

      rateBook = freshBook;
      try {
        localStorage.setItem(RATE_CACHE_KEY, JSON.stringify(freshBook));
      } catch (error) {
        // The current page can use the fetched values even without local storage.
      }
      return freshBook;
    })();

    try {
      return await ratesPromise;
    } catch (error) {
      if (rateBook) return rateBook;
      throw error;
    } finally {
      ratesPromise = null;
    }
  }

  function parseAmount(token) {
    let compact = token.replace(/[\s\u00a0]/g, "");
    if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(compact)) {
      compact = compact.replace(/,/g, "");
    } else if (/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(compact)) {
      compact = compact.replace(/\./g, "").replace(",", ".");
    } else {
      compact = compact.replace(",", ".");
    }
    return Number(compact);
  }

  function formatMoney(amount, currency) {
    return new Intl.NumberFormat(pageLanguage, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(amount);
  }

  function renderPrices(currency, rates) {
    priceElements.forEach((element) => {
      const original = element.dataset.basePriceText || "";
      if (currency === "PLN") {
        element.textContent = original;
        return;
      }
      const rate = rates[currency];
      const converted = original
        .replace(/\bPLN\b/gi, "")
        .replace(/zł/gi, "")
        .replace(MONEY_TOKEN, (token) => {
          const amount = parseAmount(token);
          if (!Number.isFinite(amount)) return token;
          return formatMoney(amount * rate, currency);
        })
        .replace(/\s{2,}/g, " ")
        .replace(/\s+([/])/g, " $1")
        .trim();

      element.textContent = converted;
    });
  }

  function formatRateDate(date) {
    return rateFormatDate.format(new Date(date + "T00:00:00Z"));
  }

  async function applyCurrency(currency) {
    if (currency === "PLN") {
      renderPrices("PLN", { PLN: 1 });
      try {
        localStorage.setItem(STORAGE_KEY, "PLN");
      } catch (error) {
        // The selector still works when storage is disabled.
      }
      currencySelect.value = "PLN";
      setStatus(
        isPolish
          ? "Waluta bazowa: PLN. Wszystkie kwoty są netto; VAT doliczany jest zgodnie z przepisami."
          : "Base currency: PLN. All prices are net; VAT is added where applicable."
      );
      return;
    }

    setStatus(
      isPolish
        ? "Pobieranie aktualnych kursów referencyjnych…"
        : "Loading current reference exchange rates…"
    );

    try {
      const book = await loadRates();
      if (!book.rates[currency]) throw new Error("Selected currency is unavailable.");

      renderPrices(currency, book.rates);
      currencySelect.value = currency;
      try {
        localStorage.setItem(STORAGE_KEY, currency);
      } catch (error) {
        // The selector still works when storage is disabled.
      }

      const rateDate = formatRateDate(book.date);
      setStatus(
        isPolish
          ? "Przeliczenie orientacyjne · kurs referencyjny z " + rateDate + " · cena wiążąca zostanie określona w ofercie."
          : "Indicative conversion · reference rate dated " + rateDate + " · final prices are confirmed in a written proposal."
      );
    } catch (error) {
      currencySelect.value = "PLN";
      renderPrices("PLN", { PLN: 1 });
      try {
        localStorage.setItem(STORAGE_KEY, "PLN");
      } catch (storageError) {
        // Ignore unavailable storage.
      }
      setStatus(
        isPolish
          ? "Nie udało się pobrać kursów. Wyświetlam ceny bazowe w PLN."
          : "Exchange rates could not be loaded. Base PLN prices are shown."
      );
    }
  }

  let preferredCurrency = "PLN";
  try {
    const savedCurrency = localStorage.getItem(STORAGE_KEY);
    if (["PLN", "GBP", "EUR", "USD"].includes(savedCurrency)) {
      preferredCurrency = savedCurrency;
    }
  } catch (error) {
    // Default to PLN when local storage is unavailable.
  }

  currencySelect.value = preferredCurrency;
  currencySelect.addEventListener("change", () => {
    applyCurrency(currencySelect.value);
  });

  applyCurrency(preferredCurrency);
})();
