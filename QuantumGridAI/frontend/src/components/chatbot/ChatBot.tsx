import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Bot, User, Loader } from 'lucide-react'
import { api } from '../../lib/api'

const suggestedPrompts = [
  'Hey GridBuddy! What can you do?',
  'How was my energy usage this month?',
  'Give me tips to save on my bill',
  'Explain the quantum AI feature',
  'Tell me about my inverter status',
  'How does voltage monitoring work?',
]

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const handleSend = async (msg?: string) => {
    const text = msg || input
    if (!text.trim()) return
    setMessages(prev => [...prev, { role: 'user', content: text }])
    setInput('')
    setLoading(true)
    try {
      const res = await api.chat.send(text)
      setMessages(prev => [...prev, { role: 'assistant', content: res.response }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Oops! 😅 Something went wrong on my end. Can you try again? I promise I\'ll do better!' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-white flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 transition-all">
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 h-[500px] glass-card flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b theme-border bg-gradient-to-r from-primary-500/10 to-secondary-500/10">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                  <Bot size={14} className="text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>GridBuddy</h3>
                  <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Your smart energy assistant</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Bot size={16} className="text-primary-500 mt-0.5 flex-shrink-0" />
                    <div className="rounded-lg p-3 text-sm" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)' }}>
                      Hey there! 👋 I'm <strong>GridBuddy</strong> — your smart energy sidekick. I can help with your usage, bills, forecasts, inverter, voltage, quantum AI, and more. What's on your mind?
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {suggestedPrompts.map(prompt => (
                      <button key={prompt} onClick={() => handleSend(prompt)}
                        className="text-xs theme-bg hover:bg-white/10 theme-text-secondary hover:theme-text-primary px-3 py-1.5 rounded-full border theme-border transition-all">
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'assistant' && <Bot size={16} className="text-primary-500 mt-1 flex-shrink-0" />}
                  <div className={`rounded-lg p-3 text-sm max-w-[85%] ${
                    msg.role === 'user' ? 'bg-primary-500/20 theme-text-primary ml-8' : 'theme-bg theme-text-primary'
                  }`}>
                    {msg.content}
                  </div>
                  {msg.role === 'user' && <User size={16} className="text-primary-500 mt-1 flex-shrink-0" />}
                </div>
              ))}

              {loading && (
                <div className="flex gap-2">
                  <Bot size={16} className="text-primary-500 mt-1" />
                  <div className="theme-bg rounded-lg p-3 flex items-center gap-2">
                    <Loader size={14} className="animate-spin text-primary-500" />
                    <span className="text-sm theme-text-secondary">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="p-3 border-t theme-border">
              <div className="flex gap-2">
                <input type="text" value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Ask GridBuddy anything..."
                  className="flex-1 input-field text-sm py-2"
                />
                <button onClick={() => handleSend()} disabled={loading || !input.trim()}
                  className="w-10 h-10 rounded-lg bg-primary-500/20 text-primary-500 flex items-center justify-center hover:bg-primary-500/30 transition-colors disabled:opacity-50">
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
