"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  MessageCircle,
  Clock,
  Users,
  Activity,
  AlertCircle,
} from "lucide-react"
import type SpeechRecognition from "speech-recognition"

interface LiveConversationProps {
  presentationContent?: string
  presentationTitle?: string
  onConversationUpdate?: (metrics: ConversationMetrics) => void
}

interface ConversationMetrics {
  totalMessages: number
  conversationDuration: number
  customerEngagement: "low" | "medium" | "high"
  lastActivity: Date
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  isStreaming?: boolean
}

export default function LiveConversation({
  presentationContent,
  presentationTitle,
  onConversationUpdate,
}: LiveConversationProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentTranscript, setCurrentTranscript] = useState("")
  const [streamingResponse, setStreamingResponse] = useState("")
  const [conversationStartTime, setConversationStartTime] = useState<Date | null>(null)
  const [conversationDuration, setConversationDuration] = useState(0)
  const [voiceLevel, setVoiceLevel] = useState(0)
  const [microphonePermission, setMicrophonePermission] = useState<"granted" | "denied" | "prompt" | "unknown">(
    "unknown",
  )
  const [speechError, setSpeechError] = useState<string | null>(null)

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (conversationStartTime && !durationIntervalRef.current) {
      durationIntervalRef.current = setInterval(() => {
        const duration = Math.floor((Date.now() - conversationStartTime.getTime()) / 1000)
        setConversationDuration(duration)

        // Update parent component with metrics
        if (onConversationUpdate) {
          const engagement = messages.length > 10 ? "high" : messages.length > 5 ? "medium" : "low"
          onConversationUpdate({
            totalMessages: messages.length,
            conversationDuration: duration,
            customerEngagement: engagement,
            lastActivity: new Date(),
          })
        }
      }, 1000)
    }

    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current)
      }
    }
  }, [conversationStartTime, messages.length, onConversationUpdate])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = "de-DE"

        recognitionRef.current.onresult = (event) => {
          let interimTranscript = ""
          let finalTranscript = ""

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript
            } else {
              interimTranscript += transcript
            }
          }

          setCurrentTranscript(finalTranscript || interimTranscript)

          if (finalTranscript) {
            handleAIConversation(finalTranscript)
          }
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
          setVoiceLevel(0)
        }

        recognitionRef.current.onerror = (event) => {
          console.error("Speech recognition error:", event.error)
          setIsListening(false)
          setVoiceLevel(0)

          switch (event.error) {
            case "not-allowed":
              setSpeechError("Mikrofon-Zugriff verweigert. Bitte erlauben Sie den Zugriff.")
              setMicrophonePermission("denied")
              break
            case "no-speech":
              setSpeechError("Keine Sprache erkannt. Versuchen Sie es erneut.")
              break
            case "audio-capture":
              setSpeechError("Mikrofon nicht verfügbar. Überprüfen Sie Ihre Geräte-Einstellungen.")
              break
            case "network":
              setSpeechError("Netzwerkfehler. Überprüfen Sie Ihre Internetverbindung.")
              break
            default:
              setSpeechError(`Spracherkennung-Fehler: ${event.error}`)
          }
        }
      } else {
        setSpeechError("Spracherkennung wird von diesem Browser nicht unterstützt.")
      }

      synthRef.current = window.speechSynthesis
    }
  }, [])

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages, streamingResponse])

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }, [])

  const startConversation = useCallback(() => {
    if (!conversationStartTime) {
      setConversationStartTime(new Date())
    }
    setIsPaused(false)
  }, [conversationStartTime])

  const pauseConversation = useCallback(() => {
    setIsPaused(true)
    stopListening()
    stopSpeaking()
  }, [stopSpeaking])

  const resetConversation = useCallback(() => {
    setMessages([])
    setCurrentTranscript("")
    setStreamingResponse("")
    setConversationStartTime(null)
    setConversationDuration(0)
    setIsPaused(false)
    stopListening()
    stopSpeaking()
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current)
      durationIntervalRef.current = null
    }
  }, [stopSpeaking])

  const requestMicrophonePermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((track) => track.stop()) // Stop the stream immediately
      setMicrophonePermission("granted")
      setSpeechError(null)
      return true
    } catch (error) {
      console.error("Microphone permission error:", error)
      setMicrophonePermission("denied")
      setSpeechError(
        "Mikrofon-Zugriff verweigert. Bitte erlauben Sie den Mikrofon-Zugriff in Ihren Browser-Einstellungen.",
      )
      return false
    }
  }, [])

  const startListening = useCallback(async () => {
    if (microphonePermission === "unknown" || microphonePermission === "denied") {
      const hasPermission = await requestMicrophonePermission()
      if (!hasPermission) return
    }

    if (recognitionRef.current && !isListening && !isPaused) {
      try {
        if (synthRef.current) {
          synthRef.current.cancel()
          setIsSpeaking(false)
        }

        setIsListening(true)
        setCurrentTranscript("")
        setSpeechError(null)
        recognitionRef.current.start()

        // Simulate voice level for visual feedback
        const levelInterval = setInterval(() => {
          setVoiceLevel(Math.random() * 100)
        }, 100)

        setTimeout(() => clearInterval(levelInterval), 5000)
      } catch (error) {
        console.error("Failed to start speech recognition:", error)
        setIsListening(false)
        setSpeechError("Spracherkennung konnte nicht gestartet werden.")
      }
    }
  }, [isListening, isPaused, microphonePermission, requestMicrophonePermission])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
      setVoiceLevel(0)
    }
  }, [isListening])

  const handleAIConversation = async (userMessage: string) => {
    if (isPaused) return

    setIsProcessing(true)
    setStreamingResponse("")

    // Add user message immediately
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userMessage,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setCurrentTranscript("")

    try {
      const response = await fetch("/api/ai-conversation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          presentationContent,
          conversationHistory: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI response")
      }

      // Handle streaming response with real-time updates
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          fullResponse += chunk
          setStreamingResponse(fullResponse)
        }
      }

      // Add complete AI response
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: fullResponse,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMsg])
      setStreamingResponse("")

      // Speak the response if not paused
      if (!isPaused) {
        speakText(fullResponse)
      }
    } catch (error) {
      console.error("Error in AI conversation:", error)
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        role: "assistant",
        content: "Entschuldigung, es gab einen Fehler bei der Verarbeitung Ihrer Anfrage.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setIsProcessing(false)
    }
  }

  const speakText = useCallback(
    (text: string) => {
      if (synthRef.current && text && !isPaused) {
        synthRef.current.cancel()

        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = "de-DE"
        utterance.rate = 0.9
        utterance.pitch = 1

        utterance.onstart = () => setIsSpeaking(true)
        utterance.onend = () => setIsSpeaking(false)
        utterance.onerror = () => setIsSpeaking(false)

        synthRef.current.speak(utterance)
      }
    },
    [isPaused],
  )

  const startPresentationPitch = useCallback(() => {
    startConversation()
    const pitchMessage = `Bitte beginne mit der Präsentation von "${presentationTitle || "unserer Präsentation"}" und pitche sie professionell.`
    handleAIConversation(pitchMessage)
  }, [presentationTitle, startConversation])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-6">
      {/* Error Display */}
      {speechError && (
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="h-4 w-4" />
              <p className="text-sm font-medium">{speechError}</p>
            </div>
            {microphonePermission === "denied" && (
              <Button onClick={requestMicrophonePermission} variant="outline" size="sm" className="mt-2 bg-transparent">
                Mikrofon-Zugriff erneut anfordern
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Live Conversation Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Live Conversation Interface
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDuration(conversationDuration)}
              </div>
              <div className="flex items-center gap-1">
                <MessageCircle className="h-4 w-4" />
                {messages.length}
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Primary Controls */}
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={startPresentationPitch}
              disabled={isProcessing || isPaused}
              className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800"
            >
              <Play className="h-4 w-4 mr-2" />
              Präsentation starten
            </Button>

            <Button
              onClick={isPaused ? startConversation : pauseConversation}
              disabled={isProcessing}
              variant={isPaused ? "default" : "secondary"}
            >
              {isPaused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
              {isPaused ? "Fortsetzen" : "Pausieren"}
            </Button>

            <Button onClick={resetConversation} variant="outline" disabled={isProcessing}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Zurücksetzen
            </Button>
          </div>

          {/* Voice Controls */}
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={isListening ? stopListening : startListening}
              disabled={isProcessing || isPaused}
              variant={isListening ? "destructive" : "outline"}
            >
              {isListening ? <MicOff className="h-4 w-4 mr-2" /> : <Mic className="h-4 w-4 mr-2" />}
              {isListening ? "Stoppen" : "Sprechen"}
            </Button>

            <Button
              onClick={isSpeaking ? stopSpeaking : () => {}}
              disabled={!isSpeaking || isPaused}
              variant={isSpeaking ? "destructive" : "outline"}
            >
              {isSpeaking ? <VolumeX className="h-4 w-4 mr-2" /> : <Volume2 className="h-4 w-4 mr-2" />}
              {isSpeaking ? "Audio stoppen" : "Bereit"}
            </Button>
          </div>

          {/* Status Indicators */}
          <div className="flex gap-2 flex-wrap">
            {isListening && (
              <Badge variant="destructive" className="animate-pulse">
                Hört zu...
              </Badge>
            )}
            {isSpeaking && <Badge className="bg-cyan-600 animate-pulse">Spricht...</Badge>}
            {isProcessing && (
              <Badge variant="secondary" className="animate-pulse">
                Verarbeitet...
              </Badge>
            )}
            {isPaused && <Badge variant="outline">Pausiert</Badge>}
          </div>

          {/* Voice Level Indicator */}
          {isListening && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mic className="h-4 w-4" />
                Stimmpegel
              </div>
              <Progress value={voiceLevel} className="h-2" />
            </div>
          )}

          {/* Current Transcript */}
          {currentTranscript && (
            <Card className="bg-slate-50 dark:bg-slate-900 border-l-4 border-l-cyan-500">
              <CardContent className="pt-4">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Sie sprechen gerade:</p>
                <p className="font-medium">{currentTranscript}</p>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Live Conversation Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Live Gesprächsverlauf
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div key={message.id}>
                  <div className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] p-4 rounded-lg ${
                        message.role === "user"
                          ? "bg-slate-100 dark:bg-slate-800"
                          : "bg-gradient-to-r from-cyan-50 to-amber-50 dark:from-cyan-950 dark:to-amber-950"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {message.role === "user" ? "Kunde" : "AI Assistent"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {message.timestamp.toLocaleTimeString("de-DE")}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed">{message.content}</p>
                    </div>
                  </div>
                  {index < messages.length - 1 && <Separator className="my-4" />}
                </div>
              ))}

              {/* Streaming Response */}
              {streamingResponse && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] p-4 rounded-lg bg-gradient-to-r from-cyan-50 to-amber-50 dark:from-cyan-950 dark:to-amber-950 border-2 border-cyan-200 dark:border-cyan-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs animate-pulse">
                        AI Assistent (schreibt...)
                      </Badge>
                    </div>
                    <p className="text-sm leading-relaxed">{streamingResponse}</p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
