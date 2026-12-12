import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './useAuth';

// Tipos de mensajes que puede recibir o enviar el cliente
type WebSocketMessageType = 
  | 'authenticate'
  | 'location_update'
  | 'direct_message'
  | 'typing'
  | 'read_messages'
  | 'unread_notifications'
  | 'user_status'
  | 'nearby_user'
  | 'new_message'
  | 'message_sent'
  | 'typing_indicator'
  | 'messages_read'
  | 'error';

// Interface para los mensajes enviados/recibidos por WebSocket
interface WebSocketMessage {
  type: WebSocketMessageType;
  [key: string]: any;
}

// Opciones de configuración
interface WebSocketOptions {
  autoReconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export function useWebSocket(options: WebSocketOptions = {}) {
  const { 
    autoReconnect = true, 
    reconnectInterval = 5000, 
    maxReconnectAttempts = 5 
  } = options;
  
  const { currentUser } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [messages, setMessages] = useState<WebSocketMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isUnmountedRef = useRef(false);
  
  // Establecer conexión WebSocket
  const connect = useCallback(() => {
    if (isConnecting || isUnmountedRef.current) return;
    
    setIsConnecting(true);
    setError(null);
    
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    try {
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;
      
      socket.onopen = () => {
        if (isUnmountedRef.current) return;
        
        console.log('WebSocket conexión establecida');
        setIsConnected(true);
        setIsConnecting(false);
        reconnectAttemptsRef.current = 0;
        
        // Autenticar al usuario si está logueado
        if (currentUser) {
          authenticate(currentUser.id);
        }
      };
      
      socket.onmessage = (event) => {
        if (isUnmountedRef.current) return;
        
        try {
          const message = JSON.parse(event.data) as WebSocketMessage;
          setMessages(prev => [...prev, message]);
          
          // Manejar errores del servidor
          if (message.type === 'error') {
            setError(message.message || 'Error desconocido');
          }
        } catch (err) {
          console.error('Error al procesar mensaje WebSocket:', err);
        }
      };
      
      socket.onerror = (event) => {
        if (isUnmountedRef.current) return;
        
        console.error('Error en WebSocket:', event);
        setError('Error de conexión');
        setIsConnecting(false);
      };
      
      socket.onclose = (event) => {
        if (isUnmountedRef.current) return;
        
        console.log(`WebSocket cerrado: ${event.code} ${event.reason}`);
        setIsConnected(false);
        setIsConnecting(false);
        
        // Intentar reconectar si está habilitado
        if (autoReconnect && reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectInterval);
        }
      };
    } catch (err) {
      if (isUnmountedRef.current) return;
      
      console.error('Error al inicializar WebSocket:', err);
      setError('Error al iniciar conexión');
      setIsConnecting(false);
    }
  }, [currentUser, autoReconnect, reconnectInterval, maxReconnectAttempts]);
  
  // Cerrar la conexión
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.close(1000, 'Desconexión voluntaria');
    }
    
    socketRef.current = null;
    setIsConnected(false);
  }, []);
  
  // Enviar mensaje al servidor
  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      setError('No conectado al servidor');
      return false;
    }
    
    try {
      socketRef.current.send(JSON.stringify(message));
      return true;
    } catch (err) {
      console.error('Error al enviar mensaje WebSocket:', err);
      setError('Error al enviar mensaje');
      return false;
    }
  }, []);
  
  // Funciones específicas para diferentes tipos de mensajes
  
  // Autenticar al usuario
  const authenticate = useCallback((userId: number) => {
    return sendMessage({
      type: 'authenticate',
      userId
    });
  }, [sendMessage]);
  
  // Enviar actualización de ubicación
  const sendLocation = useCallback((latitude: number, longitude: number) => {
    return sendMessage({
      type: 'location_update',
      latitude,
      longitude
    });
  }, [sendMessage]);
  
  // Enviar mensaje directo a otro usuario
  const sendDirectMessage = useCallback((recipientId: number, content: string) => {
    return sendMessage({
      type: 'direct_message',
      recipientId,
      content
    });
  }, [sendMessage]);
  
  // Enviar indicador de escritura
  const sendTypingIndicator = useCallback((receiverId: number, isTyping: boolean) => {
    return sendMessage({
      type: 'typing',
      receiverId,
      isTyping
    });
  }, [sendMessage]);
  
  // Marcar mensajes como leídos
  const markMessagesAsRead = useCallback((conversationId: number) => {
    return sendMessage({
      type: 'read_messages',
      conversationId
    });
  }, [sendMessage]);
  
  // Conectar cuando el componente se monta y el usuario está autenticado
  useEffect(() => {
    if (currentUser && !isConnected && !isConnecting) {
      connect();
    }
  }, [currentUser, connect, isConnected, isConnecting]);
  
  // Desconectar cuando el componente se desmonta
  useEffect(() => {
    return () => {
      isUnmountedRef.current = true;
      disconnect();
    };
  }, [disconnect]);
  
  // Filtrar mensajes por tipo
  const getMessagesByType = useCallback((type: WebSocketMessageType) => {
    return messages.filter(msg => msg.type === type);
  }, [messages]);
  
  // Obtener el último mensaje de un tipo específico
  const getLastMessageByType = useCallback((type: WebSocketMessageType) => {
    const filteredMessages = getMessagesByType(type);
    return filteredMessages.length > 0 ? filteredMessages[filteredMessages.length - 1] : null;
  }, [getMessagesByType]);
  
  // Limpiar mensajes
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);
  
  return {
    isConnected,
    isConnecting,
    error,
    messages,
    sendMessage,
    authenticate,
    sendLocation,
    sendDirectMessage,
    sendTypingIndicator,
    markMessagesAsRead,
    connect,
    disconnect,
    getMessagesByType,
    getLastMessageByType,
    clearMessages
  };
}