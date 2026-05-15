import { currentLang, translateCityName } from './i18n.js';

const FETCH_TIMEOUT = 8000;

async function fetchWithTimeout(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    const externalSignal = options.signal;
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(timeoutId);
        if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
        return response;
    } catch (err) {
        clearTimeout(timeoutId);
        if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
        if (err.name === 'AbortError') {
            if (externalSignal && externalSignal.aborted) {
                throw new DOMException('Aborted by user', 'AbortError');
            }
            throw new DOMException('Request timed out', 'TimeoutError');
        }
        throw err;
    }
}

function validateCityResult(r) {
    if (!r || typeof r.name !== 'string' || r.latitude == null || r.longitude == null) {
        throw new Error('Invalid geocoding result: missing required fields (name, lat, lon)');
    }
}

function validateWeatherData(data) {
    if (!data || !data.current || typeof data.current !== 'object') {
        throw new Error('Invalid weather response: missing current data');
    }
    const c = data.current;
    if (c.temperature_2m == null || c.weather_code == null || c.is_day == null
        || c.apparent_temperature == null || c.wind_speed_10m == null) {
        throw new Error('Invalid weather response: missing required current fields');
    }
}

export async function fetchCityCoords(cityName, signal) {
    const encodeText = encodeURIComponent(cityName);
    let url = "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeText + "&count=1&language=" + currentLang + "&format=json";

    let res = await fetchWithTimeout(url, { signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    let data = await res.json();

    if ((!data.results || data.results.length === 0) && currentLang === 'zh') {
        let searchName = encodeText;
        let translated = translateCityName(cityName);
        if (translated) { searchName = encodeURIComponent(translated); }
        if (searchName !== encodeText || translated) {
            let urlEn = "https://geocoding-api.open-meteo.com/v1/search?name=" + searchName + "&count=1&language=en&format=json";
            res = await fetchWithTimeout(urlEn, { signal });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            data = await res.json();
        }
    }

    // Validate the first result if present
    if (data.results && data.results.length > 0) {
        validateCityResult(data.results[0]);
    }

    return data;
}

export async function fetchWeatherData(lat, lon, signal) {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto";
    const res = await fetchWithTimeout(url, { signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    validateWeatherData(data);
    return data;
}
