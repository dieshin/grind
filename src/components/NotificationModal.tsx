import React from 'react';
import { AppNotification } from '../types';
import { Bell, CheckCircle2, Clock, Award, Shield, X, Trash2, CheckCheck, ArrowRight } from 'lucide-react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
  onNotificationClick: (notif: AppNotification) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  onClearAll,
  onNotificationClick,
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs font-mono-tactical">
      <div className="w-full max-w-lg rounded-lg border border-[#38BDF8]/30 bg-[#0E1017] p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A3245] pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#182030] border border-[#38BDF8]/30 text-[#38BDF8] relative">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-cyan-400 text-[9px] font-bold text-black">
                  {unreadCount}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-100">NOTIFICATIONS</span>
                <span className="rounded-md bg-[#1E2638] px-1.5 py-0.5 text-[10px] text-[#38BDF8] border border-[#38BDF8]/30 font-bold">
                  {unreadCount} UNREAD
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Deadlines, lecturer participation marks & team task updates
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-100 p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Toolbar */}
        <div className="flex items-center justify-between text-xs border-b border-[#1E2638] pb-2 shrink-0">
          <button
            onClick={onMarkAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-1 text-[#38BDF8] hover:underline disabled:opacity-40"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Mark all as read</span>
          </button>

          <button
            onClick={onClearAll}
            disabled={notifications.length === 0}
            className="flex items-center gap-1 text-slate-400 hover:text-red-400 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear notifications</span>
          </button>
        </div>

        {/* Notification List */}
        <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No notifications at present. You are all caught up!
            </div>
          ) : (
            notifications.map((notif) => {
              const getIcon = () => {
                if (notif.type === 'deadline') return <Clock className="h-4 w-4 text-amber-400 shrink-0" />;
                if (notif.type === 'mark') return <Award className="h-4 w-4 text-emerald-400 shrink-0" />;
                if (notif.type === 'attendance') return <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />;
                return <Bell className="h-4 w-4 text-[#38BDF8] shrink-0" />;
              };

              return (
                <div
                  key={notif.id}
                  onClick={() => onNotificationClick(notif)}
                  className={`p-3 rounded-md border text-left cursor-pointer transition-all flex items-start gap-3 ${
                    notif.read
                      ? 'border-[#2A3245]/60 bg-[#13161F] text-slate-300 hover:border-slate-700'
                      : 'border-[#38BDF8]/30 bg-[#162030] text-slate-100 hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="mt-0.5">{getIcon()}</div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-100 block">{notif.title}</span>
                      <span className="text-[10px] text-slate-400">{notif.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-snug">{notif.message}</p>
                    {notif.actionTab && (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-[#38BDF8] pt-1">
                        <span>Tap to open {notif.actionTab.toUpperCase()}</span>
                        <ArrowRight className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};
