// API配置
const API_CONFIG = {
  // 開發環境
  development: {
    baseURL: 'http://localhost:5001',
    timeout: 30000
  },
  // 生產環境
  production: {
    baseURL: window.location.origin,
    timeout: 30000
  }
}

// 獲取當前環境
const environment = process.env.NODE_ENV || 'development'

// 導出當前環境的配置
export const apiConfig = API_CONFIG[environment]

// API端點
export const API_ENDPOINTS = {
  // 認證相關
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    logout: '/api/auth/logout',
    me: '/api/auth/me'
  },
  
  // 任務相關
  tasks: {
    list: '/api/tasks',
    create: '/api/tasks',
    get: (id) => `/api/tasks/${id}`,
    update: (id) => `/api/tasks/${id}`,
    delete: (id) => `/api/tasks/${id}`
  },
  
  // Agent相關
  agent: {
    execute: '/api/agent/execute',
    quickExecute: '/api/agent/quick-execute',
    capabilities: '/api/agent/capabilities',
    status: '/api/agent/status'
  },
  
  // 健康檢查
  health: '/api/health'
}

// API請求工具函數
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${apiConfig.baseURL}${endpoint}`
  
  const defaultOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // 包含cookies
    timeout: apiConfig.timeout
  }
  
  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  }
  
  try {
    const response = await fetch(url, finalOptions)
    
    // 檢查響應狀態
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
    }
    
    // 嘗試解析JSON響應
    const data = await response.json()
    return data
    
  } catch (error) {
    console.error('API請求失敗:', error)
    throw error
  }
}

// 便捷的API方法
export const api = {
  // GET請求
  get: (endpoint, options = {}) => 
    apiRequest(endpoint, { ...options, method: 'GET' }),
  
  // POST請求
  post: (endpoint, data, options = {}) => 
    apiRequest(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data)
    }),
  
  // PUT請求
  put: (endpoint, data, options = {}) => 
    apiRequest(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  
  // DELETE請求
  delete: (endpoint, options = {}) => 
    apiRequest(endpoint, { ...options, method: 'DELETE' })
}

export default api

