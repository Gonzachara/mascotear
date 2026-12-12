import { useState } from 'react';
import { Link } from 'wouter';
import { User } from '@/types';

type TopNavigationProps = {
  currentUser: User | null;
  onNotificationClick: () => void;
  hasNotifications: boolean;
};

export default function TopNavigation({ 
  currentUser, 
  onNotificationClick,
  hasNotifications
}: TopNavigationProps) {
  
  return (
    <header className="bg-white border-b sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/">
          <a className="flex items-center">
            <span className="text-xl font-bold text-primary">Pet<span className="text-secondary">Link</span></span>
          </a>
        </Link>
        
        {/* Navigation buttons */}
        <div className="flex items-center space-x-3">
          {/* Notifications button */}
          <button 
            onClick={onNotificationClick}
            className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Notificaciones"
          >
            <i className="ri-notification-3-line text-lg"></i>
            {hasNotifications && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>
          
          {/* Profile button or login link */}
          {currentUser ? (
            <Link href="/profile">
              <a className="flex items-center">
                <img 
                  src={currentUser.avatarUrl || 'https://ui-avatars.com/api/?name=' + currentUser.username} 
                  alt={currentUser.username}
                  className="w-8 h-8 rounded-full object-cover"
                />
              </a>
            </Link>
          ) : (
            <Link href="/login">
              <a className="py-1 px-3 bg-primary text-white rounded-full text-sm font-medium">
                Ingresar
              </a>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}