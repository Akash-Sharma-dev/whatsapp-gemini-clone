# 🤖 WhatsApp AI Clone Bot

A self-hosted Node.js WhatsApp bot powered by Google's **Gemini 1.5 Flash** model and `whatsapp-web.js`. This bot acts as an autonomous text clone, responding to specific authorized contacts in your exact tone, language, and style.

## ✨ Features

- **Exclusive Targeting:** Only responds to a strict whitelist of authorized phone numbers.
- **Persona Cloning:** Uses custom system instructions to perfectly mimic local slang, Hinglish, and personal typing habits.
- **Media Analysis:** Capable of receiving images/media and generating contextual AI responses.
- **Human-Like Delays:** Built-in timers to simulate natural typing and reading speeds before sending a reply.
- **Manual Override:** Built-in `!pause` and `!resume` commands to let the human take over instantly.

## 🛠️ Prerequisites

Before running this bot, you must have:

1. **Node.js** (v18 or higher) installed on your machine.
2. A **Google AI Studio** account with an active `AIzaSy...` Gemini API Key.
3. A **WhatsApp account** ready to be linked via QR code.

## 🚀 Installation & Setup

**1. Clone the repository**
\`\`\`bash
git clone https://github.com/YourUsername/whatsapp-gemini-clone.git
cd whatsapp-gemini-clone
\`\`\`

**2. Install Dependencies**
Instead of installing packages manually, run this command to install everything listed in the `package.json`:
\`\`\`bash
npm install
\`\`\`

**3. Configure Environment Variables**
Rename the `.env.example` file to `.env`.
\`\`\`bash
mv .env.example .env
\`\`\`
Open the `.env` file and securely add your credentials:
\`\`\`text
GEMINI_API_KEY=AIzaSy_YOUR_ACTUAL_KEY_HERE
TARGET_NUMBER=919876543210@c.us
\`\`\`
_(Note: To test with your own number, format it as `CountryCode+Number@c.us`)_

## 💻 Running the Bot

Start the bot using the npm script:
\`\`\`bash
npm start
\`\`\`

1. A QR code will generate in your terminal.
2. Open WhatsApp on your phone > **Settings** > **Linked Devices** > **Link a Device**.
3. Scan the terminal QR code.
4. Once authenticated, the terminal will read `CLIENT READY`.

## ⚠️ Security Warning

- **Never** upload your `.env` file to GitHub. This repository includes a `.gitignore` specifically to protect your Gemini API key and your WhatsApp session data (`.wwebjs_auth`).
- Using automated bots technically violates WhatsApp's Terms of Service. Use this for personal/educational testing on secondary numbers to avoid potential account bans.

## 📄 License

This project is licensed under the MIT License.
