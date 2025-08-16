# Lynus AI Agent 前端部署指南

本指南將幫助您將Lynus AI Agent的前端部署到生產環境，推薦使用Vercel。

## 1. 環境準備

確保您的開發環境已安裝以下組件：
- Node.js (推薦LTS版本)
- pnpm (包管理器，或npm/yarn)
- Git (用於版本控制)

## 2. 克隆項目

```bash
git clone <您的前端Git倉庫地址>
cd lynus-frontend
```

## 3. 安裝依賴

```bash
pnpm install
# 或者 npm install
# 或者 yarn install
```

## 4. 配置後端API地址

在 `src/config/api.js` 文件中，`development` 環境的 `baseURL` 已經設置為 `http://localhost:5001`。對於生產環境，`production` 環境的 `baseURL` 會自動使用 `window.location.origin`，這通常適用於前後端部署在同一個域名下的情況。

如果您的後端將部署在不同的域名或子域名下，您需要在Vercel上設置環境變量來覆蓋 `production` 環境的 `baseURL`。

## 5. 構建生產版本

```bash
pnpm run build
# 或者 npm run build
# 或者 yarn build
```

這將在 `dist` 目錄中生成用於生產環境的靜態文件。

## 6. 部署到 Vercel (推薦)

### 6.1. 將代碼推送到 Git 倉庫

首先，將您的 `lynus-frontend` 項目推送到一個Git倉庫（例如 GitHub, GitLab, Bitbucket）。

### 6.2. 在 Vercel 上創建新項目

1.  訪問 [Vercel 官網](https://vercel.com/) 並登錄（如果沒有賬號，可以通過GitHub等快速註冊）。
2.  點擊 "Add New..." -> "Project"。
3.  選擇 "Import Git Repository"，然後選擇您剛才推送的 `lynus-frontend` 倉庫。
4.  Vercel 會自動檢測您的項目為 Vite + React 應用。在配置頁面，您可以：
    *   **Project Name**: 輸入項目名稱 (例如 `lynus-frontend`)
    *   **Framework Preset**: 選擇 `Vite` (通常會自動檢測)
    *   **Root Directory**: 保持默認 (如果您的項目在倉庫的根目錄)
    *   **Build and Output Settings**: 保持默認 (Build Command: `vite build`, Output Directory: `dist`)

### 6.3. 配置環境變量 (如果後端在不同域名)

如果您的後端將部署在不同的域名下，您需要在 Vercel 上為前端項目設置一個環境變量，以確保前端能夠正確調用後端 API。

1.  在 Vercel 項目設置頁面，導航到 "Environment Variables"。
2.  添加一個新的環境變量：
    *   **Name**: `VITE_APP_BACKEND_URL` (這個名稱需要與您的前端代碼邏輯匹配，如果 `api.js` 中 `production` 的 `baseURL` 需要從環境變量讀取，則需要修改 `api.js`)
    *   **Value**: 您的後端 API 的公開 URL (例如 `https://your-backend-api.render.com`)
    *   **Environments**: 選擇 `Production` 和 `Preview`

**注意：** 如果您希望通過環境變量來設置 `production` 的 `baseURL`，您需要修改 `src/config/api.js` 如下：

```javascript
// API配置
const API_CONFIG = {
  // 開發環境
  development: {
    baseURL: 'http://localhost:5001',
    timeout: 30000
  },
  // 生產環境
  production: {
    baseURL: import.meta.env.VITE_APP_BACKEND_URL || window.location.origin,
    timeout: 30000
  }
}

// ... (其餘代碼不變)
```

### 6.4. 部署

點擊 "Deploy"。Vercel 將會自動構建您的項目並部署到其全球網絡上。部署完成後，您將獲得一個公開的 URL，可以通過該 URL 訪問您的 Lynus AI Agent 前端應用。

### 6.5. 自定義域名

您可以在 Vercel 項目設置中配置自定義域名，將您的應用綁定到您自己的域名上。

## 7. 本地測試生產版本

在部署之前，您也可以在本地測試生產版本：

```bash
pnpm run build
pnpm install -g serve # 如果沒有安裝serve
serve -s dist
```

然後在瀏覽器中訪問 `http://localhost:3000` (或 `serve` 命令提示的其他端口)。

這將幫助您確保前端在生產環境下也能正常工作。

