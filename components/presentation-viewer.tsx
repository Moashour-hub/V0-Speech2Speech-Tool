"use client"

import { useState } from "react"
import { Eye, Play, Mic, Settings, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"

interface UploadedFile {
  id: string
  name: string
  type: "html" | "json" | "text"
  content: string
  size: number
  uploadedAt: Date
}

interface PresentationViewerProps {
  file: UploadedFile
  onBack: () => void
  onStartPresentation: (file: UploadedFile) => void
}

export function PresentationViewer({ file, onBack, onStartPresentation }: PresentationViewerProps) {
  const [activeTab, setActiveTab] = useState("preview")

  const renderPreview = () => {
    switch (file.type) {
      case "html":
        return (
          <div className="border border-border rounded-lg overflow-hidden">
            <div className="p-4 bg-background min-h-[400px]" dangerouslySetInnerHTML={{ __html: file.content }} />
          </div>
        )

      case "json":
        try {
          const jsonData = JSON.parse(file.content)
          return (
            <div className="space-y-4">
              {jsonData.slides ? (
                <div className="grid gap-4">
                  {jsonData.slides.map((slide: any, index: number) => (
                    <Card key={index} className="bg-card/50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Slide {index + 1}</CardTitle>
                        {slide.title && <CardDescription>{slide.title}</CardDescription>}
                      </CardHeader>
                      <CardContent>
                        {slide.content && (
                          <div className="text-sm text-muted-foreground whitespace-pre-wrap">{slide.content}</div>
                        )}
                        {slide.bulletPoints && (
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            {slide.bulletPoints.map((point: string, i: number) => (
                              <li key={i}>{point}</li>
                            ))}
                          </ul>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-6">
                    <pre className="text-sm text-muted-foreground whitespace-pre-wrap overflow-auto">
                      {JSON.stringify(jsonData, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              )}
            </div>
          )
        } catch {
          return (
            <Card>
              <CardContent className="p-6">
                <p className="text-destructive">Invalid JSON format</p>
              </CardContent>
            </Card>
          )
        }

      case "text":
        const paragraphs = file.content.split("\n\n").filter((p) => p.trim())
        return (
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-sm leading-relaxed">
                    {paragraph.trim()}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        )

      default:
        return (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground">Preview not available for this file type</p>
            </CardContent>
          </Card>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Zurück
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{file.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">{file.type.toUpperCase()}</Badge>
              <span className="text-sm text-muted-foreground">
                {file.uploadedAt.toLocaleDateString()} • {file.uploadedAt.toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Einstellungen
          </Button>
          <Button
            onClick={() => onStartPresentation(file)}
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            <Play className="h-4 w-4 mr-2" />
            Präsentation starten
          </Button>
        </div>
      </div>

      {/* Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Vorschau
          </TabsTrigger>
          <TabsTrigger value="raw" className="flex items-center gap-2">
            <Mic className="h-4 w-4" />
            KI-Vorbereitung
          </TabsTrigger>
        </TabsList>

        <TabsContent value="preview" className="mt-6">
          <ScrollArea className="h-[600px]">{renderPreview()}</ScrollArea>
        </TabsContent>

        <TabsContent value="raw" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">KI-Analyse der Präsentation</CardTitle>
              <CardDescription>So wird die KI Ihre Präsentation verstehen und präsentieren</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2">Erkannte Struktur:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Dateityp: {file.type.toUpperCase()}</li>
                    <li>• Inhaltslänge: {file.content.length} Zeichen</li>
                    <li>• Geschätzte Präsentationsdauer: {Math.ceil(file.content.length / 1000)} Minuten</li>
                  </ul>
                </div>

                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <h4 className="font-medium mb-2 text-primary">KI-Bereitschaft:</h4>
                  <p className="text-sm text-muted-foreground">
                    Die Präsentation wurde erfolgreich analysiert und ist bereit für die Speech-to-Speech Interaktion.
                    Die KI kann den Inhalt strukturiert präsentieren und auf Kundenfragen eingehen.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
