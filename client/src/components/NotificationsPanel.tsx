import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'wouter';
import { Notification } from '@/types';

export default function NotificationsPanel({ 
  isOpen, 
  onClose 
}: { 
  isOpen: boolean; 
  onClose: () => void;
}) {
  const { currentUser } = useAuth();
  const [_, navigate] = useLocation();
  
  // Fetch notifications
  const { 
    data: notifications = [],
    isLoading 
  } = useQuery({
    queryKey: ['/api/notifications'],
    enabled: !!currentUser && isOpen,
    staleTime: 10000, // Re-fetch every 10 seconds
  });
  
  // Mark notification as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      return apiRequest(`/api/notifications/${notificationId}/read`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    },
  });
  
  // Handle click on notification
  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
    
    // Navigate based on notification type
    if (notification.type === 'message' && notification.relatedId) {
      navigate(`/messages/${notification.relatedId}`);
      onClose();
    } else if (notification.type === 'match' && notification.relatedId) {
      navigate(`/matches`);
      onClose();
    } else if (notification.type === 'like' && notification.relatedId) {
      navigate(`/profile`);
      onClose();
    } else if (notification.type === 'comment' && notification.relatedId) {
      navigate(`/feed`);
      onClose();
    } else if (notification.type === 'alert' && notification.relatedId) {
      navigate(`/map`);
      onClose();
    }
  };
  
  // Format time ago
  const formatTimeAgo = (dateString: string | Date) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    
    const diffSecs = Math.floor(diffMs / 1000);
    if (diffSecs < 60) return `${diffSecs}s`;
    
    const diffMins = Math.floor(diffSecs / 60);
    if (diffMins < 60) return `${diffMins}m`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d`;
    
    const diffWeeks = Math.floor(diffDays / 7);
    return `${diffWeeks}w`;
  };
  
  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <i className="ri-message-3-line text-blue-500"></i>;
      case 'match':
        return <i className="ri-heart-fill text-red-500"></i>;
      case 'like':
        return <i className="ri-thumb-up-fill text-primary"></i>;
      case 'comment':
        return <i className="ri-chat-1-line text-green-500"></i>;
      case 'alert':
        return <i className="ri-alarm-warning-fill text-yellow-500"></i>;
      default:
        return <i className="ri-notification-line text-gray-500"></i>;
    }
  };
  
  // Return nothing if panel is closed
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30" 
        onClick={onClose}
      ></div>
      
      {/* Panel */}
      <div className="relative w-full max-w-md bg-white shadow-xl h-full overflow-auto animate-in slide-in-from-right">
        <div className="sticky top-0 z-10 bg-white p-4 border-b">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-bold text-lg">Notificaciones</h2>
            <button 
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-100"
            >
              <i className="ri-close-line text-lg"></i>
            </button>
          </div>
        </div>
        
        <div className="p-4">
          {isLoading ? (
            <div className="py-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              <i className="ri-notification-off-line text-5xl mb-2 block"></i>
              <p>No tienes notificaciones</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification: Notification) => (
                <div 
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-3 rounded-lg border flex items-start cursor-pointer transition-colors ${
                    notification.isRead ? 'bg-white border-gray-200' : 'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="mt-1 mr-3">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className={`${notification.isRead ? 'font-normal' : 'font-medium'}`}>
                        {notification.content}
                      </p>
                      <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                        {formatTimeAgo(notification.createdAt)}
                      </span>
                    </div>
                    {notification.type === 'alert' && (
                      <div className="mt-1.5">
                        <button className="text-xs bg-primary text-white py-1 px-2 rounded">
                          Ver alerta
                        </button>
                      </div>
                    )}
                  </div>
                  {!notification.isRead && (
                    <div className="ml-2 w-2 h-2 rounded-full bg-primary mt-2"></div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}