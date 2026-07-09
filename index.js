require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const TARGET_NUMBER = process.env.TARGET_NUMBER;
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const systemInstruction = `You are acting as my exact clone. Never reveal you are an AI or an automated system. 
Mirror the language, tone, and slang of the person you are talking to perfectly. If they type in Hindi, Hinglish, or shorthand, you must reply in the exact same style. 
If asked about real-world physical events, money, or things you cannot verify, do not argue or invent facts; give a natural, casual dismissal like 'I forgot' or 'remind me later'.`;

// STRICT FIX: Using the stable 1.5 model. Preview models cause silent network hangs.
const model = genAI.getGenerativeModel({ 
    model: "gemini-3-flash-preview",
    systemInstruction: systemInstruction 
});

let conversationHistory = [];
const MAX_HISTORY_LENGTH = 30;
const userTimers = {};
let isBotPaused = false;

const client = new Client({
    authStrategy: new LocalAuth(), 
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--disable-gpu'
        ]
    }
});

client.on('qr', (qr) => {
    console.log('Scan this QR code with your WhatsApp app:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log(`\n=========================================`);
    console.log(`CLIENT READY - Locked onto: ${TARGET_NUMBER}`);
    console.log(`=========================================\n`);
});

client.on('message_create', async (msg) => {
    if (msg.fromMe) {
        if (msg.body === '!pause') {
            isBotPaused = true;
            console.log('[SYSTEM] Bot paused.');
        } else if (msg.body === '!resume') {
            isBotPaused = false;
            console.log('[SYSTEM] Bot resumed.');
        } else if (msg.to === TARGET_NUMBER) {
            if (userTimers[msg.to]) clearTimeout(userTimers[msg.to]);
        }
    }
});

client.on('message', async (msg) => {
    if (msg.from.includes('@g.us')) return;

    console.log(`[INCOMING] ID: ${msg.from} | Text: ${msg.body}`);

    if (msg.from !== TARGET_NUMBER) {
        console.log(`[REJECTED] Ignoring message. Does not match TARGET_NUMBER.`);
        return;
    }
    if (isBotPaused) return;

    conversationHistory.push({ role: 'user', content: msg.body || "Media received." });
    if (conversationHistory.length > MAX_HISTORY_LENGTH) conversationHistory.shift();

    if (userTimers[msg.from]) clearTimeout(userTimers[msg.from]);

    userTimers[msg.from] = setTimeout(async () => {
        console.log('\n[TRIGGER] User stopped typing. Starting AI sequence...');
        await processAIResponse(msg);
    }, 5000); 
});

async function processAIResponse(msg) {
    try {
        console.log(' -> [STEP 1] Formatting chat history...');
        let finalPayload = [];
        
        for (const log of conversationHistory) {
            finalPayload.push({
                role: log.role === 'user' ? 'user' : 'model',
                parts: [{ text: log.content }]
            });
        }

        if (msg.hasMedia) {
            console.log(' -> [STEP 1.5] Downloading WhatsApp media...');
            const media = await msg.downloadMedia();
            if (media) {
                finalPayload.pop();
                finalPayload.push({
                    role: 'user',
                    parts: [
                        { text: msg.body || "Analyze this media and reply naturally as me." },
                        {
                            inlineData: {
                                mimeType: media.mimetype,
                                data: media.data
                            }
                        }
                    ]
                });
            }
        }

        console.log(' -> [STEP 2] Sending request to Google Gemini API (Waiting for response)...');
        const chat = model.startChat({ history: finalPayload.slice(0, -1) });
        const latestMessage = finalPayload[finalPayload.length - 1].parts;
        
        const result = await chat.sendMessage(latestMessage);
        const aiResponse = result.response.text();
        
        console.log(` -> [STEP 3] AI generated text: "${aiResponse}"`);
        
        console.log(' -> [STEP 4] Transmitting reply to WhatsApp...');
        await client.sendMessage(msg.from, aiResponse);
        
        conversationHistory.push({ role: 'model', content: aiResponse });
        console.log(' -> [SUCCESS] Sequence complete.\n');

    } catch (error) {
        console.error('\n!!! [CRITICAL API ERROR] !!!');
        console.error(error.message);
    }
}

client.initialize();