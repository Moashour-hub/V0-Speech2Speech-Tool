import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { message, presentationContent, conversationHistory } = await request.json()

    console.log("[v0] AI conversation request received:", message?.substring(0, 50))

    if (!message) {
      return new Response("Message is required", { status: 400 })
    }

    const response = generateNaturalResponse(message, presentationContent, conversationHistory)

    // Create a streaming response
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        // Stream the response word by word for natural speech synthesis
        const words = response.split(" ")
        let index = 0

        const streamWord = () => {
          if (index < words.length) {
            const word = words[index] + (index < words.length - 1 ? " " : "")
            controller.enqueue(encoder.encode(word))
            index++
            setTimeout(streamWord, 50) // Natural streaming pace
          } else {
            controller.close()
          }
        }

        streamWord()
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    })
  } catch (error) {
    console.error("[v0] Error in AI conversation:", error)
    return new Response("Failed to generate AI response", { status: 500 })
  }
}

function generateNaturalResponse(message: string, presentationContent: string, conversationHistory: any[]): string {
  const lowerMessage = message.toLowerCase()

  // Natural conversation starters
  if (lowerMessage.includes("beginne") || lowerMessage.includes("präsentation") || lowerMessage.includes("start")) {
    return "Gerne! Ich freue mich, Ihnen unsere innovative Lösung vorstellen zu dürfen. Unser Produkt revolutioniert die Art, wie Unternehmen mit ihren Kunden interagieren. Was interessiert Sie besonders - die technischen Aspekte oder die geschäftlichen Vorteile?"
  }

  if (lowerMessage.includes("stopp") || lowerMessage.includes("stop") || lowerMessage.includes("halt")) {
    return "Verstanden! Gerne pausiere ich hier. Haben Sie spezifische Fragen zu dem, was ich gerade erklärt habe?"
  }

  if (
    lowerMessage.includes("frage") ||
    lowerMessage.includes("wie") ||
    lowerMessage.includes("was") ||
    lowerMessage.includes("warum")
  ) {
    return "Das ist eine ausgezeichnete Frage! Basierend auf unserer Erfahrung kann ich Ihnen sagen, dass viele unserer Kunden genau das gleiche wissen wollten. Lassen Sie mich das für Sie erklären und dann schauen wir, ob das Ihren Anforderungen entspricht."
  }

  if (lowerMessage.includes("preis") || lowerMessage.includes("kosten") || lowerMessage.includes("budget")) {
    return "Sehr gerne sprechen wir über die Investition. Unsere Lösung bietet ein hervorragendes Preis-Leistungs-Verhältnis und zahlt sich typischerweise bereits im ersten Jahr aus. Darf ich fragen, in welchem Rahmen Sie sich das vorgestellt haben?"
  }

  if (
    lowerMessage.includes("nein") ||
    lowerMessage.includes("nicht interessiert") ||
    lowerMessage.includes("passt nicht")
  ) {
    return "Ich verstehe Ihre Bedenken vollkommen. Viele unserer erfolgreichsten Kunden hatten anfangs ähnliche Gedanken. Darf ich fragen, was Sie am meisten beschäftigt? Vielleicht kann ich Ihnen eine andere Perspektive zeigen."
  }

  if (lowerMessage.includes("ja") || lowerMessage.includes("interessant") || lowerMessage.includes("gut")) {
    return "Das freut mich sehr zu hören! Ich merke, dass Sie die Vorteile erkennen. Lassen Sie uns gerne tiefer einsteigen. Welcher Aspekt ist für Sie am relevantesten - die Zeitersparnis oder die Qualitätsverbesserung?"
  }

  // Default engaging response
  return "Das ist ein wichtiger Punkt, den Sie ansprechen. Aus meiner Erfahrung heraus kann ich sagen, dass genau diese Überlegung entscheidend für den Erfolg ist. Wie sehen Sie das denn in Ihrem Unternehmen? Haben Sie bereits ähnliche Herausforderungen erlebt?"
}
