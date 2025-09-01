"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { PresentationViewer } from "@/components/presentation-viewer"
import SpeechInterface from "@/components/speech-interface"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, FileText, Mic } from "lucide-react"
import Link from "next/link"

interface UploadedFile {
  id: string
  name: string
  type: "html" | "json" | "text"
  content: string
  size: number
  uploadedAt: Date
}

export default function PresentationPage() {
  const params = useParams()
  const [file, setFile] = useState<UploadedFile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("viewer")

  useEffect(() => {
    const savedFiles = localStorage.getItem("uploadedFiles")
    if (savedFiles) {
      const files: UploadedFile[] = JSON.parse(savedFiles)
      const foundFile = files.find((f) => f.id === params.id)
      if (foundFile) {
        foundFile.uploadedAt = new Date(foundFile.uploadedAt)
        setFile(foundFile)
      }
    }
    setLoading(false)
  }, [params.id])

  const handleStartPresentation = (file: UploadedFile) => {
    setActiveTab("speech")
    console.log("Starting presentation for:", file.name)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Präsentation wird geladen...</p>
        </div>
      </div>
    )
  }

  if (!file) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Präsentation nicht gefunden</h2>
            <p className="text-muted-foreground mb-4">Die angeforderte Präsentation konnte nicht gefunden werden.</p>
            <Link href="/">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Zurück zum Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Zurück zum Dashboard
            </Button>
          </Link>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="viewer" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Präsentation anzeigen
            </TabsTrigger>
            <TabsTrigger value="speech" className="flex items-center gap-2">
              <Mic className="h-4 w-4" />
              Speech-to-Speech Modus
            </TabsTrigger>
          </TabsList>

          <TabsContent value="viewer">
            <PresentationViewer
              file={file}
              onBack={() => window.history.back()}
              onStartPresentation={handleStartPresentation}
            />
          </TabsContent>

          <TabsContent value="speech">
            <SpeechInterface presentationContent={file.content} presentationTitle={file.name} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
