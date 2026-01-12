const dotenv = require('dotenv');
dotenv.config();

const TelegramBot = require('node-telegram-bot-api');
const ytdlp = require('yt-dlp-exec');
const path = require('path');
const fs = require('fs');
const isValidUrl = require('./utils/isValidUrl');
const extractInstagramUrl = require('./utils/extractInstagramUlr');

const BOT_TOKEN = process.env.BOT_TOKEN;
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

const DOWNLOAD_DIR = path.join(__dirname, 'downloads');
if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR);

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;

    if (!isValidUrl(text)) {
        return bot.sendMessage(chatId, "Siz to'g'ri link yubormadingiz")
    }

    let instaUrl = extractInstagramUrl(text);
    if (!instaUrl) return bot.sendMessage(chatId, 'Bu instagram reels url emas!')

    if (!text || !text.includes('instagram.com')) {
        return bot.sendMessage(chatId, 'Iltimos, Instagram video link yuboring.');
    }

    const baseName = `insta_${Date.now()}`;
    const outputTemplate = path.join(DOWNLOAD_DIR, `${baseName}.%(ext)s`);

    try {
        const loadingMsg = await bot.sendMessage(chatId, 'Video yuklab olinmoqda🚀');

        await ytdlp(text, {
            output: outputTemplate,
            format: 'mp4',
        });

        const files = fs.readdirSync(DOWNLOAD_DIR);
        const videoFile = files.find(f => f.startsWith(baseName));

        if (!videoFile) {
            throw new Error('Video topilmadi.');
        }

        const videoPath = path.join(DOWNLOAD_DIR, videoFile);

        await bot.sendVideo(chatId, videoPath, {
            filename: videoFile,
            contentType: 'video/mp4',
            caption: 'Bu video Instagramdan yuklandi!'
        });

        await bot.deleteMessage(chatId, loadingMsg.message_id);

        fs.unlinkSync(videoPath);

    } catch (error) {
        console.error(error);
        await bot.sendMessage(chatId, 'Video olishda xatolik yuz berdi.');
    }
});

console.log('Bot ishga tushdi');
