import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'

const SocketContext = createContext<Socket | null>(null)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      return
    }

    const socketInstance = io(API_URL, {
      auth: { token },
      transports: ['websocket'],
      path: '/socket.io/'
    })

    socketInstance.on('connect', () => {
      console.log('Connected to Sayali backend')
    })

    socketInstance.on('task_update', (data) => {
      console.log('Task update received:', data)
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [])

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => {
  return useContext(SocketContext)
}