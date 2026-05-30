import { useNotificationsQuery, useMarkAllAsReadMutation, useMarkAsReadMutation } from '@/features/notifications/api/notifications.queries';
import { cn } from '@/lib/cn';

function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  
  const years = Math.floor(days / 365);
  return `${years}y ago`;
}


export function NotificationsPage() {
  const { data: notifications, isPending } = useNotificationsQuery();
  const markAllAsRead = useMarkAllAsReadMutation();
  const markAsRead = useMarkAsReadMutation();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications</h1>
        <button
          onClick={() => markAllAsRead.mutate()}
          disabled={markAllAsRead.isPending || notifications?.every(n => n.isRead)}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Mark all as read
        </button>
      </div>

      {isPending ? (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-slate-100 rounded-2xl" />
          ))}
        </div>
      ) : notifications?.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          You have no notifications.
        </div>
      ) : (
        <div className="space-y-4">
          {notifications?.map(notification => (
            <div
              key={notification.id}
              className={cn(
                'p-4 rounded-2xl border transition-colors flex justify-between items-start',
                notification.isRead
                  ? 'bg-white border-slate-200'
                  : 'bg-blue-50/50 border-blue-100'
              )}
            >
              <div className="flex-1">
                <p className={cn('text-sm', notification.isRead ? 'text-slate-600' : 'text-slate-900 font-medium')}>
                  {notification.message}
                </p>
                <span className="text-xs text-slate-400 mt-2 block">
                  {timeAgo(notification.createdAt)}
                </span>
              </div>
              {!notification.isRead && (
                <button
                  onClick={() => markAsRead.mutate(notification.id)}
                  disabled={markAsRead.isPending}
                  className="shrink-0 ml-4 h-2 w-2 rounded-full bg-blue-600 outline-none hover:ring-4 hover:ring-blue-100 transition-all"
                  aria-label="Mark as read"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
