import { currentLang, getTranslations } from './i18n.js';

export function getWeatherInfo(code) {
    code = Number(code);
    const wc = getTranslations()[currentLang].weatherCodes;
    if (wc[code]) return wc[code];
    const ranges = [
        [0, 9], [10, 19], [20, 29], [30, 39], [40, 49],
        [50, 59], [60, 69], [70, 79], [80, 89], [90, 99]
    ];
    for (const [min, max] of ranges) {
        if (code >= min && code <= max) {
            return wc['range_' + min + '_' + max];
        }
    }
    return wc['unknown'];
}
