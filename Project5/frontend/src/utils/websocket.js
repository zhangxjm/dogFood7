export class TrainingWebSocket {
  constructor(sessionId) {
    this.sessionId = sessionId
    this.ws = null
    this.onMessage = null
    this.onOpen = null
    this.onClose = null
    this.onError = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 3000
  }

  connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    const url = `${protocol}//${host}/api/ws/training/${this.sessionId}`
    
    try {
      this.ws = new WebSocket(url)
      
      this.ws.onopen = () => {
        console.log('WebSocket connected')
        this.reconnectAttempts = 0
        if (this.onOpen) this.onOpen()
      }
      
      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (this.onMessage) this.onMessage(data)
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e)
        }
      }
      
      this.ws.onclose = () => {
        console.log('WebSocket closed')
        if (this.onClose) this.onClose()
        this.tryReconnect()
      }
      
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        if (this.onError) this.onError(error)
      }
    } catch (e) {
      console.error('Failed to create WebSocket:', e)
    }
  }

  tryReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`)
      setTimeout(() => {
        this.connect()
      }, this.reconnectDelay)
    }
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
      return true
    }
    return false
  }

  sendFrame(frameData) {
    return this.send({
      type: 'frame',
      ...frameData
    })
  }

  setExercise(exerciseId) {
    return this.send({
      type: 'setExercise',
      exerciseId
    })
  }

  ping() {
    return this.send({
      type: 'ping'
    })
  }

  close() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN
  }
}
