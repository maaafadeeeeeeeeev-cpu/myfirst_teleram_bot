import TelegramBot from 'node-telegram-bot-api';
import moment from 'moment-timezone';
import axios from 'axios';

const token = '8654681057:AAFga_OLnS1owOZtK-1pQpoUUOg_wXdpDSA';

const bot = new TelegramBot(token, {
    polling: true
});


const cities = {
    'Ташкент': {
        timezone: 'Asia/Tashkent',
        lat: 41.31,
        lon: 69.24
    },

    'Москва': {
        timezone: 'Europe/Moscow',
        lat: 55.75,
        lon: 37.61
    },

    'Лондон': {
        timezone: 'Europe/London',
        lat: 51.50,
        lon: -0.12
    },

    'Токио': {
        timezone: 'Asia/Tokyo',
        lat: 35.68,
        lon: 139.69
    }
};

function weatherEmoji(code) {
    if (code === 0) return '☀️ Ясно';
    if (code <= 3) return '⛅ Облачно';
    if (code <= 48) return '🌫 Туман';
    if (code <= 67) return '🌧 Дождь';
    if (code <= 77) return '❄️ Снег';
    if (code <= 99) return '⛈ Гроза';

    return '🌍 Неизвестно';
}

async function getWeather(lat, lon) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

    const response = await axios.get(url);

    return {
        temp: response.data.current_weather.temperature,
        code: response.data.current_weather.weathercode
    };
}

bot.onText(/\/start/, (msg) => {

    bot.sendMessage(
        msg.chat.id,
        'Выбери город 👇',
        {
            reply_markup: {
                keyboard: [
                    ['Ташкент', 'Москва'],
                    ['Лондон', 'Токио']
                ],
                resize_keyboard: true
            }
        }
    );
});

bot.on('message', async (msg) => {

    const city = msg.text;

    if (!cities[city]) return;

    const info = cities[city];

    const time = moment()
        .tz(info.timezone)
        .format('HH:mm:ss');

    try {

        const weather = await getWeather(
            info.lat,
            info.lon
        );

        const weatherText =
            weatherEmoji(weather.code);

        bot.sendMessage(
            msg.chat.id,

            `🌍 ${city}

🕒 Время: ${time}

🌡 Температура: ${weather.temp}°C

${weatherText}`
        );

    } catch (error) {

        bot.sendMessage(
            msg.chat.id,
            'Ошибка получения погоды 😢'
        );
    }
});


