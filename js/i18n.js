// === State ===
export let currentLang = localStorage.getItem('weatherLang') || 'en';

// === Translations ===
const translations = {
    en: {
        title: "Weather App",
        searchPlaceholder: "Enter city name...",
        searchButton: "Search",
        locationHeading: "Location",
        weatherHeading: "Weather",
        enterCity: "Please enter a city name.",
        searching: "You are searching for ",
        searchingStatus: "Searching...",
        cityNotFound: "City not found.",
        name: "Name",
        region: "Region",
        country: "Country",
        latitude: "Latitude",
        longitude: "Longitude",
        temperature: "Temperature",
        feelsLike: "Feels like",
        condition: "Condition",
        category: "Category",
        reminder: "Reminder",
        dayNight: "Day/Night",
        windSpeed: "Wind speed",
        day: "Day",
        night: "Night",
        na: "N/A",
        requestFailed: "Request failed",
        networkError: "Network error. Please check your connection and try again.",
        timeoutError: "Request timed out. The server may be slow — please try again.",
        apiError: "Server error. Please try again later.",
        unknownError: "Something went wrong. Please try again.",
        recentTitle: "Recent",
        favoritesTitle: "Favorites",
        addFav: "Save",
        removeFav: "Saved",
        summaryTemplate: "{city} is currently {temp}{unit}, {condition}, feels like {feelsLike}{unit}, wind {wind}.",
        weatherCodes: {
            0: { condition: "Clear sky", category: "No precipitation", reminder: "Weather looks clear. Good time for outdoor activities.", emoji: "☀️" },
            1: { condition: "Mainly clear", category: "No precipitation", reminder: "Mostly clear weather. No special warning.", emoji: "🌤️" },
            2: { condition: "Partly cloudy", category: "No precipitation", reminder: "Partly cloudy. Weather is generally stable.", emoji: "⛅" },
            3: { condition: "Overcast", category: "No precipitation", reminder: "Cloudy sky. You may want to check later updates.", emoji: "☁️" },
            45: { condition: "Fog", category: "Fog", reminder: "Visibility may be low. Be careful when driving or cycling.", emoji: "🌫️" },
            48: { condition: "Depositing rime fog", category: "Freezing fog", reminder: "Freezing fog may make roads slippery. Travel carefully.", emoji: "🌫️" },
            51: { condition: "Light drizzle", category: "Drizzle", reminder: "Light drizzle. You may want to carry an umbrella.", emoji: "🌦️" },
            53: { condition: "Moderate drizzle", category: "Drizzle", reminder: "Moderate drizzle. Roads may become wet and slippery.", emoji: "🌦️" },
            55: { condition: "Dense drizzle", category: "Drizzle", reminder: "Dense drizzle. Carry an umbrella and watch for slippery roads.", emoji: "🌧️" },
            56: { condition: "Light freezing drizzle", category: "Freezing drizzle", reminder: "Freezing drizzle may create icy surfaces. Be careful outside.", emoji: "🌧️❄️" },
            57: { condition: "Dense freezing drizzle", category: "Freezing drizzle", reminder: "Danger of icy roads and sidewalks. Avoid unnecessary travel.", emoji: "🌧️❄️" },
            61: { condition: "Slight rain", category: "Rain", reminder: "Light rain. Carry an umbrella.", emoji: "🌦️" },
            63: { condition: "Moderate rain", category: "Rain", reminder: "Moderate rain. Roads may be wet; drive carefully.", emoji: "🌧️" },
            65: { condition: "Heavy rain", category: "Heavy rain", reminder: "Heavy rain. Avoid low-lying areas and watch for flooding.", emoji: "🌧️" },
            66: { condition: "Light freezing rain", category: "Freezing rain", reminder: "Freezing rain can make roads icy. Travel with caution.", emoji: "🌧️❄️" },
            67: { condition: "Heavy freezing rain", category: "Freezing rain", reminder: "High risk of ice. Avoid driving if possible.", emoji: "🌧️❄️" },
            71: { condition: "Slight snowfall", category: "Snow", reminder: "Light snow. Roads may become slippery.", emoji: "🌨️" },
            73: { condition: "Moderate snowfall", category: "Snow", reminder: "Moderate snow. Keep warm and be careful on roads.", emoji: "🌨️" },
            75: { condition: "Heavy snowfall", category: "Heavy snow", reminder: "Heavy snow. Travel may be difficult. Check local warnings.", emoji: "❄️" },
            77: { condition: "Snow grains", category: "Snow", reminder: "Snow grains may reduce visibility slightly.", emoji: "🌨️" },
            80: { condition: "Slight rain showers", category: "Rain showers", reminder: "Brief rain showers possible. Carry an umbrella.", emoji: "🌦️" },
            81: { condition: "Moderate rain showers", category: "Rain showers", reminder: "Rain showers may come and go quickly. Be prepared.", emoji: "🌧️" },
            82: { condition: "Violent rain showers", category: "Severe rain showers", reminder: "Strong rain showers. Avoid outdoor activities if possible.", emoji: "⛈️" },
            85: { condition: "Slight snow showers", category: "Snow showers", reminder: "Light snow showers. Roads may become slippery.", emoji: "🌨️" },
            86: { condition: "Heavy snow showers", category: "Heavy snow showers", reminder: "Heavy snow showers. Travel carefully and keep warm.", emoji: "❄️" },
            95: { condition: "Thunderstorm", category: "Thunderstorm", reminder: "Thunderstorm risk. Stay indoors and avoid open areas.", emoji: "⛈️" },
            96: { condition: "Thunderstorm with slight hail", category: "Thunderstorm with hail", reminder: "Thunderstorm with hail. Stay indoors and protect vehicles if possible.", emoji: "⛈️" },
            99: { condition: "Thunderstorm with heavy hail", category: "Severe thunderstorm with hail", reminder: "Severe storm risk. Stay indoors and avoid travel.", emoji: "⛈️" },
            range_0_9: { condition: "No precipitation", category: "No precipitation", reminder: "No precipitation is reported. Weather is generally calm.", emoji: "🌤️" },
            range_10_19: { condition: "Mist, fog, lightning, or precipitation in sight", category: "Visibility or nearby weather", reminder: "Visibility may be reduced, or bad weather may be nearby. Stay alert.", emoji: "🌫️" },
            range_20_29: { condition: "Recent precipitation, now stopped", category: "Past precipitation", reminder: "Rain or snow may have stopped, but roads may still be wet or slippery.", emoji: "🌥️" },
            range_30_39: { condition: "Duststorm, sandstorm, or blowing snow", category: "Reduced visibility", reminder: "Visibility may be poor. Avoid unnecessary outdoor travel.", emoji: "🌪️" },
            range_40_49: { condition: "Fog or ice fog", category: "Fog", reminder: "Low visibility possible. Drive slowly and carefully.", emoji: "🌫️" },
            range_50_59: { condition: "Drizzle", category: "Drizzle", reminder: "Drizzle may make roads slippery. Carry an umbrella.", emoji: "🌦️" },
            range_60_69: { condition: "Rain", category: "Rain", reminder: "Rainy weather. Carry an umbrella and watch road conditions.", emoji: "🌧️" },
            range_70_79: { condition: "Snow or ice precipitation", category: "Snow or ice", reminder: "Snow or ice may affect travel. Keep warm and move carefully.", emoji: "❄️" },
            range_80_89: { condition: "Showers", category: "Showers", reminder: "Showers may start and stop suddenly. Be prepared.", emoji: "🌧️" },
            range_90_99: { condition: "Thunderstorm or severe weather", category: "Severe weather", reminder: "Severe weather possible. Stay indoors and check local warnings.", emoji: "⛈️" },
            unknown: { condition: "Unknown weather", category: "Unknown", reminder: "Weather code is not recognized. Please check another weather source.", emoji: "❓" }
        }
    },
    zh: {
        title: "天气查询",
        searchPlaceholder: "请输入城市名称...",
        searchButton: "搜索",
        locationHeading: "位置信息",
        weatherHeading: "天气信息",
        enterCity: "请输入城市名称。",
        searching: "正在搜索：",
        cityNotFound: "未找到该城市。",
        name: "名称",
        region: "地区",
        country: "国家",
        latitude: "纬度",
        longitude: "经度",
        temperature: "温度",
        feelsLike: "体感温度",
        condition: "天气状况",
        category: "天气类别",
        reminder: "温馨提示",
        dayNight: "白天/夜间",
        windSpeed: "风速",
        day: "白天",
        night: "夜间",
        na: "无",
        requestFailed: "请求失败",
        networkError: "网络错误，请检查网络连接后重试。",
        timeoutError: "请求超时，服务器响应较慢，请稍后重试。",
        apiError: "服务器错误，请稍后重试。",
        unknownError: "发生未知错误，请重试。",
        searchingStatus: "查询中...",
        recentTitle: "最近搜索",
        favoritesTitle: "收藏城市",
        addFav: "收藏",
        removeFav: "已收藏",
        summaryTemplate: "{city}当前{temp}{unit}，{condition}，体感{feelsLike}{unit}，风速{wind}。",
        weatherCodes: {
            0: { condition: "晴天", category: "无降水", reminder: "天气晴朗，适合户外活动。", emoji: "☀️" },
            1: { condition: "大部晴朗", category: "无降水", reminder: "大部晴朗，无需特别预警。", emoji: "🌤️" },
            2: { condition: "多云", category: "无降水", reminder: "多云天气，总体稳定。", emoji: "⛅" },
            3: { condition: "阴天", category: "无降水", reminder: "阴天，建议关注后续天气变化。", emoji: "☁️" },
            45: { condition: "雾", category: "雾", reminder: "能见度较低，驾车或骑行时请小心。", emoji: "🌫️" },
            48: { condition: "雾凇", category: "冰雾", reminder: "冰雾可能导致路面湿滑，出行请小心。", emoji: "🌫️" },
            51: { condition: "小毛毛雨", category: "毛毛雨", reminder: "小毛毛雨，建议携带雨伞。", emoji: "🌦️" },
            53: { condition: "中等毛毛雨", category: "毛毛雨", reminder: "中等毛毛雨，路面可能湿滑。", emoji: "🌦️" },
            55: { condition: "大毛毛雨", category: "毛毛雨", reminder: "大毛毛雨，请携带雨伞，注意路面湿滑。", emoji: "🌧️" },
            56: { condition: "小冻毛毛雨", category: "冻毛毛雨", reminder: "冻毛毛雨可能导致路面结冰，外出请小心。", emoji: "🌧️❄️" },
            57: { condition: "大冻毛毛雨", category: "冻毛毛雨", reminder: "道路和人行道有结冰风险，请尽量避免不必要的出行。", emoji: "🌧️❄️" },
            61: { condition: "小雨", category: "雨", reminder: "小雨，请携带雨伞。", emoji: "🌦️" },
            63: { condition: "中雨", category: "雨", reminder: "中雨，路面可能湿滑，请谨慎驾驶。", emoji: "🌧️" },
            65: { condition: "大雨", category: "大雨", reminder: "大雨，请避免前往低洼地区，注意防洪。", emoji: "🌧️" },
            66: { condition: "小冻雨", category: "冻雨", reminder: "冻雨可能导致路面结冰，出行请小心。", emoji: "🌧️❄️" },
            67: { condition: "大冻雨", category: "冻雨", reminder: "结冰风险较高，请尽量避免驾车。", emoji: "🌧️❄️" },
            71: { condition: "小雪", category: "雪", reminder: "小雪，路面可能变滑。", emoji: "🌨️" },
            73: { condition: "中雪", category: "雪", reminder: "中雪，请注意保暖，小心路滑。", emoji: "🌨️" },
            75: { condition: "大雪", category: "大雪", reminder: "大雪，出行可能受阻，请关注当地预警。", emoji: "❄️" },
            77: { condition: "雪粒", category: "雪", reminder: "雪粒可能略微降低能见度。", emoji: "🌨️" },
            80: { condition: "小阵雨", category: "阵雨", reminder: "可能有短时阵雨，请携带雨伞。", emoji: "🌦️" },
            81: { condition: "中等阵雨", category: "阵雨", reminder: "阵雨可能来得快去得也快，请做好准备。", emoji: "🌧️" },
            82: { condition: "强阵雨", category: "强阵雨", reminder: "强阵雨，请尽量避免户外活动。", emoji: "⛈️" },
            85: { condition: "小阵雪", category: "阵雪", reminder: "小阵雪，路面可能变滑。", emoji: "🌨️" },
            86: { condition: "大阵雪", category: "大阵雪", reminder: "大阵雪，出行请小心，注意保暖。", emoji: "❄️" },
            95: { condition: "雷暴", category: "雷暴", reminder: "有雷暴风险，请留在室内，远离空旷地带。", emoji: "⛈️" },
            96: { condition: "雷暴伴小冰雹", category: "雷暴伴冰雹", reminder: "雷暴伴冰雹，请留在室内，尽量保护好车辆。", emoji: "⛈️" },
            99: { condition: "雷暴伴大冰雹", category: "强雷暴伴冰雹", reminder: "强风暴风险，请留在室内，避免出行。", emoji: "⛈️" },
            range_0_9: { condition: "无降水", category: "无降水", reminder: "无降水报告，天气总体平稳。", emoji: "🌤️" },
            range_10_19: { condition: "薄雾、雾、闪电或远处有降水", category: "能见度或附近天气", reminder: "能见度可能降低，或附近有恶劣天气，请保持警惕。", emoji: "🌫️" },
            range_20_29: { condition: "近期有降水，现已停止", category: "过往降水", reminder: "雨雪可能已停，但路面可能仍然湿滑。", emoji: "🌥️" },
            range_30_39: { condition: "沙尘暴或吹雪", category: "能见度降低", reminder: "能见度可能较差，请避免不必要的户外出行。", emoji: "🌪️" },
            range_40_49: { condition: "雾或冰雾", category: "雾", reminder: "能见度可能较低，请减速慢行，小心驾驶。", emoji: "🌫️" },
            range_50_59: { condition: "毛毛雨", category: "毛毛雨", reminder: "毛毛雨可能导致路面湿滑，请携带雨伞。", emoji: "🌦️" },
            range_60_69: { condition: "雨", category: "雨", reminder: "雨天，请携带雨伞，注意路况。", emoji: "🌧️" },
            range_70_79: { condition: "雪或冰降水", category: "雪或冰", reminder: "雪或冰可能影响出行，请注意保暖，小心行走。", emoji: "❄️" },
            range_80_89: { condition: "阵雨", category: "阵雨", reminder: "阵雨可能突然来去，请做好准备。", emoji: "🌧️" },
            range_90_99: { condition: "雷暴或恶劣天气", category: "恶劣天气", reminder: "可能有恶劣天气，请留在室内，关注当地预警。", emoji: "⛈️" },
            unknown: { condition: "未知天气", category: "未知", reminder: "无法识别该天气代码，请参考其他天气来源。", emoji: "❓" }
        }
    }
};

// Chinese city name → English search term mapping
const zhCityMap = {
    "纽约": "New York", "纽约市": "New York",
    "伦敦": "London",
    "巴黎": "Paris",
    "东京": "Tokyo",
    "首尔": "Seoul", "漢城": "Seoul",
    "悉尼": "Sydney", "雪梨": "Sydney",
    "莫斯科": "Moscow",
    "柏林": "Berlin",
    "罗马": "Rome", "羅馬": "Rome",
    "马德里": "Madrid", "馬德里": "Madrid",
    "多伦多": "Toronto", "多倫多": "Toronto",
    "洛杉矶": "Los Angeles", "洛杉磯": "Los Angeles",
    "芝加哥": "Chicago",
    "旧金山": "San Francisco", "三藩市": "San Francisco", "舊金山": "San Francisco",
    "华盛顿": "Washington D.C.", "華盛頓": "Washington D.C.",
    "波士顿": "Boston", "波士頓": "Boston",
    "西雅图": "Seattle", "西雅圖": "Seattle",
    "新加坡": "Singapore",
    "曼谷": "Bangkok",
    "迪拜": "Dubai", "杜拜": "Dubai",
    "米兰": "Milan", "米蘭": "Milan",
    "威尼斯": "Venice",
    "巴塞罗那": "Barcelona", "巴塞隆納": "Barcelona",
    "阿姆斯特丹": "Amsterdam",
    "布拉格": "Prague",
    "维也纳": "Vienna", "維也納": "Vienna",
    "布达佩斯": "Budapest", "布達佩斯": "Budapest",
    "华沙": "Warsaw", "華沙": "Warsaw",
    "伊斯坦布尔": "Istanbul", "伊斯坦堡": "Istanbul",
    "开罗": "Cairo", "開羅": "Cairo",
    "孟买": "Mumbai", "孟買": "Mumbai",
    "新德里": "New Delhi",
    "雅加达": "Jakarta", "雅加達": "Jakarta",
    "吉隆坡": "Kuala Lumpur",
    "马尼拉": "Manila", "馬尼拉": "Manila",
    "河内": "Hanoi", "河內": "Hanoi",
    "胡志明市": "Ho Chi Minh City",
    "圣保罗": "Sao Paulo", "聖保羅": "Sao Paulo",
    "里约热内卢": "Rio de Janeiro", "里約熱內盧": "Rio de Janeiro",
    "布宜诺斯艾利斯": "Buenos Aires", "布宜諾斯艾利斯": "Buenos Aires",
    "墨西哥城": "Mexico City",
    "迈阿密": "Miami", "邁阿密": "Miami",
    "拉斯维加斯": "Las Vegas", "拉斯維加斯": "Las Vegas",
    "温哥华": "Vancouver", "溫哥華": "Vancouver",
    "蒙特利尔": "Montreal", "蒙特利爾": "Montreal",
    "墨尔本": "Melbourne", "墨爾本": "Melbourne",
    "里斯本": "Lisbon",
    "雅典": "Athens",
    "奥斯陆": "Oslo", "奧斯陸": "Oslo",
    "斯德哥尔摩": "Stockholm", "斯德哥爾摩": "Stockholm",
    "哥本哈根": "Copenhagen",
};

// === Helpers ===
export function t(key) {
    return translations[currentLang][key] || translations['en'][key] || key;
}

export function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('weatherLang', lang);
    updateStaticText();
}

export function updateStaticText() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (el.tagName === 'INPUT') {
            el.placeholder = t(key);
        } else {
            el.textContent = t(key);
        }
    });
    document.title = t('title');
}

export function translateCityName(text) {
    if (zhCityMap[text]) return zhCityMap[text];
    return null;
}

export function getTranslations() {
    return translations;
}
