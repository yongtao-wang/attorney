import { useEffect, useRef } from 'react'

import { Bot } from 'lucide-react'
import { ChatInput } from './ChatInput'
import { ChatMessage } from './ChatMessage'
import type { ChatMessage as ChatMessageType } from '@/types'
import { useTranslation } from 'react-i18next'

interface ChatPanelProps {
  messages: ChatMessageType[]
  input: string
  onInputChange: (value: string) => void
  onSend: () => void
  isLoading: boolean
  /** Whether this panel is in split-screen mode (right side) */
  compact?: boolean
}

export function ChatPanel({
  messages,
  input,
  onInputChange,
  onSend,
  isLoading,
  compact = false,
}: ChatPanelProps) {
  const { t } = useTranslation()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex flex-col h-full">
      {/* Header - only in compact/split mode */}
      {compact && (
        <div className="px-4 py-3 border-b shrink-0">
          <h2 className="text-sm font-semibold">{t('consult.title')}</h2>
          <p className="text-xs text-muted-foreground">{t('consult.disclaimer')}</p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t('consult.placeholder')}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t shrink-0">
        <ChatInput
          value={input}
          onChange={onInputChange}
          onSend={onSend}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
