import { currentLang } from './i18n.js';

let suggestIdx = -1, suggestData = [], suggestTimer = null, suggestAbort = null, _suppressSuggest = false;
let _onDirectSearch = null;

export function initSuggestions(onDirectSearch) {
    _onDirectSearch = onDirectSearch;
    const inp = document.getElementById('city');
    const list = document.getElementById('suggestions');

    inp.addEventListener('input', () => {
        if (_suppressSuggest) return;
        const q = inp.value.trim();
        if (!q || q.length < 1) { closeSuggestions(); return; }
        clearTimeout(suggestTimer);
        suggestTimer = setTimeout(() => fetchSuggestions(q), 250);
    });

    inp.addEventListener('keydown', (e) => {
        const items = list.querySelectorAll('li');
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!items.length) return;
            suggestIdx = (suggestIdx + 1) % items.length;
            updateActive(items);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!items.length) return;
            suggestIdx = (suggestIdx - 1 + items.length) % items.length;
            updateActive(items);
        } else if (e.key === 'Tab' && suggestIdx >= 0 && suggestData[suggestIdx]) {
            e.preventDefault();
            fillInputFromIdx(suggestIdx);
        } else if (e.key === 'Enter') {
            if (list.classList.contains('show') && suggestIdx >= 0 && suggestData[suggestIdx]) {
                e.preventDefault();
                searchBySuggestion(suggestIdx);
            }
            // When no suggestion selected, let Enter bubble — dom.js handles it
        } else if (e.key === 'Escape') {
            closeSuggestions();
        }
    });

    document.addEventListener('click', (e) => {
        if (!inp.contains(e.target) && !list.contains(e.target)) closeSuggestions();
    });
}

function fillInputFromIdx(idx) {
    const inp = document.getElementById('city');
    _suppressSuggest = true;
    inp.value = suggestData[idx].name
        + (suggestData[idx].country ? ', ' + suggestData[idx].country : '');
    closeSuggestions();
    setTimeout(() => { _suppressSuggest = false; }, 300);
}

function searchBySuggestion(idx) {
    const r = suggestData[idx];
    const city = {
        name: r.name,
        country: r.country || '',
        admin: r.admin1 || '',
        lat: r.latitude,
        lon: r.longitude
    };
    const inp = document.getElementById('city');
    _suppressSuggest = true;
    inp.value = city.name + (city.country ? ', ' + city.country : '');
    closeSuggestions();
    if (_onDirectSearch) _onDirectSearch(city);
    setTimeout(() => { _suppressSuggest = false; }, 300);
}

function updateActive(items) {
    items.forEach((li, i) => li.classList.toggle('active', i === suggestIdx));
    if (suggestIdx >= 0 && items[suggestIdx]) {
        items[suggestIdx].scrollIntoView({ block: 'nearest' });
    }
}

async function fetchSuggestions(query) {
    if (suggestAbort) suggestAbort.abort();
    const controller = new AbortController();
    suggestAbort = controller;
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
        const res = await fetch(
            'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(query)
            + '&count=8&language=' + currentLang + '&format=json',
            { signal: controller.signal }
        );
        clearTimeout(timeoutId);
        if (!res.ok) { closeSuggestions(); return; }
        const data = await res.json();
        if (!data.results) { closeSuggestions(); return; }
        suggestData = data.results;
        renderSuggestions();
    } catch (err) {
        clearTimeout(timeoutId);
        if (err.name !== 'AbortError') { closeSuggestions(); }
    }
}

function renderSuggestions() {
    const list = document.getElementById('suggestions');
    list.textContent = '';
    if (!suggestData.length) { closeSuggestions(); return; }
    suggestIdx = -1;

    suggestData.forEach((r, i) => {
        const li = document.createElement('li');
        li.setAttribute('data-i', i);

        const nameSpan = document.createElement('span');
        nameSpan.className = 'city-name';
        const nameText = r.name + (r.admin1 ? ', ' + r.admin1 : '');
        nameSpan.textContent = nameText;

        const metaSpan = document.createElement('span');
        metaSpan.className = 'city-meta';
        const country = r.country || '';
        metaSpan.textContent = (country ? country + ' ' : '') + '(' + r.latitude.toFixed(2) + ', ' + r.longitude.toFixed(2) + ')';

        li.appendChild(nameSpan);
        li.appendChild(metaSpan);

        li.addEventListener('mousedown', (e) => {
            e.preventDefault();
            searchBySuggestion(i);
        });

        list.appendChild(li);
    });

    list.classList.add('show');
}

export function closeSuggestions() {
    const list = document.getElementById('suggestions');
    list.classList.remove('show');
    list.textContent = '';
    suggestIdx = -1;
    suggestData = [];
}
