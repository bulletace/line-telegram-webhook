# LINE Official Account Webhook to Telegram

Node.js + Express webhook service for LINE Official Account messages. It verifies LINE signatures, classifies incoming text messages, and sends internal Telegram notifications.

This service does not auto-reply to customers.

## Flow

1. Customer sends a text message to the LINE Official Account.
2. LINE calls `POST /line/webhook`.
3. The service verifies `x-line-signature`.
4. The service classifies the message.
5. Telegram receives internal notifications.

## Routing

`TELEGRAM_CHAT_ID_SUPERVISOR` receives every notification.

Category groups receive extra copies:

| Keywords | Category | Telegram env |
| --- | --- | --- |
| 保母 / 到府 / 育嬰 / 月嫂 | `childcare` | `TELEGRAM_CHAT_ID_CHILDCARE` |
| 泌乳 / 塞奶 / 乳腺 / 母乳 | `lactation` | `TELEGRAM_CHAT_ID_LACTATION` |
| 產康 / 骨盆 / 腹直肌 / 綁腹 | `postpartum_rehab` | `TELEGRAM_CHAT_ID_POSTPARTUM_REHAB` |
| 24h守護 / 點點兒醫師 / 醫護在線 | `24h protection` | `TELEGRAM_CHAT_ID_24H_PROTECTION` |
| 投訴 / 客訴 / 不滿 / 緊急 / 馬上 | `urgent` | `TELEGRAM_CHAT_ID_OTHER` |
| Other messages | `general` | `TELEGRAM_CHAT_ID_OTHER` |

If a category chat id is the same as the supervisor chat id, the service sends only one Telegram message to avoid duplicates.

For backward compatibility, if `TELEGRAM_CHAT_ID_SUPERVISOR` or `TELEGRAM_CHAT_ID_OTHER` is not set, the app can temporarily fall back to the old `TELEGRAM_CHAT_ID_GENERAL` or `TELEGRAM_CHAT_ID_URGENT` values.

## Environment Variables

Create `.env` from `.env.example`:

```powershell
Copy-Item .env.example .env
```

Required values:

```env
PORT=3000

LINE_CHANNEL_SECRET=your_line_channel_secret
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token

TELEGRAM_BOT_TOKEN=your_telegram_bot_token

TELEGRAM_CHAT_ID_SUPERVISOR=your_supervisor_chat_id
TELEGRAM_CHAT_ID_CHILDCARE=your_childcare_chat_id
TELEGRAM_CHAT_ID_LACTATION=your_lactation_chat_id
TELEGRAM_CHAT_ID_POSTPARTUM_REHAB=your_postpartum_rehab_chat_id
TELEGRAM_CHAT_ID_24H_PROTECTION=your_24h_protection_chat_id
TELEGRAM_CHAT_ID_OTHER=your_other_chat_id
```

## LINE Setup

1. Open LINE Developers Console.
2. Select the provider and Messaging API channel.
3. Copy `Channel secret` into `LINE_CHANNEL_SECRET`.
4. In the Messaging API tab, issue or copy the long-lived channel access token into `LINE_CHANNEL_ACCESS_TOKEN`.
5. Set the webhook URL to:

```text
https://your-render-service.onrender.com/line/webhook
```

6. Enable `Use webhook`.

## Telegram Setup

1. Create a bot with `@BotFather`.
2. Put the bot token into `TELEGRAM_BOT_TOKEN`.
3. Add the bot to each Telegram group.
4. Send a message in each group, for example:

```text
/start@YourBotUsername
```

5. Open:

```text
https://api.telegram.org/bot<BOT_TOKEN>/getUpdates
```

6. Find `message.chat.id` for each group and put it into the matching `TELEGRAM_CHAT_ID_*` variable.

Group chat ids are usually negative numbers, for example `-5132689657`.

## Local Test

Install dependencies:

```bash
npm install
```

Run the service:

```bash
npm run dev
```

Health check:

```bash
curl http://localhost:3000/health
```

To test the real LINE webhook locally, use a tunnel such as ngrok and set the LINE webhook URL to the tunnel URL plus `/line/webhook`.

## Render Deployment

1. Push this project to GitHub.
2. Create a Render Web Service from the GitHub repository.
3. Use:

```text
Build Command: npm install
Start Command: npm start
```

4. Add all `.env` values in Render Environment.
5. Deploy the service.
6. Open `/health` to verify it is running.
7. Put the Render webhook URL into LINE Developers:

```text
https://your-render-service.onrender.com/line/webhook
```
