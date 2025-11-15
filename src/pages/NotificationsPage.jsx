import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { notificationService } from '../services/notificationService';

const NotificationsPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getNotifications(1, 50, false);
      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications(prev => prev.map(n => 
        n._id === notificationId ? { ...n, isRead: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getNotificationIcon = (type) => {
    // Return icon class only - color will be set via inline style
    switch (type) {
      case 'review_received':
        return 'fas fa-star';
      case 'review_approved':
        return 'fas fa-check';
      case 'review_rejected':
        return 'fas fa-times';
      case 'admin_message':
        return 'fas fa-envelope';
      case 'tier_upgraded':
        return 'fas fa-arrow-up';
      case 'tier_downgraded':
        return 'fas fa-arrow-down';
      default:
        return 'fas fa-bell';
    }
  };

  const getNotificationIconColor = (type) => {
    switch (type) {
      case 'review_received':
        return '#eab308'; // yellow-500
      case 'review_approved':
        return '#22c55e'; // green-500
      case 'review_rejected':
        return '#ef4444'; // red-500
      case 'admin_message':
        return '#3b82f6'; // blue-500
      case 'tier_upgraded':
        return '#a855f7'; // purple-500
      case 'tier_downgraded':
        return 'var(--subtext)';
      default:
        return 'var(--subtext)';
    }
  };

  const getNotificationColor = (type) => {
    // Return border color class only - background will use theme variables
    switch (type) {
      case 'review_received':
        return 'border-l-yellow-500';
      case 'review_approved':
        return 'border-l-green-500';
      case 'review_rejected':
        return 'border-l-red-500';
      case 'admin_message':
        return 'border-l-blue-500';
      case 'tier_upgraded':
        return 'border-l-purple-500';
      case 'tier_downgraded':
        return 'border-l-gray-500';
      default:
        return 'border-l-gray-500';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center py-10" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4" style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)'
          }}>
            <i className="fas fa-lock text-3xl" style={{ color: 'var(--subtext)' }}></i>
          </div>
          <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>Authentication Required</h1>
          <p className="mb-4" style={{ color: 'var(--subtext)' }}>Please log in to view your notifications</p>
          <a href="/login" className="theme-button px-6 py-3 rounded-lg inline-block">
            <i className="fas fa-sign-in-alt mr-2"></i>Login
          </a>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center py-10" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{
            borderColor: 'var(--accent)',
            borderTopColor: 'transparent'
          }}></div>
          <p style={{ color: 'var(--subtext)' }}>Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center py-10" style={{
        background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
        color: 'var(--text)'
      }}>
        <div className="text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4" style={{
            background: 'var(--surface)',
            border: '1px solid rgba(255, 82, 82, 0.3)'
          }}>
            <i className="fas fa-exclamation-triangle text-3xl" style={{ color: '#ff5252' }}></i>
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text)' }}>Error Loading Notifications</h3>
          <p className="mb-4" style={{ color: 'var(--subtext)' }}>{error}</p>
          <button
            onClick={fetchNotifications}
            className="theme-button px-6 py-3 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text)' }}>Notifications</h1>
          <p style={{ color: 'var(--subtext)' }}>Stay updated with your account activity</p>
        </div>

        {/* Actions */}
        {notifications.length > 0 && unreadCount > 0 && (
          <div className="mb-6 flex justify-between items-center">
            <span className="text-sm" style={{ color: 'var(--subtext)' }}>
              {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </span>
            <button
              onClick={handleMarkAllAsRead}
              className="theme-button px-4 py-2 text-sm rounded-lg transition-colors"
            >
              <i className="fas fa-check mr-2"></i>Mark All as Read
            </button>
          </div>
        )}

        {/* Notifications List */}
        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`card-modern p-6 rounded-lg border transition-all duration-200 cursor-pointer ${
                  !notification.isRead 
                    ? `border-l-4 ${getNotificationColor(notification.type)}` 
                    : ''
                }`}
                style={{
                  background: 'var(--surface)',
                  borderColor: !notification.isRead ? 'var(--border)' : 'var(--border)',
                  boxShadow: !notification.isRead ? 'var(--card-shadow)' : 'none'
                }}
                onClick={() => !notification.isRead && handleMarkAsRead(notification._id)}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    <i 
                      className={`${getNotificationIcon(notification.type)} text-lg`}
                      style={{ color: getNotificationIconColor(notification.type) }}
                    ></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold" style={{ color: 'var(--text)' }}>
                          {notification.title}
                        </h3>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full" style={{
                            background: 'var(--accent)',
                            boxShadow: '0 0 8px var(--accent-glow)'
                          }}></div>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteNotification(notification._id);
                        }}
                        className="transition-colors p-1"
                        style={{ color: 'var(--subtext)' }}
                        onMouseEnter={(e) => e.target.style.color = '#ff5252'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--subtext)'}
                        title="Delete notification"
                      >
                        <i className="fas fa-trash text-sm"></i>
                      </button>
                    </div>
                    <p className="leading-relaxed mb-2" style={{ color: 'var(--subtext)' }}>
                      {notification.message}
                    </p>
                    {notification.relatedData?.listingId && (
                      <p className="text-sm mb-2" style={{ color: 'var(--subtext)' }}>
                        <i className="fas fa-link mr-1"></i>
                        Related listing: {notification.relatedData.listingId.title}
                      </p>
                    )}
                    <p className="text-xs" style={{ color: 'var(--subtext)' }}>
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4" style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)'
            }}>
              <i className="fas fa-bell text-3xl" style={{ color: 'var(--subtext)' }}></i>
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--subtext)' }}>No Notifications</h3>
            <p style={{ color: 'var(--subtext)' }}>You don't have any notifications yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
