const RECENT_KEY = 'weather_recent';
const FAV_KEY = 'weather_fav';
const TEMP_KEY = 'weather_temp_unit';
const MAX_RECENT = 5;

function sameCity(a, b) {
    return Math.abs(a.lat - b.lat) < 0.01 && Math.abs(a.lon - b.lon) < 0.01;
}

export function getRecentSearches() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; }
    catch { return []; }
}

export function addRecentSearch(city) {
    const list = getRecentSearches().filter(c => !sameCity(c, city));
    list.unshift({ name: city.name, country: city.country, admin: city.admin || '', lat: city.lat, lon: city.lon });
    if (list.length > MAX_RECENT) list.length = MAX_RECENT;
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
}

export function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
    catch { return []; }
}

export function addFavorite(city) {
    const list = getFavorites();
    if (list.some(c => sameCity(c, city))) return false;
    list.push({ name: city.name, country: city.country, admin: city.admin || '', lat: city.lat, lon: city.lon });
    localStorage.setItem(FAV_KEY, JSON.stringify(list));
    return true;
}

export function removeFavorite(city) {
    const list = getFavorites().filter(c => !sameCity(c, city));
    localStorage.setItem(FAV_KEY, JSON.stringify(list));
}

export function isFavorite(city) {
    return getFavorites().some(c => sameCity(c, city));
}

export function getTempUnit() {
    return localStorage.getItem(TEMP_KEY) || 'c';
}

export function setTempUnit(unit) {
    localStorage.setItem(TEMP_KEY, unit);
}
