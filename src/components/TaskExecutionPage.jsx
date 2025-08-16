import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  Leaf, 
  Play, 
  Pause, 
  Square, 
  Monitor, 
  Terminal, 
  Brain, 
  Zap, 
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react'

function TaskExecutionPage({ task, onNavigate, onTaskUpdate }) {
  const [isRunning, setIsRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(null)
  const [steps, setSteps] = useState([])
  const [computerScreen, setComputerScreen] = useState('desktop')
  const [logs, setLogs] = useState([])
  const stepsEndRef = useRef(null)

  // 模擬任務執行
  useEffect(() => {
    if (task && !isRunning) {
      startTaskExecution()
    }
  }, [task])

  // 自動滾動到最新步驟
  useEffect(() => {
    stepsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [steps])

  const startTaskExecution = async () => {
    setIsRunning(true)
    setProgress(0)
    setSteps([])
    setLogs([])

    try {
      // 調用後端API開始執行任務
      const response = await fetch('/api/agent/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          description: task.description,
          task_type: task.task_type,
          title: task.title
        }),
      })

      const data = await response.json()

      if (response.ok) {
        // 開始輪詢任務狀態
        pollTaskStatus(data.task.id)
      } else {
        addLog('error', `任務啟動失敗: ${data.error}`)
        setIsRunning(false)
      }
    } catch (error) {
      addLog('error', `網絡錯誤: ${error.message}`)
      setIsRunning(false)
    }
  }

  const pollTaskStatus = async (taskId) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/tasks/${taskId}`, {
          credentials: 'include'
        })
        
        const data = await response.json()
        
        if (response.ok) {
          const taskData = data.task
          setProgress(taskData.progress)
          
          // 更新步驟
          if (taskData.steps && taskData.steps.length > steps.length) {
            const newSteps = taskData.steps.slice(steps.length)
            newSteps.forEach(step => addStep(step))
          }
          
          // 檢查任務是否完成
          if (taskData.status === 'completed' || taskData.status === 'failed') {
            setIsRunning(false)
            clearInterval(pollInterval)
            
            if (taskData.status === 'completed') {
              addLog('success', '任務執行完成！')
            } else {
              addLog('error', '任務執行失敗')
            }
          }
        }
      } catch (error) {
        console.error('輪詢錯誤:', error)
      }
    }, 2000)

    // 30秒後停止輪詢
    setTimeout(() => {
      clearInterval(pollInterval)
      if (isRunning) {
        setIsRunning(false)
        addLog('warning', '任務執行超時')
      }
    }, 30000)
  }

  const addStep = (step) => {
    setSteps(prev => [...prev, {
      id: step.id,
      type: step.step_type,
      content: step.content,
      timestamp: new Date(step.timestamp),
      status: 'completed'
    }])
    
    setCurrentStep(step)
    addLog('info', `${getStepTypeLabel(step.step_type)}: ${step.content.substring(0, 100)}...`)
    
    // 更新電腦屏幕
    updateComputerScreen(step.step_type, step.content)
  }

  const addLog = (type, message) => {
    setLogs(prev => [...prev, {
      id: Date.now(),
      type,
      message,
      timestamp: new Date()
    }])
  }

  const getStepTypeLabel = (type) => {
    const labels = {
      'thought': '思考',
      'action': '行動',
      'observation': '觀察'
    }
    return labels[type] || type
  }

  const getStepIcon = (type) => {
    const icons = {
      'thought': Brain,
      'action': Zap,
      'observation': Eye
    }
    const IconComponent = icons[type] || Brain
    return <IconComponent className="w-4 h-4" />
  }

  const getStepColor = (type) => {
    const colors = {
      'thought': 'bg-blue-100 text-blue-800 border-blue-200',
      'action': 'bg-green-100 text-green-800 border-green-200',
      'observation': 'bg-purple-100 text-purple-800 border-purple-200'
    }
    return colors[type] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const updateComputerScreen = (stepType, content) => {
    if (stepType === 'action') {
      if (content.includes('generate_image') || content.includes('圖像')) {
        setComputerScreen('image-editor')
      } else if (content.includes('create_slides') || content.includes('簡報')) {
        setComputerScreen('presentation')
      } else if (content.includes('build_webpage') || content.includes('網頁')) {
        setComputerScreen('web-browser')
      } else if (content.includes('write_code') || content.includes('代碼')) {
        setComputerScreen('code-editor')
      } else {
        setComputerScreen('terminal')
      }
    }
  }

  const renderComputerScreen = () => {
    const screens = {
      'desktop': (
        <div className="bg-gradient-to-br from-blue-400 to-blue-600 h-full flex items-center justify-center">
          <div className="text-center text-white">
            <Monitor className="w-16 h-16 mx-auto mb-4 opacity-80" />
            <h3 className="text-xl font-semibold mb-2">ly的電腦</h3>
            <p className="text-blue-100">準備執行任務...</p>
          </div>
        </div>
      ),
      'terminal': (
        <div className="bg-black h-full p-4 font-mono text-green-400 text-sm">
          <div className="mb-2">ly@computer:~$ lynus-agent --execute</div>
          <div className="mb-2">正在初始化 Lynus AI Agent...</div>
          <div className="mb-2">載入工具模組...</div>
          <div className="mb-2">連接到 GPT-OSS 模型...</div>
          <div className="flex items-center">
            <span>執行中</span>
            <Loader2 className="w-4 h-4 ml-2 animate-spin" />
          </div>
        </div>
      ),
      'image-editor': (
        <div className="bg-gray-900 h-full p-4">
          <div className="bg-gray-800 rounded-lg h-full flex items-center justify-center">
            <div className="text-center text-gray-300">
              <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mx-auto mb-4"></div>
              <p>正在生成圖像...</p>
            </div>
          </div>
        </div>
      ),
      'presentation': (
        <div className="bg-white h-full p-4">
          <div className="border-2 border-gray-200 rounded-lg h-full p-6">
            <div className="text-center">
              <div className="w-full h-8 bg-blue-500 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="w-3/4 h-4 bg-gray-300 rounded mx-auto"></div>
                <div className="w-1/2 h-4 bg-gray-300 rounded mx-auto"></div>
              </div>
            </div>
          </div>
        </div>
      ),
      'web-browser': (
        <div className="bg-white h-full">
          <div className="bg-gray-100 p-2 border-b flex items-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="flex-1 bg-white rounded px-3 py-1 text-sm text-gray-600">
              https://lynus.ai
            </div>
          </div>
          <div className="p-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">正在構建網頁...</h1>
              <div className="space-y-2">
                <div className="w-full h-4 bg-gray-200 rounded"></div>
                <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
                <div className="w-1/2 h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      ),
      'code-editor': (
        <div className="bg-gray-900 h-full p-4 font-mono text-sm">
          <div className="text-green-400 mb-2"># Lynus AI 代碼生成器</div>
          <div className="text-blue-400 mb-1">def generate_solution():</div>
          <div className="text-white ml-4 mb-1">"""由 Lynus AI 自動生成"""</div>
          <div className="text-yellow-400 ml-4 mb-1">print("正在編寫代碼...")</div>
          <div className="text-white ml-4">return solution</div>
          <div className="mt-4 text-green-400">
            <Loader2 className="w-4 h-4 inline animate-spin mr-2" />
            正在生成代碼...
          </div>
        </div>
      )
    }

    return screens[computerScreen] || screens['desktop']
  }

  const handlePause = () => {
    setIsRunning(false)
    addLog('warning', '任務已暫停')
  }

  const handleStop = () => {
    setIsRunning(false)
    addLog('error', '任務已停止')
    onNavigate && onNavigate('home')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 頂部導航 */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => onNavigate && onNavigate('home')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <Leaf className="w-6 h-6 text-green-600" />
              <span className="text-xl font-medium text-gray-900">lynus</span>
            </button>
            <div className="text-gray-400">|</div>
            <h1 className="text-lg font-medium text-gray-900">任務執行</h1>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePause}
              disabled={!isRunning}
            >
              <Pause className="w-4 h-4 mr-2" />
              暫停
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleStop}
            >
              <Square className="w-4 h-4 mr-2" />
              停止
            </Button>
          </div>
        </div>
      </nav>

      <div className="flex h-[calc(100vh-80px)]">
        {/* 左側步驟面板 */}
        <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
          {/* 任務信息 */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              {task?.title || '任務執行'}
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              {task?.description || '正在執行AI任務...'}
            </p>
            
            {/* 進度條 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">執行進度</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* 狀態 */}
            <div className="mt-4 flex items-center space-x-2">
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                  <span className="text-blue-600 text-sm font-medium">執行中</span>
                </>
              ) : progress === 100 ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-600 text-sm font-medium">已完成</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 text-sm font-medium">已停止</span>
                </>
              )}
            </div>
          </div>

          {/* 步驟列表 */}
          <div className="flex-1 overflow-y-auto p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">執行步驟</h3>
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div key={step.id} className="relative">
                  {index < steps.length - 1 && (
                    <div className="absolute left-4 top-8 w-0.5 h-full bg-gray-200"></div>
                  )}
                  <div className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center ${getStepColor(step.type)}`}>
                      {getStepIcon(step.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {getStepTypeLabel(step.type)}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {step.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {step.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={stepsEndRef} />
            </div>
          </div>
        </div>

        {/* 右側電腦屏幕 */}
        <div className="flex-1 flex flex-col">
          {/* 電腦標題欄 */}
          <div className="bg-gray-800 text-white px-6 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Monitor className="w-5 h-5" />
              <span className="font-medium">ly的電腦</span>
              <Badge variant="secondary" className="bg-green-600 text-white">
                在線
              </Badge>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-300">
              <Clock className="w-4 h-4" />
              <span>{new Date().toLocaleTimeString()}</span>
            </div>
          </div>

          {/* 電腦屏幕內容 */}
          <div className="flex-1 bg-gray-100">
            {renderComputerScreen()}
          </div>

          {/* 底部日誌 */}
          <div className="h-32 bg-black text-green-400 font-mono text-xs overflow-y-auto p-3">
            <div className="mb-2 text-green-300">ly@computer:~$ tail -f /var/log/lynus-agent.log</div>
            {logs.map((log) => (
              <div key={log.id} className="mb-1">
                <span className="text-gray-500">
                  [{log.timestamp.toLocaleTimeString()}]
                </span>
                <span className={`ml-2 ${
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'warning' ? 'text-yellow-400' :
                  log.type === 'success' ? 'text-green-400' :
                  'text-green-400'
                }`}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskExecutionPage

