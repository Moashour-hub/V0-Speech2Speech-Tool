"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Users, Clock, MessageCircle, TrendingUp, Calendar, Search, Plus, Eye, BarChart3, User } from "lucide-react"

interface CustomerSession {
  id: string
  customerName: string
  customerEmail: string
  presentationId: string
  presentationTitle: string
  startTime: Date
  endTime?: Date
  duration: number
  messageCount: number
  engagement: "low" | "medium" | "high"
  status: "active" | "completed" | "paused"
  notes: string
  conversationHistory: Array<{
    role: "user" | "assistant"
    content: string
    timestamp: Date
  }>
}

interface CustomerSessionManagerProps {
  onStartNewSession?: (session: CustomerSession) => void
}

export default function CustomerSessionManager({ onStartNewSession }: CustomerSessionManagerProps) {
  const [sessions, setSessions] = useState<CustomerSession[]>([])
  const [activeTab, setActiveTab] = useState("overview")
  const [searchTerm, setSearchTerm] = useState("")
  const [newCustomerName, setNewCustomerName] = useState("")
  const [newCustomerEmail, setNewCustomerEmail] = useState("")
  const [selectedSession, setSelectedSession] = useState<CustomerSession | null>(null)

  useEffect(() => {
    const savedSessions = localStorage.getItem("customerSessions")
    if (savedSessions) {
      const parsedSessions = JSON.parse(savedSessions).map((session: any) => ({
        ...session,
        startTime: new Date(session.startTime),
        endTime: session.endTime ? new Date(session.endTime) : undefined,
        conversationHistory: session.conversationHistory.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      }))
      setSessions(parsedSessions)
    }
  }, [])

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem("customerSessions", JSON.stringify(sessions))
    }
  }, [sessions])

  const createNewSession = () => {
    if (!newCustomerName.trim()) return

    const newSession: CustomerSession = {
      id: Date.now().toString(),
      customerName: newCustomerName,
      customerEmail: newCustomerEmail,
      presentationId: "",
      presentationTitle: "Neue Präsentation",
      startTime: new Date(),
      duration: 0,
      messageCount: 0,
      engagement: "low",
      status: "active",
      notes: "",
      conversationHistory: [],
    }

    setSessions((prev) => [newSession, ...prev])
    setNewCustomerName("")
    setNewCustomerEmail("")

    if (onStartNewSession) {
      onStartNewSession(newSession)
    }
  }

  const updateSession = (sessionId: string, updates: Partial<CustomerSession>) => {
    setSessions((prev) => prev.map((session) => (session.id === sessionId ? { ...session, ...updates } : session)))
  }

  const endSession = (sessionId: string) => {
    const session = sessions.find((s) => s.id === sessionId)
    if (session) {
      updateSession(sessionId, {
        status: "completed",
        endTime: new Date(),
        duration: Math.floor((Date.now() - session.startTime.getTime()) / 1000),
      })
    }
  }

  const filteredSessions = sessions.filter(
    (session) =>
      session.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.presentationTitle.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const activeSessionsCount = sessions.filter((s) => s.status === "active").length
  const totalSessions = sessions.length
  const avgDuration =
    sessions.length > 0 ? Math.floor(sessions.reduce((acc, s) => acc + s.duration, 0) / sessions.length) : 0
  const avgEngagement = (sessions.filter((s) => s.engagement === "high").length / Math.max(sessions.length, 1)) * 100

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getEngagementColor = (engagement: string) => {
    switch (engagement) {
      case "high":
        return "bg-green-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-600"
      case "completed":
        return "bg-blue-600"
      case "paused":
        return "bg-yellow-600"
      default:
        return "bg-gray-600"
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Customer Session Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Übersicht</TabsTrigger>
              <TabsTrigger value="sessions">Sessions</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="new">Neue Session</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* Key Metrics */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-green-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Aktive Sessions</p>
                        <p className="text-2xl font-bold">{activeSessionsCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Gesamt Sessions</p>
                        <p className="text-2xl font-bold">{totalSessions}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Ø Dauer</p>
                        <p className="text-2xl font-bold">{formatDuration(avgDuration)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-cyan-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">High Engagement</p>
                        <p className="text-2xl font-bold">{Math.round(avgEngagement)}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Sessions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Aktuelle Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {sessions.slice(0, 5).map((session) => (
                        <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              <div>
                                <p className="font-medium">{session.customerName}</p>
                                <p className="text-sm text-muted-foreground">{session.presentationTitle}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(session.status)}>{session.status}</Badge>
                            <Badge variant="outline" className={getEngagementColor(session.engagement)}>
                              {session.engagement}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sessions" className="space-y-4">
              {/* Search */}
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <Input
                  placeholder="Suche nach Kunde, Email oder Präsentation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-md"
                />
              </div>

              {/* Sessions List */}
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {filteredSessions.map((session) => (
                    <Card key={session.id} className="hover:bg-accent/50 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{session.customerName}</h3>
                              <Badge className={getStatusColor(session.status)} variant="secondary">
                                {session.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{session.customerEmail}</p>
                            <p className="text-sm">{session.presentationTitle}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDuration(session.duration)}
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageCircle className="h-3 w-3" />
                                {session.messageCount} Nachrichten
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {session.startTime.toLocaleDateString("de-DE")}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => setSelectedSession(session)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            {session.status === "active" && (
                              <Button size="sm" variant="destructive" onClick={() => endSession(session.id)}>
                                Beenden
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Engagement Verteilung
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {["high", "medium", "low"].map((level) => {
                        const count = sessions.filter((s) => s.engagement === level).length
                        const percentage = totalSessions > 0 ? (count / totalSessions) * 100 : 0
                        return (
                          <div key={level} className="flex items-center justify-between">
                            <span className="capitalize">{level}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${getEngagementColor(level)}`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-sm text-muted-foreground">{count}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Session Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {["active", "completed", "paused"].map((status) => {
                        const count = sessions.filter((s) => s.status === status).length
                        const percentage = totalSessions > 0 ? (count / totalSessions) * 100 : 0
                        return (
                          <div key={status} className="flex items-center justify-between">
                            <span className="capitalize">{status}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${getStatusColor(status)}`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-sm text-muted-foreground">{count}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="new" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Neue Customer Session starten
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="customerName">Kundenname *</Label>
                      <Input
                        id="customerName"
                        value={newCustomerName}
                        onChange={(e) => setNewCustomerName(e.target.value)}
                        placeholder="Max Mustermann"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customerEmail">Email</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        value={newCustomerEmail}
                        onChange={(e) => setNewCustomerEmail(e.target.value)}
                        placeholder="max@example.com"
                      />
                    </div>
                  </div>
                  <Button onClick={createNewSession} disabled={!newCustomerName.trim()} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Session starten
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Session Detail Modal */}
      {selectedSession && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Session Details: {selectedSession.customerName}</CardTitle>
              <Button variant="outline" onClick={() => setSelectedSession(null)}>
                Schließen
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label>Kunde</Label>
                <p className="font-medium">{selectedSession.customerName}</p>
                <p className="text-sm text-muted-foreground">{selectedSession.customerEmail}</p>
              </div>
              <div>
                <Label>Präsentation</Label>
                <p className="font-medium">{selectedSession.presentationTitle}</p>
              </div>
              <div>
                <Label>Dauer</Label>
                <p className="font-medium">{formatDuration(selectedSession.duration)}</p>
              </div>
              <div>
                <Label>Nachrichten</Label>
                <p className="font-medium">{selectedSession.messageCount}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sessionNotes">Notizen</Label>
              <Textarea
                id="sessionNotes"
                value={selectedSession.notes}
                onChange={(e) => updateSession(selectedSession.id, { notes: e.target.value })}
                placeholder="Notizen zur Session..."
                rows={3}
              />
            </div>

            {selectedSession.conversationHistory.length > 0 && (
              <div>
                <Label>Gesprächsverlauf</Label>
                <ScrollArea className="h-40 mt-2 border rounded-lg p-3">
                  <div className="space-y-2">
                    {selectedSession.conversationHistory.slice(-10).map((msg, index) => (
                      <div key={index} className="text-sm">
                        <span className="font-medium">{msg.role === "user" ? "Kunde" : "AI"}:</span>
                        <span className="ml-2">{msg.content}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
