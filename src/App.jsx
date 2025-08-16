import { useState, useEffect } from 'react'
import HomePage from './components/HomePage.jsx'
import LoginPage from './components/LoginPage.jsx'
import RegisterPage from './components/RegisterPage.jsx'
import TaskExecutionPage from './components/TaskExecutionPage.jsx'
import { api, API_ENDPOINTS } from './config/api.js'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [user, setUser] = useState(null)
  const [currentTask, setCurrentTask] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // 檢查用戶登錄狀態
  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const data = await api.get(API_ENDPOINTS.auth.me)
      setUser(data.user)
    } catch (error) {
      console.error('檢查認證狀態失敗:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNavigate = (page) => {
    setCurrentPage(page)
  }

  const handleLogin = (userData) => {
    setUser(userData)
    setCurrentPage('home')
  }

  const handleRegister = (userData) => {
    setUser(userData)
    setCurrentPage('home')
  }

  const handleLogout = async () => {
    try {
      await api.post(API_ENDPOINTS.auth.logout)
      setUser(null)
      setCurrentPage('home')
    } catch (error) {
      console.error('登出失敗:', error)
    }
  }

  const handleTaskSubmit = async (taskData) => {
    if (!user) {
      // 如果用戶未登錄，跳轉到登錄頁面
      setCurrentPage('login')
      return
    }

    try {
      // 創建任務並跳轉到執行頁面
      const task = {
        id: Date.now(), // 臨時ID
        title: taskData.description.substring(0, 50) + (taskData.description.length > 50 ? '...' : ''),
        description: taskData.description,
        task_type: taskData.task_type,
        status: 'pending',
        progress: 0
      }
      
      setCurrentTask(task)
      setCurrentPage('task-execution')
    } catch (error) {
      console.error('任務提交失敗:', error)
      alert('任務提交失敗，請稍後重試')
    }
  }

  const handleTaskUpdate = (updatedTask) => {
    setCurrentTask(updatedTask)
  }

  // 加載中狀態
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    )
  }

  // 路由渲染
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            onNavigate={handleNavigate}
            onTaskSubmit={handleTaskSubmit}
            user={user}
            onLogout={handleLogout}
          />
        )
      
      case 'login':
        return (
          <LoginPage
            onNavigate={handleNavigate}
            onLogin={handleLogin}
          />
        )
      
      case 'register':
        return (
          <RegisterPage
            onNavigate={handleNavigate}
            onRegister={handleRegister}
          />
        )
      
      case 'task-execution':
        return (
          <TaskExecutionPage
            task={currentTask}
            onNavigate={handleNavigate}
            onTaskUpdate={handleTaskUpdate}
          />
        )
      
      default:
        return (
          <HomePage
            onNavigate={handleNavigate}
            onTaskSubmit={handleTaskSubmit}
            user={user}
            onLogout={handleLogout}
          />
        )
    }
  }

  return (
    <div className="App">
      {renderPage()}
    </div>
  )
}

export default App

