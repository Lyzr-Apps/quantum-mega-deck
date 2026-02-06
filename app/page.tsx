'use client'

/**
 * Greeting App - Swiss Design Dark Theme
 *
 * A personalized greeting application with conversational AI
 * Theme: Bold geometric precision, grid-based layouts, Bauhaus aesthetic
 */

import { useState, useEffect, useRef } from 'react'
import { callAIAgent, type NormalizedAgentResponse } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { FiSend, FiLoader } from 'react-icons/fi'
import { BsCircleFill } from 'react-icons/bs'

// Agent Configuration
const GREETING_AGENT_ID = '6985f630be25d4e8c204523b'

// TypeScript Interfaces based on agent response structure
interface GreetingResult {
  greeting?: string
  time_of_day?: string
  message?: string
  [key: string]: any
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  time_of_day?: string
}

export default function Home() {
  // State Management
  const [name, setName] = useState('')
  const [hasGreeted, setHasGreeted] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [followUpMessage, setFollowUpMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Refs
  const nameInputRef = useRef<HTMLInputElement>(null)
  const messageInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-focus on name input on load
  useEffect(() => {
    nameInputRef.current?.focus()
  }, [])

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Validation
  const isNameValid = name.trim().length >= 2 && name.trim().length <= 50

  // Handle initial greeting
  const handleGreet = async () => {
    if (!isNameValid) return

    setIsLoading(true)
    setError(null)

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: name.trim(),
      timestamp: new Date(),
    }

    setMessages([userMessage])

    try {
      const result = await callAIAgent(
        `My name is ${name.trim()}. Please greet me!`,
        GREETING_AGENT_ID
      )

      if (result.success && result.response.status === 'success') {
        const greetingData = result.response.result as GreetingResult
        const greetingText = greetingData.message || greetingData.greeting || 'Hello there!'

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: greetingText,
          timestamp: new Date(),
          time_of_day: greetingData.time_of_day,
        }

        setMessages(prev => [...prev, assistantMessage])
        setHasGreeted(true)

        // Focus on follow-up input after animation
        setTimeout(() => {
          messageInputRef.current?.focus()
        }, 500)
      } else {
        setError('Failed to get greeting. Please try again.')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle follow-up messages
  const handleSendMessage = async () => {
    if (!followUpMessage.trim() || isLoading) return

    setIsLoading(true)
    setError(null)

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: followUpMessage.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setFollowUpMessage('')

    try {
      const result = await callAIAgent(
        followUpMessage.trim(),
        GREETING_AGENT_ID
      )

      if (result.success && result.response.status === 'success') {
        const responseData = result.response.result as GreetingResult
        const responseText = responseData.message || responseData.greeting || 'I appreciate you chatting with me!'

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: responseText,
          timestamp: new Date(),
          time_of_day: responseData.time_of_day,
        }

        setMessages(prev => [...prev, assistantMessage])
      } else {
        setError('Failed to send message. Please try again.')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      if (hasGreeted) {
        handleSendMessage()
      } else if (isNameValid) {
        handleGreet()
      }
    }
  }

  // Get time-based indicator color
  const getTimeColor = (timeOfDay?: string) => {
    switch (timeOfDay) {
      case 'morning': return 'hsl(50 100% 50%)' // Yellow
      case 'afternoon': return 'hsl(0 100% 50%)' // Red
      case 'evening': return 'hsl(280 100% 60%)' // Purple
      case 'night': return 'hsl(220 100% 50%)' // Blue
      default: return 'hsl(0 0% 60%)' // Gray
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        {/* Header Section */}
        <header className="text-center mb-12">
          <div className="inline-block mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-600 flex items-center justify-center">
                <BsCircleFill className="text-white text-2xl" />
              </div>
              <h1 className="text-5xl font-bold tracking-tight uppercase">
                Greeting App
              </h1>
            </div>
          </div>
          <p className="text-xl text-gray-400 font-light tracking-wide">
            A personalized greeting experience powered by AI
          </p>
          {/* Swiss Design Grid Accent */}
          <div className="mt-6 w-32 h-1 bg-red-600 mx-auto"></div>
        </header>

        {/* Main Content Area */}
        <div className="space-y-6">
          {!hasGreeted ? (
            /* Initial Greeting Screen */
            <Card className="bg-zinc-950 border-2 border-zinc-800 shadow-2xl">
              <CardContent className="p-8">
                <div className="space-y-6">
                  {/* Name Input Section */}
                  <div className="space-y-3">
                    <label
                      htmlFor="name-input"
                      className="block text-sm font-medium tracking-wide uppercase text-gray-400"
                    >
                      Enter Your Name
                    </label>
                    <Input
                      id="name-input"
                      ref={nameInputRef}
                      type="text"
                      placeholder="Your name (2-50 characters)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyPress={handleKeyPress}
                      disabled={isLoading}
                      className="bg-black border-2 border-zinc-700 focus:border-red-600 text-white text-lg h-14 px-4 placeholder:text-gray-600 transition-colors"
                      maxLength={50}
                    />
                    {name && !isNameValid && (
                      <p className="text-sm text-yellow-500 font-medium">
                        Name must be between 2-50 characters
                      </p>
                    )}
                  </div>

                  {/* Greet Button */}
                  <Button
                    onClick={handleGreet}
                    disabled={!isNameValid || isLoading}
                    className="w-full h-14 text-lg font-bold uppercase tracking-wider bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 disabled:text-zinc-600 transition-all"
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-3">
                        <FiLoader className="animate-spin text-xl" />
                        Greeting...
                      </span>
                    ) : (
                      'Greet Me'
                    )}
                  </Button>

                  {/* Error Display */}
                  {error && (
                    <div className="p-4 bg-red-950 border-2 border-red-600 text-red-200">
                      <p className="font-medium">{error}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Chat/Conversation Area */
            <div className="space-y-6">
              {/* Messages Container */}
              <Card className="bg-zinc-950 border-2 border-zinc-800 shadow-2xl">
                <CardContent className="p-6">
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {messages.map((message, index) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-300`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div
                          className={`max-w-[80%] p-4 border-2 ${
                            message.role === 'user'
                              ? 'bg-zinc-900 border-zinc-700 text-white'
                              : 'bg-black border-red-600 text-white'
                          }`}
                        >
                          {/* Time-of-day indicator for assistant messages */}
                          {message.role === 'assistant' && message.time_of_day && (
                            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-zinc-800">
                              <BsCircleFill
                                className="text-xs"
                                style={{ color: getTimeColor(message.time_of_day) }}
                              />
                              <span className="text-xs uppercase tracking-wide text-gray-500">
                                {message.time_of_day}
                              </span>
                            </div>
                          )}

                          <p className="text-base leading-relaxed whitespace-pre-wrap">
                            {message.content}
                          </p>

                          <p className="text-xs text-gray-500 mt-2">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Loading indicator */}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-black border-2 border-red-600 p-4">
                          <FiLoader className="animate-spin text-xl text-red-600" />
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>
                </CardContent>
              </Card>

              {/* Message Input Section */}
              <Card className="bg-zinc-950 border-2 border-zinc-800 shadow-2xl">
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <Input
                      ref={messageInputRef}
                      type="text"
                      placeholder="Type your message..."
                      value={followUpMessage}
                      onChange={(e) => setFollowUpMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      disabled={isLoading}
                      className="flex-1 bg-black border-2 border-zinc-700 focus:border-red-600 text-white h-12 px-4 placeholder:text-gray-600 transition-colors"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!followUpMessage.trim() || isLoading}
                      className="w-12 h-12 bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 disabled:text-zinc-600 transition-all p-0"
                    >
                      {isLoading ? (
                        <FiLoader className="animate-spin text-xl" />
                      ) : (
                        <FiSend className="text-xl" />
                      )}
                    </Button>
                  </div>

                  {/* Error Display */}
                  {error && (
                    <div className="mt-3 p-3 bg-red-950 border-2 border-red-600 text-red-200 text-sm">
                      <p className="font-medium">{error}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Reset Button */}
              <div className="text-center">
                <Button
                  onClick={() => {
                    setHasGreeted(false)
                    setMessages([])
                    setName('')
                    setFollowUpMessage('')
                    setError(null)
                    setTimeout(() => nameInputRef.current?.focus(), 100)
                  }}
                  variant="outline"
                  className="border-2 border-zinc-700 hover:border-yellow-500 hover:bg-zinc-900 text-yellow-500 font-medium uppercase tracking-wider"
                >
                  Start New Conversation
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Swiss Design Grid */}
        <footer className="mt-12 text-center">
          <div className="inline-flex gap-2 items-center">
            <div className="w-2 h-2 bg-red-600"></div>
            <div className="w-2 h-2 bg-yellow-500"></div>
            <div className="w-2 h-2 bg-white"></div>
          </div>
        </footer>
      </div>
    </div>
  )
}
