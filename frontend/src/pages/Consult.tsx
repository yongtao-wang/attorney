import type { ChatMessage, LawyerMatchResult } from '@/types'
import { List, Loader2, MessageSquare, PanelLeftOpen, Search } from 'lucide-react'
import { consultStream, matchLawyers } from '@/lib/api'
import { useCallback, useState } from 'react'

import { Button } from '@/components/ui/button'
import { ChatPanel } from '@/components/chat/ChatPanel'
import { LawyerListPanel } from '@/components/lawyer/LawyerListPanel'
import { useTranslation } from 'react-i18next'

type ConsultPhase = 'chat' | 'split'
type MobileTab = 'lawyers' | 'chat'

export default function Consult() {
  const { t } = useTranslation()

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Match state
  const [matches, setMatches] = useState<LawyerMatchResult[]>([])
  const [selectedLawyerId, setSelectedLawyerId] = useState<string>()
  const [isMatching, setIsMatching] = useState(false)

  // Layout state
  const [phase, setPhase] = useState<ConsultPhase>('chat')
  const [showPanel, setShowPanel] = useState(true)
  const [mobileTab, setMobileTab] = useState<MobileTab>('lawyers')

  // Send message (works in both phases)
  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    try {
      let assistantContent = ''
      setMessages([...newMessages, { role: 'assistant', content: '' }])

      for await (const chunk of consultStream(userMessage.content, messages)) {
        assistantContent += chunk
        setMessages([
          ...newMessages,
          { role: 'assistant', content: assistantContent },
        ])
      }
    } catch {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: t('common.error') },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, messages, t])

  // Trigger lawyer matching
  const handleMatch = useCallback(async () => {
    if (messages.length === 0 || isMatching) return
    setIsMatching(true)
    try {
      const result = await matchLawyers(messages)
      setMatches(result.matches)

      // Enter split-screen phase
      setPhase('split')
      setShowPanel(true)
      setMobileTab('lawyers')

      // Add a message about the match results
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: t('consult.matchResultIntro', {
            count: result.matches.length,
            caseType: result.case_type,
          }),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: t('common.error') },
      ])
    } finally {
      setIsMatching(false)
    }
  }, [messages, isMatching, t])

  // Select a lawyer from the list → inject context into chat
  const handleSelectLawyer = useCallback(
    (match: LawyerMatchResult) => {
      setSelectedLawyerId(match.lawyer.id)
      // On mobile, switch to chat tab when a lawyer is selected
      setMobileTab('chat')

      // Insert a contextual message so the user can ask about this lawyer
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: t('consult.lawyerContext', {
            name: match.lawyer.name,
            firm: match.lawyer.firm,
            specialties: match.lawyer.specialties.join('、'),
            years: match.lawyer.years_of_practice,
            score: match.match_score,
            reason: match.match_reason,
          }),
        },
      ])
    },
    [t],
  )

  // Collapse/expand left panel
  const handleCollapsePanel = useCallback(() => {
    setShowPanel(false)
  }, [])

  const handleExpandPanel = useCallback(() => {
    setShowPanel(true)
  }, [])

  // ─── Phase 1: Full-screen Chat ─────────────────────────────────
  if (phase === 'chat') {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8 h-[calc(100vh-8rem)] flex flex-col">
        <div className="mb-4 shrink-0">
          <h1 className="text-2xl font-bold">{t('consult.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t('consult.disclaimer')}
          </p>
        </div>

        <div className="flex-1 min-h-0 border rounded-lg overflow-hidden">
          <ChatPanel
            messages={messages}
            input={input}
            onInputChange={setInput}
            onSend={handleSend}
            isLoading={isLoading}
          />
        </div>

        {/* Match trigger button */}
        {messages.length >= 2 && (
          <div className="mt-3 flex justify-center shrink-0">
            <Button
              onClick={handleMatch}
              disabled={isLoading || isMatching}
              className="gap-2"
            >
              {isMatching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              {isMatching ? t('consult.matching') : t('consult.startMatch')}
            </Button>
          </div>
        )}
      </div>
    )
  }

  // ─── Phase 2: Split-screen Mode ────────────────────────────────
  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Mobile Tab Bar */}
      <div className="md:hidden flex border-b shrink-0">
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
            mobileTab === 'lawyers'
              ? 'text-primary border-b-2 border-primary'
              : 'text-muted-foreground'
          }`}
          onClick={() => setMobileTab('lawyers')}
        >
          <List className="h-4 w-4" />
          {t('consult.lawyerListTab')}
          {matches.length > 0 && (
            <span className="bg-primary text-primary-foreground text-xs rounded-full px-1.5 py-0.5">
              {matches.length}
            </span>
          )}
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
            mobileTab === 'chat'
              ? 'text-primary border-b-2 border-primary'
              : 'text-muted-foreground'
          }`}
          onClick={() => setMobileTab('chat')}
        >
          <MessageSquare className="h-4 w-4" />
          {t('consult.chatTab')}
        </button>
      </div>

      {/* Desktop: Side-by-side layout */}
      <div className="flex-1 flex min-h-0">
        {/* Left Panel: Lawyer List (Desktop) */}
        <div
          className={`hidden md:block transition-all duration-300 ease-in-out ${
            showPanel ? 'w-1/2' : 'w-0 min-w-0 overflow-hidden'
          }`}
        >
          {showPanel && (
            <LawyerListPanel
              matches={matches}
              selectedLawyerId={selectedLawyerId}
              onSelectLawyer={handleSelectLawyer}
              onCollapse={handleCollapsePanel}
            />
          )}
        </div>
        {/* Left Panel: Lawyer List (Mobile) */}
        <div
          className={`md:hidden flex-1 ${
            mobileTab === 'lawyers' ? 'block' : 'hidden'
          }`}
        >
          <LawyerListPanel
            matches={matches}
            selectedLawyerId={selectedLawyerId}
            onSelectLawyer={handleSelectLawyer}
            onCollapse={() => setMobileTab('chat')}
          />
        </div>

        {/* Right Panel: Chat (Desktop) */}
        <div className={`hidden md:flex flex-col min-w-0 ${showPanel ? 'w-1/2' : 'flex-1'}`}>
          {!showPanel && (
            <div className="px-3 py-2 border-b flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2"
                onClick={handleExpandPanel}
              >
                <PanelLeftOpen className="h-4 w-4" />
                {t('consult.showLawyers', { count: matches.length })}
              </Button>
            </div>
          )}
          <div className="flex-1 min-h-0">
            <ChatPanel
              messages={messages}
              input={input}
              onInputChange={setInput}
              onSend={handleSend}
              isLoading={isLoading}
              compact
            />
          </div>
        </div>
        {/* Right Panel: Chat (Mobile) */}
        <div
          className={`md:hidden flex-1 flex flex-col min-h-0 ${
            mobileTab === 'chat' ? 'flex' : 'hidden'
          }`}
        >
          <ChatPanel
            messages={messages}
            input={input}
            onInputChange={setInput}
            onSend={handleSend}
            isLoading={isLoading}
            compact
          />
        </div>
      </div>
    </div>
  )
}
