import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Leaf, ArrowRight, Image, Presentation, Globe, FileSpreadsheet, BarChart3, MoreHorizontal } from 'lucide-react'

function HomePage({ onNavigate, onTaskSubmit, user, onLogout }) {
  const [taskInput, setTaskInput] = useState('')

  const taskTypes = [
    {
      id: 'image',
      name: 'Image',
      icon: Image,
      color: 'bg-orange-500 hover:bg-orange-600',
      description: '圖像生成和編輯'
    },
    {
      id: 'slides',
      name: 'Slides',
      icon: Presentation,
      color: 'bg-green-500 hover:bg-green-600',
      description: '簡報製作'
    },
    {
      id: 'webpage',
      name: 'Webpage',
      icon: Globe,
      color: 'bg-red-500 hover:bg-red-600',
      description: '網頁設計和開發'
    },
    {
      id: 'spreadsheet',
      name: 'Spreadsheet',
      icon: FileSpreadsheet,
      color: 'bg-blue-500 hover:bg-blue-600',
      description: '電子表格處理',
      badge: 'New'
    },
    {
      id: 'visualization',
      name: 'Visualization',
      icon: BarChart3,
      color: 'bg-red-500 hover:bg-red-600',
      description: '數據可視化'
    },
    {
      id: 'more',
      name: 'More',
      icon: MoreHorizontal,
      color: 'bg-green-500 hover:bg-green-600',
      description: '其他功能'
    }
  ]

  const handleTaskSubmit = () => {
    if (taskInput.trim()) {
      onTaskSubmit && onTaskSubmit({
        description: taskInput,
        task_type: 'general'
      })
    }
  }

  const handleTaskTypeClick = (taskType) => {
    if (taskInput.trim()) {
      onTaskSubmit && onTaskSubmit({
        description: taskInput,
        task_type: taskType.id
      })
    } else {
      // 如果沒有輸入，可以提示用戶先輸入任務描述
      alert('請先輸入任務描述')
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* 頂部導航欄 */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        {/* Logo */}
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigate && onNavigate('home')}>
          <Leaf className="w-6 h-6 text-green-600" />
          <span className="text-xl font-medium text-gray-900">lynus</span>
        </div>

        {/* 導航選項 */}
        <div className="hidden md:flex items-center space-x-8">
          <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors">
            Intro
          </a>
          <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors">
            Use cases
          </a>
          <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors">
            Community
          </a>
          <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors">
            Benchmarks
          </a>
        </div>

        {/* 用戶區域 */}
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <span className="text-gray-600 text-sm">
                歡迎, {user.username || user.email}
              </span>
              <Button 
                variant="ghost" 
                className="text-gray-600 hover:text-gray-900"
                onClick={onLogout}
              >
                登出
              </Button>
            </>
          ) : (
            <>
              <Button 
                variant="ghost" 
                className="text-gray-600 hover:text-gray-900"
                onClick={() => onNavigate && onNavigate('login')}
              >
                Sign in
              </Button>
              <Button 
                className="bg-gray-900 hover:bg-gray-800 text-white"
                onClick={() => onNavigate && onNavigate('register')}
              >
                Sign up
              </Button>
            </>
          )}
        </div>
      </nav>

      {/* 主要內容區域 */}
      <main className="flex flex-col items-center justify-center px-6 py-16 max-w-4xl mx-auto">
        {/* 標題區域 */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">
            Hello
          </h1>
          <p className="text-xl text-gray-600">
            What can I do for you?
          </p>
        </div>

        {/* 輸入框 */}
        <div className="w-full max-w-2xl mb-12">
          <div className="relative">
            <Input
              type="text"
              placeholder="Give Lynus a task to work on..."
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              className="w-full h-14 px-6 pr-14 text-lg border-2 border-blue-200 rounded-xl focus:border-blue-400 focus:ring-0"
              onKeyPress={(e) => e.key === 'Enter' && handleTaskSubmit()}
            />
            <Button
              onClick={handleTaskSubmit}
              className="absolute right-2 top-2 h-10 w-10 p-0 bg-blue-500 hover:bg-blue-600 rounded-lg"
            >
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* 功能按鈕組 */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-2xl mb-8">
          {taskTypes.map((taskType) => {
            const IconComponent = taskType.icon
            return (
              <Button
                key={taskType.id}
                onClick={() => handleTaskTypeClick(taskType)}
                className={`${taskType.color} text-white h-16 rounded-xl flex items-center justify-center space-x-3 relative transition-all duration-200 transform hover:scale-105`}
              >
                <IconComponent className="w-6 h-6" />
                <span className="font-medium">{taskType.name}</span>
                {taskType.badge && (
                  <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                    {taskType.badge}
                  </span>
                )}
              </Button>
            )
          })}
        </div>

        {/* 底部連結 */}
        <div className="text-center">
          <a
            href="#"
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            Explore use cases
          </a>
        </div>
      </main>

      {/* 頁腳 */}
      <footer className="mt-16 py-8 border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-6 text-center text-gray-500 text-sm">
          <p>Powered by Lynus AI Agent • Built with GPT-OSS • Completely Free</p>
        </div>
      </footer>
    </div>
  )
}

export default HomePage

