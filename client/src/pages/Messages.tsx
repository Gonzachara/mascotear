import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Link, useParams, useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Conversation, Message } from '@/types';

export default function Messages() {
  const { currentUser } = useAuth();
  const [location, setLocation] = useLocation();
  const { conversationId } = useParams();
  const [messageText, setMessageText] = useState('');
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [receiverIsTyping, setReceiverIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Usar WebSocket para comunicación en tiempo real
  const {
    isConnected: isWsConnected,
    messages: wsMessages,
    sendDirectMessage,
    sendTypingIndicator,
    markMessagesAsRead
  } = useWebSocket();

  // Fetch user conversations
  const { 
    data: conversations = [], 
    isLoading: isLoadingConversations 
  } = useQuery({
    queryKey: ['/api/messages'],
    enabled: !!currentUser,
    staleTime: 10000, // Re-fetch every 10 seconds
  });

  // Fetch messages for active conversation
  const { 
    data: messages = [], 
    isLoading: isLoadingMessages 
  } = useQuery({
    queryKey: ['/api/messages', conversationId],
    enabled: !!conversationId && !!currentUser,
    staleTime: 5000, // Re-fetch every 5 seconds to see new messages
    onSuccess: (data) => {
      // Marcar mensajes como leídos cuando cargan
      if (conversationId && data.length > 0) {
        markMessagesAsRead(parseInt(conversationId));
      }
    }
  });

  // Send message mutation (fallback para cuando WebSocket no está disponible)
  const sendMessageMutation = useMutation({
    mutationFn: async ({ receiverId, content }: { receiverId: number, content: string }) => {
      return apiRequest(`/api/messages/${receiverId}`, {
        method: 'POST',
        data: { content }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: ['/api/messages', conversationId] });
      }
    },
  });

  // Set active conversation when conversationId changes
  useEffect(() => {
    if (conversationId && conversations.length > 0) {
      const conversation = conversations.find((c: Conversation) => c.id.toString() === conversationId);
      setActiveConversation(conversation || null);
    } else {
      setActiveConversation(null);
    }
  }, [conversationId, conversations]);

  // Manejar nuevos mensajes recibidos por WebSocket
  useEffect(() => {
    const newMessageEvent = wsMessages.find(msg => 
      msg.type === 'new_message' && 
      msg.message && 
      !messages.some((m: Message) => m.id === msg.message.id)
    );
    
    if (newMessageEvent) {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: ['/api/messages', conversationId] });
      }
    }
    
    // Manejar indicadores de escritura
    const typingEvent = wsMessages.find(msg => 
      msg.type === 'typing_indicator' && 
      activeConversation && 
      msg.userId === activeConversation.otherUserId
    );
    
    if (typingEvent) {
      setReceiverIsTyping(typingEvent.isTyping);
    }
  }, [wsMessages, messages, conversationId, activeConversation]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, receiverIsTyping]);

  // Manejar indicador de escritura
  const handleTyping = useCallback(() => {
    if (!activeConversation) return;
    
    if (!isTyping) {
      setIsTyping(true);
      sendTypingIndicator(activeConversation.otherUserId, true);
    }
    
    // Reset the typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Stop typing indicator after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (activeConversation) {
        sendTypingIndicator(activeConversation.otherUserId, false);
      }
    }, 2000);
  }, [isTyping, activeConversation, sendTypingIndicator]);

  // Handle send message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!messageText.trim() || !activeConversation) return;
    
    // Reset typing indicator
    setIsTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    if (isWsConnected) {
      // Enviar mediante WebSocket
      sendDirectMessage(activeConversation.otherUserId, messageText.trim());
    } else {
      // Fallback a API REST
      sendMessageMutation.mutate({
        receiverId: activeConversation.otherUserId,
        content: messageText.trim()
      });
    }
    
    // Añadir mensaje optimista a la lista (será reemplazado cuando se refresque)
    const optimisticMessage: Message = {
      id: Date.now(), // ID temporal
      senderId: currentUser.id,
      receiverId: activeConversation.otherUserId,
      content: messageText.trim(),
      isRead: false,
      createdAt: new Date(),
    };
    
    queryClient.setQueryData(['/api/messages', conversationId], (old: Message[] = []) => [
      ...old,
      optimisticMessage
    ]);
    
    setMessageText('');
    sendTypingIndicator(activeConversation.otherUserId, false);
  };

  // Limpiar timeout al desmontar
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  // Format time
  const formatMessageTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // If user is not logged in
  if (!currentUser) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6">
        <div className="text-center mb-6">
          <i className="ri-chat-3-line text-6xl text-gray-300 mb-2"></i>
          <h2 className="font-heading font-bold text-xl mb-2">Inicia sesión para usar los mensajes</h2>
          <p className="text-gray-500 mb-4">Comunícate con otros dueños de mascotas</p>
        </div>
        <Link href="/login">
          <a className="w-full bg-primary text-white font-medium py-3 rounded-lg text-center">
            Iniciar sesión
          </a>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-white">
      {/* Conversations sidebar */}
      <div className={`w-full md:w-1/3 border-r ${conversationId ? 'hidden md:block' : 'block'}`}>
        <div className="p-4 border-b">
          <h2 className="font-heading font-bold text-lg">Mensajes</h2>
        </div>
        
        {isLoadingConversations ? (
          <div className="p-4 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <i className="ri-chat-off-line text-4xl mb-2 block"></i>
            <p>No tienes conversaciones activas</p>
            <p className="text-sm mt-1">Encuentra usuarios y envía mensajes desde sus perfiles</p>
          </div>
        ) : (
          <div className="divide-y overflow-auto max-h-[calc(100vh-13rem)]">
            {conversations.map((conversation: Conversation) => (
              <div 
                key={conversation.id}
                onClick={() => setLocation(`/messages/${conversation.id}`)}
                className={`p-4 flex items-center cursor-pointer hover:bg-gray-50 transition-colors ${
                  conversation.id.toString() === conversationId ? 'bg-gray-50' : ''
                }`}
              >
                <div className="relative">
                  <img 
                    src={conversation.otherUserAvatar || 'https://ui-avatars.com/api/?name=' + conversation.otherUserName} 
                    alt={conversation.otherUserName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {conversation.unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                      {conversation.unreadCount}
                    </div>
                  )}
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium truncate">{conversation.otherUserName}</h3>
                    <span className="text-xs text-gray-500">
                      {formatMessageTime(conversation.lastMessageTime)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">{conversation.lastMessage}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Messages area */}
      <div className={`flex-1 flex flex-col h-full ${!conversationId ? 'hidden md:flex' : 'flex'}`}>
        {!conversationId || !activeConversation ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-gray-500">
            <i className="ri-chat-smile-3-line text-5xl mb-2"></i>
            <p className="text-lg">Selecciona una conversación para ver los mensajes</p>
            <p className="text-sm mt-1">O busca nuevos amigos en la comunidad</p>
          </div>
        ) : (
          <>
            {/* Conversation header */}
            <div className="p-4 border-b flex items-center">
              <button 
                onClick={() => setLocation('/messages')}
                className="md:hidden mr-2 p-1 text-gray-500"
              >
                <i className="ri-arrow-left-line"></i>
              </button>
              <img 
                src={activeConversation.otherUserAvatar || 'https://ui-avatars.com/api/?name=' + activeConversation.otherUserName} 
                alt={activeConversation.otherUserName}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="ml-3">
                <h3 className="font-medium">{activeConversation.otherUserName}</h3>
                <p className="text-xs text-gray-500">
                  <i className="ri-record-circle-fill text-green-500 mr-1"></i>
                  {isWsConnected ? 'En línea' : 'Último acceso hace poco'}
                </p>
              </div>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {isLoadingMessages ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <p>No hay mensajes aún</p>
                  <p className="text-sm">¡Envía el primero!</p>
                </div>
              ) : (
                messages.map((message: Message) => {
                  const isCurrentUser = message.senderId === currentUser.id;
                  
                  return (
                    <div 
                      key={message.id}
                      className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div 
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          isCurrentUser 
                            ? 'bg-primary text-white rounded-tr-none' 
                            : 'bg-white text-gray-800 rounded-tl-none border border-gray-200'
                        }`}
                      >
                        <p>{message.content}</p>
                        <p className={`text-xs mt-1 text-right ${isCurrentUser ? 'text-white/70' : 'text-gray-500'}`}>
                          {formatMessageTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              
              {/* Indicador de "escribiendo..." */}
              {receiverIsTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-200 rounded-lg py-2 px-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
            
            {/* Message input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t flex items-center">
              <input 
                type="text" 
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  handleTyping();
                }}
                placeholder="Escribe un mensaje..."
                className="flex-1 border border-gray-300 rounded-full py-2 px-4 focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button 
                type="submit"
                disabled={!messageText.trim() || sendMessageMutation.isPending}
                className="ml-2 bg-primary text-white p-2 rounded-full disabled:opacity-50"
              >
                {sendMessageMutation.isPending ? (
                  <i className="ri-loader-4-line animate-spin"></i>
                ) : (
                  <i className="ri-send-plane-fill"></i>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}