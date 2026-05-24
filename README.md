# LINE Official Account Webhook to Telegram

這是一個 Node.js + Express 專案，用來接收 LINE Official Account 的 Webhook 訊息，依照文字關鍵字分類後，透過 Telegram Bot 發送內部通知到不同負責人或群組。

目前只做內部通知，不會自動回覆 LINE 使用者。

## 功能

- `POST /line/webhook` 接收 LINE Webhook
- 驗證 `x-line-signature`
- 解析 LINE 使用者文字訊息
- 依關鍵字分類訊息
- 依分類發送到不同 Telegram `chat_id`
- 設定集中在 `.env`

## 分類規則

| 關鍵字 | 分類 |
| --- | --- |
| 保母 / 到府 / 育嬰 / 月嫂 | `childcare` |
| 泌乳 / 塞奶 / 乳腺 / 母乳 | `lactation` |
| 產康 / 骨盆 / 腹直肌 / 綁腹 | `postpartum_rehab` |
| 24h守護 / 點點兒醫師 / 醫護在線 | `24h protection` |
| 投訴 / 客訴 / 不滿 / 緊急 / 馬上 | `urgent` |
| 其他 | `general` |

> 若同一則訊息符合多個分類，會依程式中的規則順序判斷。目前 `urgent` 優先。

## 安裝

```bash
npm install
```

複製環境變數範例：

```bash
cp .env.example .env
```

Windows PowerShell 可用：

```powershell
Copy-Item .env.example .env
```

## `.env` 設定

```env
PORT=3000

LINE_CHANNEL_SECRET=your_line_channel_secret
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token

TELEGRAM_BOT_TOKEN=your_telegram_bot_token

TELEGRAM_CHAT_ID_CHILDCARE=your_childcare_chat_id
TELEGRAM_CHAT_ID_LACTATION=your_lactation_chat_id
TELEGRAM_CHAT_ID_POSTPARTUM_REHAB=your_postpartum_rehab_chat_id
TELEGRAM_CHAT_ID_24H_PROTECTION=your_24h_protection_chat_id
TELEGRAM_CHAT_ID_URGENT=your_urgent_chat_id
TELEGRAM_CHAT_ID_GENERAL=your_general_chat_id
```

### LINE Channel Secret

1. 到 [LINE Developers Console](https://developers.line.biz/console/)
2. 選擇你的 Provider 與 Messaging API Channel
3. 進入 `Basic settings`
4. 複製 `Channel secret`
5. 填入 `.env` 的 `LINE_CHANNEL_SECRET`

### LINE Channel Access Token

1. 到 LINE Developers Console 的同一個 Messaging API Channel
2. 進入 `Messaging API`
3. 在 `Channel access token` 區塊產生或複製 token
4. 填入 `.env` 的 `LINE_CHANNEL_ACCESS_TOKEN`

> 目前專案沒有主動呼叫 LINE API，但先保留 access token 設定，未來若要自動回覆或查詢 profile 可以直接使用。

### Telegram Bot Token

1. 在 Telegram 搜尋 `@BotFather`
2. 輸入 `/newbot`
3. 依指示建立 bot
4. BotFather 會提供 bot token
5. 填入 `.env` 的 `TELEGRAM_BOT_TOKEN`

### Telegram chat_id

常見取得方式：

1. 把 bot 加入你要通知的群組，或直接傳訊息給 bot
2. 在群組或私訊中傳一則測試訊息
3. 開啟下面網址，將 `<BOT_TOKEN>` 換成你的 token

```text
https://api.telegram.org/bot<BOT_TOKEN>/getUpdates
```

4. 從回傳 JSON 找到 `message.chat.id`
5. 依分類填入對應的 `TELEGRAM_CHAT_ID_*`

群組的 `chat_id` 通常是負數，例如 `-1001234567890`。

## 本機啟動

```bash
npm run dev
```

或：

```bash
npm start
```

確認服務：

```bash
curl http://localhost:3000/health
```

## 本機測試 Webhook

因為 LINE Webhook 需要驗證 signature，測試時要用與 `.env` 相同的 `LINE_CHANNEL_SECRET` 產生 `x-line-signature`。

### 產生測試 signature

先準備測試 body：

```json
{"events":[{"type":"message","source":{"userId":"U_TEST_USER"},"message":{"type":"text","text":"我想了解泌乳跟塞奶服務"}}]}
```

用 Node.js 產生 signature：

```bash
node -e "const crypto=require('crypto'); const secret=process.env.LINE_CHANNEL_SECRET || 'your_line_channel_secret'; const body='{\"events\":[{\"type\":\"message\",\"source\":{\"userId\":\"U_TEST_USER\"},\"message\":{\"type\":\"text\",\"text\":\"我想了解泌乳跟塞奶服務\"}}]}'; console.log(crypto.createHmac('sha256', secret).update(body).digest('base64'))"
```

如果你還沒有把 `LINE_CHANNEL_SECRET` 放到 shell 環境，請把 `your_line_channel_secret` 改成 `.env` 裡的值。

### 發送測試請求

將 `<SIGNATURE>` 換成上一段產生的 signature：

```bash
curl -X POST http://localhost:3000/line/webhook \
  -H "Content-Type: application/json" \
  -H "x-line-signature: <SIGNATURE>" \
  -d '{"events":[{"type":"message","source":{"userId":"U_TEST_USER"},"message":{"type":"text","text":"我想了解泌乳跟塞奶服務"}}]}'
```

Windows PowerShell 範例：

```powershell
$body = '{"events":[{"type":"message","source":{"userId":"U_TEST_USER"},"message":{"type":"text","text":"我想了解泌乳跟塞奶服務"}}]}'
$signature = "<SIGNATURE>"
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/line/webhook" -ContentType "application/json" -Headers @{ "x-line-signature" = $signature } -Body $body
```

成功時會回傳：

```json
{"ok":true}
```

Telegram 會收到類似：

```text
LINE Webhook 通知

分類：lactation
LINE 使用者 ID：U_TEST_USER
原始訊息：我想了解泌乳跟塞奶服務
收到時間：2026-05-24T00:00:00.000Z
```

## LINE Webhook 設定

本機開發時 LINE 無法直接打到 `localhost`，可以使用 ngrok：

```bash
ngrok http 3000
```

取得 HTTPS URL 後，到 LINE Developers Console：

1. 進入你的 Messaging API Channel
2. 打開 `Messaging API`
3. 將 Webhook URL 設成：

```text
https://你的-ngrok-domain/line/webhook
```

4. 啟用 `Use webhook`
5. 點選 `Verify`

## 部署到 Render

1. 將專案推到 GitHub
2. 到 [Render](https://render.com/) 建立 `New Web Service`
3. 連接你的 GitHub repository
4. 設定：

| 欄位 | 值 |
| --- | --- |
| Runtime | `Node` |
| Build Command | `npm install` |
| Start Command | `npm start` |

5. 在 Render 的 `Environment` 新增 `.env` 裡的所有環境變數
6. 部署完成後取得 Render 網址，例如：

```text
https://your-service.onrender.com
```

7. 到 LINE Developers Console 將 Webhook URL 設為：

```text
https://your-service.onrender.com/line/webhook
```

8. 啟用 `Use webhook` 並按 `Verify`

## 注意事項

- `.env` 不要 commit 到 GitHub
- Telegram bot 必須在目標群組內，且有權限發訊息
- LINE signature 驗證必須使用原始 request body，所以程式中透過 `express.json({ verify })` 保存 `req.rawBody`
- 目前不會回覆 LINE 使用者，只會將訊息轉發到 Telegram
