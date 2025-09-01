"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, FileText, Code, Type, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface UploadedFile {
  id: string
  name: string
  type: "html" | "json" | "text"
  content: string
  size: number
  uploadedAt: Date
}

interface FileUploadProps {
  onFileUpload: (file: UploadedFile) => void
  uploadedFiles: UploadedFile[]
  onRemoveFile: (id: string) => void
}

export function FileUpload({ onFileUpload, uploadedFiles, onRemoveFile }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null)

  const processFile = useCallback(
    async (file: File) => {
      setError(null)

      try {
        const content = await file.text()
        let fileType: "html" | "json" | "text" = "text"

        // Determine file type
        if (file.name.endsWith(".html") || file.name.endsWith(".htm")) {
          fileType = "html"
        } else if (file.name.endsWith(".json")) {
          // Validate JSON
          try {
            JSON.parse(content)
            fileType = "json"
          } catch {
            throw new Error("Invalid JSON file format")
          }
        } else if (file.type.startsWith("text/") || file.name.endsWith(".txt") || file.name.endsWith(".md")) {
          fileType = "text"
        } else {
          throw new Error("Unsupported file format. Please upload HTML, JSON, or text files.")
        }

        const uploadedFile: UploadedFile = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: fileType,
          content,
          size: file.size,
          uploadedAt: new Date(),
        }

        onFileUpload(uploadedFile)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to process file")
      }
    },
    [onFileUpload],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      acceptedFiles.forEach(processFile)
    },
    accept: {
      "text/html": [".html", ".htm"],
      "application/json": [".json"],
      "text/plain": [".txt", ".md"],
      "text/markdown": [".md"],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true,
  })

  const getFileIcon = (type: string) => {
    switch (type) {
      case "html":
        return <Code className="h-4 w-4" />
      case "json":
        return <FileText className="h-4 w-4" />
      default:
        return <Type className="h-4 w-4" />
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card
        className={`border-2 border-dashed transition-colors cursor-pointer ${
          isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
        }`}
      >
        <div {...getRootProps()}>
          <input {...getInputProps()} />
          <CardHeader className="text-center pb-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-lg">
              {isDragActive ? "Dateien hier ablegen..." : "Präsentation hochladen"}
            </CardTitle>
            <CardDescription>HTML, JSON oder Text Dateien unterstützt (max. 10MB)</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button className="w-full" size="lg">
              Datei auswählen
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-2">Oder ziehen Sie Ihre Dateien hierher</p>
          </CardContent>
        </div>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Hochgeladene Präsentationen</CardTitle>
            <CardDescription>
              {uploadedFiles.length} Datei{uploadedFiles.length !== 1 ? "en" : ""} bereit
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg bg-card/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/10">
                      {getFileIcon(file.type)}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)} • {file.uploadedAt.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {file.type.toUpperCase()}
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => onRemoveFile(file.id)} className="h-8 w-8 p-0">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
