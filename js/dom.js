import { t, setLanguage as i18nSetLanguage, updateStaticText, currentLang } from './i18n.js';
import { getWeatherInfo } from './weatherCodes.js';
import { fetchCityCoords, fetchWeatherData } from './api.js';
import { initSuggestions, closeSuggestions } from './suggestions.js';
import { applyWeatherTheme, stopWeatherEffects, initWeatherScene } from './effects.js';
import { getRecentSearches, addRecentSearch, getFavorites, addFavorite, removeFavorite, isFavorite, getTempUnit, setTempUnit } from './storage.js';

let _searchCtrl = null;
let _currentCity = null;       // { name, country, admin, lat, lon }
let _currentWeather = null;    // raw weather data from API

export function setLanguage(lang) {
    i18nSetLanguage(lang);
    // If we already have weather data, just re-render with new language
    if (_currentCity && _currentWeather) {
        renderWeatherResult(_currentWeather);
        document.getElementById('cityCard').style.display = '';
        renderLabelValueRows(document.getElementById('cityInfo'), [
            [t('name'), _currentCity.name],
            [t('region'), _currentCity.admin || t('na')],
            [t('country'), _currentCity.country || t('na')],
            [t('latitude'), _currentCity.lat],
            [t('longitude'), _currentCity.lon],
        ]);
        updateFavButton();
        renderRecentSearches();
        renderFavorites();
        return;
    }
    // Otherwise do a full search if there's text in the input
    const cityName = document.getElementById('city').value.trim();
    if (cityName) getInput();
}

function showError(key) {
    const box = document.getElementById('box');
    const span = document.createElement('span');
    span.style.color = 'rgba(255,200,180,0.95)';
    span.textContent = t(key);
    box.textContent = '';
    box.appendChild(span);
}

function setSearchingState(searching) {
    const btn = document.querySelector('.search-card button');
    const inp = document.getElementById('city');
    btn.disabled = searching;
    btn.textContent = t(searching ? 'searchingStatus' : 'searchButton');
    inp.disabled = searching;
}

function renderLabelValueRows(container, pairs) {
    container.textContent = '';
    pairs.forEach(([label, value]) => {
        const labelEl = document.createElement('span');
        labelEl.className = 'label';
        labelEl.textContent = label;
        container.appendChild(labelEl);
        container.appendChild(document.createTextNode(String(value)));
    });
}

// === Temperature conversion ===
function convertTemp(celsius) {
    if (getTempUnit() === 'f') return Math.round(celsius * 9 / 5 + 32);
    return Math.round(celsius);
}

function tempUnit() {
    return getTempUnit() === 'f' ? '°F' : '°C';
}

function windUnitLabel() {
    return 'km/h';
}

function formatTemp(celsius) {
    return convertTemp(celsius) + tempUnit();
}

// === Weather summary ===
function renderSummary(cityName, curr, weatherInfo) {
    const el = document.getElementById('weatherSummary');
    const template = t('summaryTemplate');
    const summary = template
        .replace('{city}', cityName)
        .replace('{temp}', formatTemp(curr.temperature_2m))
        .replace(/\{unit\}/g, '')
        .replace('{condition}', weatherInfo.condition)
        .replace('{feelsLike}', formatTemp(curr.apparent_temperature))
        .replace('{wind}', curr.wind_speed_10m + ' ' + windUnitLabel());
    el.textContent = summary;
}

// === Recent searches ===
function renderRecentSearches() {
    const list = getRecentSearches();
    const section = document.getElementById('recentSection');
    const chips = document.getElementById('recentChips');
    chips.textContent = '';
    if (!list.length) {
        section.style.display = 'none';
        updateQuickListsVisibility();
        return;
    }
    section.style.display = '';
    list.forEach(c => {
        const chip = document.createElement('span');
        chip.className = 'quick-chip';
        chip.textContent = c.name + (c.admin ? ', ' + c.admin : '') + (c.country ? ' · ' + c.country : '');
        chip.addEventListener('click', () => searchByCoords(c));
        chips.appendChild(chip);
    });
    updateQuickListsVisibility();
}

// === Favorites ===
function renderFavorites() {
    const list = getFavorites();
    const section = document.getElementById('favSection');
    const chips = document.getElementById('favChips');
    chips.textContent = '';
    if (!list.length) {
        section.style.display = 'none';
        updateQuickListsVisibility();
        return;
    }
    section.style.display = '';
    list.forEach(c => {
        const chip = document.createElement('span');
        chip.className = 'quick-chip';
        chip.textContent = c.name + (c.admin ? ', ' + c.admin : '') + (c.country ? ' · ' + c.country : '');
        chip.addEventListener('click', () => searchByCoords(c));
        chips.appendChild(chip);
    });
    updateQuickListsVisibility();
}

function updateQuickListsVisibility() {
    const el = document.getElementById('quickLists');
    const hasRecent = getRecentSearches().length > 0;
    const hasFav = getFavorites().length > 0;
    el.style.display = (hasRecent || hasFav) ? '' : 'none';
}

let _favHandlerBound = false;

function updateFavButton() {
    const btn = document.getElementById('favBtn');
    if (!_currentCity) { btn.style.display = 'none'; return; }
    btn.style.display = '';
    const saved = isFavorite(_currentCity);
    btn.textContent = t(saved ? 'removeFav' : 'addFav');
    btn.classList.toggle('saved', saved);

    if (!_favHandlerBound) {
        _favHandlerBound = true;
        btn.addEventListener('click', () => {
            const s = isFavorite(_currentCity);
            if (s) { removeFavorite(_currentCity); }
            else { addFavorite(_currentCity); }
            renderFavorites();
            updateFavButton();
        });
    }
}

// === Search by stored coordinates (skip geocoding) ===
async function searchByCoords(city) {
    stopWeatherEffects();
    closeSuggestions();
    document.getElementById('box').textContent = '';
    document.getElementById('cityInfo').textContent = '';
    document.getElementById('weather').textContent = '';
    document.getElementById('weatherIcon').textContent = '';
    document.getElementById('cityCard').style.display = 'none';
    document.getElementById('weatherCard').style.display = 'none';

    setSearchingState(true);
    document.getElementById('box').textContent = t('searching') + city.name;

    _currentCity = city;
    if (_searchCtrl) { _searchCtrl.abort(); _searchCtrl = null; }
    _searchCtrl = new AbortController();
    const signal = _searchCtrl.signal;

    try {
        const data1 = await fetchWeatherData(city.lat, city.lon, signal);
        _currentWeather = data1;

        document.getElementById('cityCard').style.display = '';
        renderLabelValueRows(document.getElementById('cityInfo'), [
            [t('name'), city.name],
            [t('region'), city.admin || t('na')],
            [t('country'), city.country || t('na')],
            [t('latitude'), city.lat],
            [t('longitude'), city.lon],
        ]);

        renderWeatherResult(data1);
        applyWeatherTheme(data1.current.weather_code, data1.current.is_day);
        addRecentSearch(city);
        renderRecentSearches();
        updateFavButton();
        setSearchingState(false);
        _searchCtrl = null;
    } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.name === 'TimeoutError' || (err.message && err.message.startsWith('HTTP'))) {
            showError(err.message.startsWith('HTTP') ? 'apiError' : 'timeoutError');
        } else if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
            showError('networkError');
        } else {
            showError('unknownError');
        }
        setSearchingState(false);
        _searchCtrl = null;
    }
}

// === Main search flow ===
async function getInput() {
    if (_searchCtrl) { _searchCtrl.abort(); _searchCtrl = null; }
    _searchCtrl = new AbortController();
    const signal = _searchCtrl.signal;

    stopWeatherEffects();
    closeSuggestions();

    document.getElementById('box').textContent = '';
    document.getElementById('cityInfo').textContent = '';
    document.getElementById('weather').textContent = '';
    document.getElementById('weatherIcon').textContent = '';
    document.getElementById('weatherSummary').textContent = '';
    document.getElementById('cityCard').style.display = 'none';
    document.getElementById('weatherCard').style.display = 'none';

    let text = document.getElementById('city').value;
    text = text.trim().replace(/\s+/g, ' ');

    if (text === "") {
        document.getElementById('box').textContent = t('enterCity');
        _searchCtrl = null;
        return;
    }

    setSearchingState(true);
    document.getElementById('box').textContent = t('searching') + text;

    try {
        let data = await fetchCityCoords(text, signal);

        if (!data.results || data.results.length === 0) {
            document.getElementById('cityCard').style.display = 'none';
            document.getElementById('weatherCard').style.display = 'none';
            document.getElementById('box').textContent = t('cityNotFound');
            setSearchingState(false);
            _searchCtrl = null;
            return;
        }

        const result = data.results[0];
        _currentCity = {
            name: result.name,
            country: result.country || '',
            admin: result.admin1 || '',
            lat: result.latitude,
            lon: result.longitude
        };

        const admin = result.admin1 || t('na');

        document.getElementById('cityCard').style.display = '';
        renderLabelValueRows(document.getElementById('cityInfo'), [
            [t('name'), result.name],
            [t('region'), admin],
            [t('country'), result.country || t('na')],
            [t('latitude'), result.latitude],
            [t('longitude'), result.longitude],
        ]);

        let data1 = await fetchWeatherData(result.latitude, result.longitude, signal);
        _currentWeather = data1;
        renderWeatherResult(data1);

        // Save to recent searches
        addRecentSearch(_currentCity);
        renderRecentSearches();
        updateFavButton();

        applyWeatherTheme(data1.current.weather_code, data1.current.is_day);
        setSearchingState(false);
        _searchCtrl = null;
    } catch (err) {
        if (err.name === 'AbortError') {
            return; // Cancelled by new search — don't touch UI state
        }
        if (err.name === 'TimeoutError') {
            showError('timeoutError');
        } else if (err.message && (err.message.startsWith('HTTP') || err.message.startsWith('Invalid'))) {
            showError('apiError');
        } else if (err.name === 'TypeError' || (err.message && err.message === 'Failed to fetch')) {
            showError('networkError');
        } else {
            showError('unknownError');
        }
        document.getElementById('cityCard').style.display = 'none';
        document.getElementById('weatherCard').style.display = 'none';
        setSearchingState(false);
        _searchCtrl = null;
    }
}

function renderWeatherResult(data1) {
    const curr = data1.current;
    const weatherInfo = getWeatherInfo(curr.weather_code);

    const day = curr.is_day ? t('day') : t('night');

    document.getElementById('weatherIcon').textContent = weatherInfo.emoji;
    document.getElementById('weatherCard').style.display = '';
    renderLabelValueRows(document.getElementById('weather'), [
        [t('temperature'), formatTemp(curr.temperature_2m)],
        [t('feelsLike'), formatTemp(curr.apparent_temperature)],
        [t('condition'), weatherInfo.condition],
        [t('category'), weatherInfo.category],
        [t('reminder'), weatherInfo.reminder],
        [t('dayNight'), day],
        [t('windSpeed'), curr.wind_speed_10m + ' ' + windUnitLabel()],
    ]);

    renderSummary(_currentCity ? _currentCity.name : '', curr, weatherInfo);
}

export function initApp() {
    updateStaticText();
    document.getElementById('langSelect').value = currentLang;

    // °C/°F toggle
    const tempBtn = document.getElementById('tempToggle');
    tempBtn.textContent = getTempUnit() === 'f' ? '°F' : '°C';
    tempBtn.addEventListener('click', () => {
        const next = getTempUnit() === 'c' ? 'f' : 'c';
        setTempUnit(next);
        tempBtn.textContent = next === 'f' ? '°F' : '°C';
        // Re-render weather if data is cached
        if (_currentWeather) renderWeatherResult(_currentWeather);
    });

    document.getElementById('langSelect').addEventListener('change', function () {
        setLanguage(this.value);
    });

    document.querySelector('.search-card button').addEventListener('click', getInput);

    // initSuggestions must run BEFORE the Enter listener below:
    // suggestions.js binds its own keydown first, calls preventDefault() on selected items,
    // so our handler sees e.defaultPrevented === true and skips.
    initSuggestions(searchByCoords);

    document.getElementById('city').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.defaultPrevented) {
            getInput();
        }
    });

    renderRecentSearches();
    renderFavorites();

    // Ensure correct initial visibility
    updateQuickListsVisibility();

    const hour = new Date().getHours();
    const isDay = hour >= 6 && hour < 18;
    initWeatherScene(isDay ? 'clear-day' : 'clear-night');
}
