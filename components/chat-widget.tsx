"use client"

import type React from "react"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Clock,
  Loader2,
  MessageCircle,
  MessageSquarePlus,
  MoveLeft,
  MoveRight,
  Send,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const CHAT_POSITION_STORAGE_KEY = "chat-widget-position"
const AUTHENTICATED_MESSAGE_LIMIT = 15

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
}

type ChatConversation = {
  id: string
  title: string
  messages: ChatMessage[]
}

type GuestContact = {
  name: string
  email: string
  phone: string
}

function renderInlineText(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }

    return <span key={index}>{part}</span>
  })
}

function ChatMessageContent({ content }: { content: string }) {
  const blocks = content.trim().split(/\n{2,}/)

  return (
    <div className="space-y-2 leading-6">
      {blocks.map((block, blockIndex) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
        const isBulletList = lines.length > 1 && lines.every((line) => /^[-*]\s+/.test(line))
        const isNumberedList = lines.length > 1 && lines.every((line) => /^\d+[.)]\s+/.test(line))

        if (isBulletList) {
          return (
            <ul key={blockIndex} className="list-disc space-y-1 pl-4">
              {lines.map((line, lineIndex) => (
                <li key={`${blockIndex}-${lineIndex}`}>{renderInlineText(line.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          )
        }

        if (isNumberedList) {
          return (
            <ol key={blockIndex} className="list-decimal space-y-1 pl-4">
              {lines.map((line, lineIndex) => (
                <li key={`${blockIndex}-${lineIndex}`}>{renderInlineText(line.replace(/^\d+[.)]\s+/, ""))}</li>
              ))}
            </ol>
          )
        }

        return (
          <p key={blockIndex} className="whitespace-pre-wrap">
            {renderInlineText(lines.join("\n"))}
          </p>
        )
      })}
    </div>
  )
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState<"left" | "right">(() => {
    if (typeof window === "undefined") {
      return "right"
    }

    const savedPosition = window.localStorage.getItem(CHAT_POSITION_STORAGE_KEY)
    return savedPosition === "left" || savedPosition === "right" ? savedPosition : "right"
  })
  const [view, setView] = useState<"menu" | "chat" | "history" | "guestContact">("menu")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string>()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [message, setMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [error, setError] = useState("")
  const [guestLimitReached, setGuestLimitReached] = useState(false)
  const [authenticatedLimitReached, setAuthenticatedLimitReached] = useState(false)
  const [guestContact, setGuestContact] = useState<GuestContact>({
    name: "",
    email: "",
    phone: "",
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const guestNameInputRef = useRef<HTMLInputElement>(null)
  const messageInputRef = useRef<HTMLTextAreaElement>(null)

  const positionClass = position === "left" ? "left-4 sm:left-6" : "right-4 sm:right-6"
  const nextPosition = position === "left" ? "right" : "left"
  const MoveIcon = nextPosition === "left" ? MoveLeft : MoveRight
  const authenticatedMessageCount = messages.filter((item) => item.role === "user").length
  const isAuthenticatedConversationFull =
    isAuthenticated && (authenticatedLimitReached || authenticatedMessageCount >= AUTHENTICATED_MESSAGE_LIMIT)
  const canSend = message.trim().length > 0 && !isSending && !guestLimitReached && !isAuthenticatedConversationFull

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId),
    [activeConversationId, conversations],
  )

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" })
  }, [messages, isSending, error, guestLimitReached, authenticatedLimitReached])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    if (view === "guestContact") {
      guestNameInputRef.current?.focus()
    }

    if (view === "chat" && !guestLimitReached && !isAuthenticatedConversationFull) {
      messageInputRef.current?.focus()
    }
  }, [isAuthenticatedConversationFull, guestLimitReached, isOpen, view])

  const moveChatButton = () => {
    setPosition(nextPosition)
    window.localStorage.setItem(CHAT_POSITION_STORAGE_KEY, nextPosition)
  }

  const loadConversations = async () => {
    setIsLoadingHistory(true)
    setError("")

    try {
      const response = await fetch("/api/chat")
      const data = await response.json()

      setIsAuthenticated(Boolean(data.isAuthenticated))
      setConversations(data.conversations ?? [])
    } catch {
      setError("Chat history could not be loaded.")
    } finally {
      setIsLoadingHistory(false)
    }
  }

  const openHistory = () => {
    setView("history")
    loadConversations()
  }

  const startNewConversation = () => {
    setActiveConversationId(undefined)
    setMessages([])
    setMessage("")
    setError("")
    setGuestLimitReached(false)
    setAuthenticatedLimitReached(false)
    setView(isAuthenticated ? "chat" : "guestContact")
  }

  const startGuestConversation = (event: React.FormEvent) => {
    event.preventDefault()

    if (!guestContact.name.trim() || !guestContact.email.trim()) {
      setError("Name and email are required to start a chat.")
      return
    }

    setError("")
    setView("chat")
  }

  const openConversation = (conversation: ChatConversation) => {
    setActiveConversationId(conversation.id)
    setMessages(conversation.messages)
    setMessage("")
    setError("")
    setGuestLimitReached(false)
    setAuthenticatedLimitReached(
      conversation.messages.filter((conversationMessage) => conversationMessage.role === "user").length >=
        AUTHENTICATED_MESSAGE_LIMIT,
    )
    setView("chat")
  }

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault()

    const content = message.trim()

    if (!content || isSending || guestLimitReached || isAuthenticatedConversationFull) {
      return
    }

    const optimisticMessage: ChatMessage = {
      id: `pending-${Date.now()}`,
      role: "user",
      content,
    }

    setMessages((currentMessages) => [...currentMessages, optimisticMessage])
    setMessage("")
    setIsSending(true)
    setError("")

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConversationId,
          message: content,
          currentPath: window.location.pathname,
          guestContact: isAuthenticated
            ? undefined
            : {
                name: guestContact.name.trim(),
                email: guestContact.email.trim(),
                phone: guestContact.phone.trim() || undefined,
              },
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        setGuestLimitReached(Boolean(data.guestLimitReached))
        setAuthenticatedLimitReached(Boolean(data.authenticatedLimitReached))
        setError(data.message ?? data.error ?? "Chat is not available right now.")
        setMessages((currentMessages) => currentMessages.filter((item) => item.id !== optimisticMessage.id))
        return
      }

      setIsAuthenticated(Boolean(data.isAuthenticated))
      setGuestLimitReached(Boolean(data.guestLimitReached))
      setAuthenticatedLimitReached(Boolean(data.authenticatedLimitReached))
      setActiveConversationId(data.conversationId)
      setMessages((currentMessages) => [
        ...currentMessages.filter((item) => item.id !== optimisticMessage.id),
        ...(data.messages ?? []),
      ])

      if (data.isAuthenticated) {
        await loadConversations()
      }
    } catch {
      setError("Chat is not available right now.")
      setMessages((currentMessages) => currentMessages.filter((item) => item.id !== optimisticMessage.id))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className={cn("fixed bottom-4 sm:bottom-6 z-60", positionClass)}>
      {isOpen ? (
        <section
          className="flex h-[min(640px,calc(100vh-2rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-xl"
          aria-label="M14 inc website chat"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold">M14 inc chat</h2>
              <p className="truncate text-xs text-muted-foreground">Only answers questions about this website</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat options"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {view === "menu" && (
            <div className="space-y-2 p-3">
              <Button variant="ghost" className="h-auto w-full justify-start px-3 py-3 text-left" onClick={startNewConversation}>
                <MessageSquarePlus className="h-4 w-4 text-accent" />
                <span>Open a new chat conversation</span>
              </Button>
              {isAuthenticated ? (
                <Button
                  variant="ghost"
                  className="h-auto w-full justify-start px-3 py-3 text-left"
                  onClick={openHistory}
                >
                  <Clock className="h-4 w-4 text-accent" />
                  <span>History of conversations</span>
                </Button>
              ) : null}
              <Button
                variant="ghost"
                className="h-auto w-full justify-start px-3 py-3 text-left"
                onClick={moveChatButton}
              >
                <MoveIcon className="h-4 w-4 text-accent" />
                <span>Move chat to bottom {nextPosition}</span>
              </Button>
            </div>
          )}

          {view === "guestContact" && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                <Button variant="ghost" size="icon" className="size-8" onClick={() => setView("menu")} aria-label="Back to chat menu">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium">Start guest chat</span>
              </div>

              <form onSubmit={startGuestConversation} className="space-y-4 p-4">
                <div className="rounded-md border border-accent/20 bg-accent/5 p-3 text-xs text-muted-foreground">
                  Please share your contact details before starting the preview chat. Name and email are required.
                </div>

                <div className="space-y-2">
                  <label htmlFor="guest-chat-name" className="text-sm font-medium">
                    Name
                  </label>
                  <Input
                    id="guest-chat-name"
                    ref={guestNameInputRef}
                    value={guestContact.name}
                    onChange={(event) => setGuestContact((current) => ({ ...current, name: event.target.value }))}
                    required
                    placeholder="Your name"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="guest-chat-email" className="text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="guest-chat-email"
                    type="email"
                    value={guestContact.email}
                    onChange={(event) => setGuestContact((current) => ({ ...current, email: event.target.value }))}
                    required
                    placeholder="you@company.com"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="guest-chat-phone" className="text-sm font-medium">
                    Phone <span className="text-muted-foreground">(optional)</span>
                  </label>
                  <Input
                    id="guest-chat-phone"
                    type="tel"
                    value={guestContact.phone}
                    onChange={(event) => setGuestContact((current) => ({ ...current, phone: event.target.value }))}
                    placeholder="+1 555 123 4567"
                  />
                </div>

                {error ? (
                  <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                    {error}
                  </div>
                ) : null}

                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  Continue to chat
                </Button>
              </form>
            </div>
          )}

          {view === "history" && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                <Button variant="ghost" size="icon" className="size-8" onClick={() => setView("menu")} aria-label="Back to chat menu">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium">Conversation history</span>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-3">
                {isLoadingHistory ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading history
                  </div>
                ) : !isAuthenticated ? (
                  <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                    Guest chats are saved for the preview limit, but history is only available after signing in.
                  </div>
                ) : conversations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No conversations yet.</p>
                ) : (
                  <div className="space-y-2">
                    {conversations.map((conversation) => (
                      <Button
                        key={conversation.id}
                        variant="ghost"
                        className="h-auto w-full justify-start px-3 py-3 text-left"
                        onClick={() => openConversation(conversation)}
                      >
                        <span className="truncate">{conversation.title}</span>
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {view === "chat" && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                <Button variant="ghost" size="icon" className="size-8" onClick={() => setView("menu")} aria-label="Back to chat menu">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span className="truncate text-sm font-medium">{activeConversation?.title ?? "New conversation"}</span>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
                <div className="rounded-md border border-accent/20 bg-accent/5 p-3 text-xs text-muted-foreground">
                  This assistant only answers questions about the current M14 inc website: services, nearshore benefits,
                  technologies, case studies, jobs, and contact details.
                </div>

                {messages.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "max-w-[85%] rounded-lg px-3 py-2 text-sm",
                      item.role === "user"
                        ? "ml-auto bg-accent text-accent-foreground"
                        : "max-w-[92%] border border-border bg-muted text-foreground",
                    )}
                  >
                    {item.role === "assistant" ? <ChatMessageContent content={item.content} /> : item.content}
                  </div>
                ))}

                {isSending && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    M14 assistant is replying
                  </div>
                )}

                {error && (
                  <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                    {error}
                  </div>
                )}

                {guestLimitReached && !isAuthenticated && (
                  <div className="rounded-md border border-accent/30 bg-accent/10 p-3 text-sm">
                    <p className="mb-3 text-muted-foreground">
                      Want to continue this conversation or start new ones? Create an account to chat with the M14 inc
                      assistant without the preview limit.
                    </p>
                    <Button asChild size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                      <Link href="/auth">Sign up</Link>
                    </Button>
                  </div>
                )}
                {isAuthenticatedConversationFull && (
                  <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                    This conversation has reached the 15-message limit. Open a new chat conversation to keep going.
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={sendMessage} className="border-t border-border p-3">
                <Textarea
                  ref={messageInputRef}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault()
                      event.currentTarget.form?.requestSubmit()
                    }
                  }}
                  placeholder="Ask about M14 inc services, technologies, jobs, or contact details"
                  className="mb-2 max-h-28 min-h-16 resize-none text-sm"
                  disabled={isSending || guestLimitReached || isAuthenticatedConversationFull}
                />
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={!canSend}>
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </form>
            </div>
          )}
        </section>
      ) : (
        <Button
          size="icon"
          className="size-12 rounded-full bg-accent text-accent-foreground shadow-xl hover:bg-accent/90"
          onClick={() => {
            setIsOpen(true)
            loadConversations()
          }}
          aria-label="Open chat options"
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
      )}
    </div>
  )
}
