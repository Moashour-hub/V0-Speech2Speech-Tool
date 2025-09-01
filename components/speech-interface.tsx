"use client"
import LiveConversation from "./live-conversation"

interface SpeechInterfaceProps {
  presentationContent?: string
  presentationTitle?: string
}

export default function SpeechInterface({ presentationContent, presentationTitle }: SpeechInterfaceProps) {
  return <LiveConversation presentationContent={presentationContent} presentationTitle={presentationTitle} />
}
