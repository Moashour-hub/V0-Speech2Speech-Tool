"use client"

import { useState, useEffect } from "react"
import { Upload, Mic, FileText, Presentation, Users, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileUpload } from "@/components/file-upload"
import CustomerSessionManager from "@/components/customer-session-manager"
import Link from "next/link"

interface UploadedFile {
  id: string
  name: string
  type: "html" | "json" | "text"
  content: string
  size: number
  uploadedAt: Date
}

export default function Dashboard() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [showUpload, setShowUpload] = useState(false)
  const [activeTab, setActiveTab] = useState("presentations")

  // Load files from localStorage on component mount
  useEffect(() => {
    const savedFiles = localStorage.getItem("uploadedFiles")
    if (savedFiles) {
      const files = JSON.parse(savedFiles)
      // Convert uploadedAt strings back to Date objects
      const filesWithDates = files.map((file: any) => ({
        ...file,
        uploadedAt: new Date(file.uploadedAt),
      }))
      setUploadedFiles(filesWithDates)
    }
  }, [])

  // Save files to localStorage whenever uploadedFiles changes
  useEffect(() => {
    if (uploadedFiles.length > 0) {
      localStorage.setItem("uploadedFiles", JSON.stringify(uploadedFiles))
    }
  }, [uploadedFiles])

  const handleFileUpload = (file: UploadedFile) => {
    setUploadedFiles((prev) => [...prev, file])
  }

  const handleRemoveFile = (id: string) => {
    setUploadedFiles((prev) => {
      const newFiles = prev.filter((file) => file.id !== id)
      if (newFiles.length === 0) {
        localStorage.removeItem("uploadedFiles")
      } else {
        localStorage.setItem("uploadedFiles", JSON.stringify(newFiles))
      }
      return newFiles
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const loadExamplePresentation = () => {
    const examplePresentation: UploadedFile = {
      id: `example-${Date.now()}`,
      name: "Beispiel Business Pitch - Innovative KI-Lösung",
      type: "text",
      content: `# Innovative KI-Lösung für Ihr Unternehmen

## Über unser Produkt
Unsere revolutionäre KI-Plattform transformiert die Art, wie Unternehmen mit ihren Kunden kommunizieren. Mit modernster Speech-to-Speech Technologie ermöglichen wir natürliche, intelligente Gespräche in Echtzeit.

## Hauptvorteile
- **Echtzeit-Kommunikation**: Sofortige Antworten auf Kundenfragen
- **Natürliche Sprache**: Menschenähnliche Konversationen
- **Skalierbarkeit**: 24/7 Verfügbarkeit für alle Kunden
- **Kosteneffizienz**: Reduzierung der Personalkosten um bis zu 60%

## Zielgruppe
- Mittelständische Unternehmen
- E-Commerce Plattformen
- Kundenservice-Zentren
- Beratungsunternehmen

## Marktpotential
Der globale Markt für KI-basierte Kundenkommunikation wächst jährlich um 25% und wird bis 2027 ein Volumen von 15 Milliarden Euro erreichen.

## Unser Angebot
Wir bieten eine vollständig integrierte Lösung, die sich nahtlos in bestehende Systeme einfügt und sofort einsatzbereit ist.

## Nächste Schritte
Lassen Sie uns gemeinsam besprechen, wie unsere Lösung Ihr Unternehmen voranbringen kann. Vereinbaren Sie noch heute einen Termin für eine persönliche Demonstration.`,
      size: 1250,
      uploadedAt: new Date(),
    }

    setUploadedFiles((prev) => {
      // Check if example already exists
      const existingExample = prev.find((file) => file.name.includes("Beispiel Business Pitch"))
      if (existingExample) {
        return prev
      }
      return [...prev, examplePresentation]
    })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Mic className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Speech2Speech</h1>
                <p className="text-sm text-muted-foreground">Customer Presentation Tool</p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-accent text-accent-foreground">
              Beta
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Willkommen zu Ihrem KI-Präsentations-Assistenten</h2>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Laden Sie Ihre Präsentationen hoch und lassen Sie unsere KI mit Ihren Kunden in Echtzeit sprechen. Perfekt
            für Meetings, Pitches und interaktive Kundengespräche.
          </p>
        </div>

        {/* Tabbed Interface */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="presentations" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Präsentationen
            </TabsTrigger>
            <TabsTrigger value="customers" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Customer Sessions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="presentations">
            {/* Upload Section or File Management */}
            {showUpload || uploadedFiles.length === 0 ? (
              <div className="mb-8">
                <FileUpload
                  onFileUpload={handleFileUpload}
                  uploadedFiles={uploadedFiles}
                  onRemoveFile={handleRemoveFile}
                />
                {uploadedFiles.length > 0 && (
                  <div className="mt-4 text-center">
                    <Button variant="outline" onClick={() => setShowUpload(false)}>
                      Zurück zur Übersicht
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-8">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">Ihre Präsentationen</CardTitle>
                        <CardDescription>
                          {uploadedFiles.length} Präsentation{uploadedFiles.length !== 1 ? "en" : ""} verfügbar
                        </CardDescription>
                      </div>
                      <Button onClick={() => setShowUpload(true)}>
                        <Upload className="h-4 w-4 mr-2" />
                        Neue hochladen
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {uploadedFiles.map((file) => (
                        <Card key={file.id} className="bg-card/50 hover:bg-card transition-colors">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-primary" />
                                <Badge variant="outline" className="text-xs">
                                  {file.type.toUpperCase()}
                                </Badge>
                              </div>
                            </div>
                            <CardTitle className="text-base line-clamp-1">{file.name}</CardTitle>
                            <CardDescription className="text-xs">
                              {formatFileSize(file.size)} • {file.uploadedAt.toLocaleDateString()}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="flex gap-2">
                              <Link href={`/presentation/${file.id}`} className="flex-1">
                                <Button variant="outline" size="sm" className="w-full bg-transparent">
                                  <Eye className="h-4 w-4 mr-2" />
                                  Anzeigen
                                </Button>
                              </Link>
                              <Button
                                size="sm"
                                className="bg-accent hover:bg-accent/90 text-accent-foreground"
                                onClick={() => {
                                  console.log("Starting presentation for:", file.name)
                                }}
                              >
                                <Presentation className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Features Section - only show if no upload interface is active */}
            {!showUpload && (
              <>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
                  <Card className="bg-gradient-to-br from-card to-card/50">
                    <CardHeader className="pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Presentation className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-base">Smart Pitching</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        KI präsentiert Ihre Inhalte professionell und überzeugend
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-card to-card/50">
                    <CardHeader className="pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                        <Mic className="h-5 w-5 text-accent" />
                      </div>
                      <CardTitle className="text-base">Live Gespräche</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Echtzeit Speech-to-Speech Kommunikation mit Kunden
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-card to-card/50">
                    <CardHeader className="pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-base">Multi-Format</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Unterstützt HTML, JSON und Rich Text Präsentationen
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-card to-card/50">
                    <CardHeader className="pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                        <Users className="h-5 w-5 text-accent" />
                      </div>
                      <CardTitle className="text-base">Kundenmanagement</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">Verfolgen Sie Interaktionen und Kundenfeedback</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-4 justify-center">
                  <Button size="lg" className="bg-primary hover:bg-primary/90" onClick={() => setShowUpload(true)}>
                    <Upload className="mr-2 h-4 w-4" />
                    Erste Präsentation hochladen
                  </Button>
                  <Button size="lg" variant="secondary" onClick={loadExamplePresentation}>
                    <FileText className="mr-2 h-4 w-4" />
                    Beispiel-Präsentation laden
                  </Button>
                  <Button size="lg" variant="outline">
                    <Presentation className="mr-2 h-4 w-4" />
                    Demo ansehen
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="customers">
            <CustomerSessionManager />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
