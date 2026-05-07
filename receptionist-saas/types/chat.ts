export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt?: Date
  // Only present on streaming assistant messages
  isStreaming?: boolean
}

export interface ChatRequest {
  session_id: string
  business_id: string
  message: string
  message_id: string
  conversation_history: Array<{ role: 'user' | 'assistant'; content: string }>
}

export interface SessionState {
  id: string
  message_count: number
  is_converted: boolean
  business_id: string
}

// Metadata injected into stream response after the 3rd user message
export interface StreamMetadata {
  suggest_lead_capture?: boolean
  session_message_count?: number
}
