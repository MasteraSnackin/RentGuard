import { useEffect } from 'react';
import { useGetMyNotifications, useMarkNotificationAsRead } from '../hooks/useQueries';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Bell, X, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export default function NotificationBanner() {
  const { data: notifications } = useGetMyNotifications();
  const markAsRead = useMarkNotificationAsRead();

  const unreadNotifications = notifications?.filter(n => !n.read) || [];

  useEffect(() => {
    // Show toast for new notifications
    if (unreadNotifications.length > 0) {
      const latestNotif = unreadNotifications[0];
      const notifTime = Number(latestNotif.timestamp) / 1000000;
      const timeDiff = Date.now() - notifTime;
      
      // Only show toast if notification is less than 5 seconds old
      if (timeDiff < 5000) {
        toast(latestNotif.message, {
          description: formatDistanceToNow(notifTime, { addSuffix: true }),
        });
      }
    }
  }, [notifications?.length]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4" />;
      case 'info':
        return <Info className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getVariant = (type: string): 'default' | 'destructive' => {
    return type === 'warning' ? 'destructive' : 'default';
  };

  if (unreadNotifications.length === 0) return null;

  return (
    <div className="space-y-2 mb-6">
      {unreadNotifications.slice(0, 3).map((notification) => (
        <Alert key={notification.id} variant={getVariant(notification.type)}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2 flex-1">
              {getIcon(notification.type)}
              <div className="flex-1">
                <AlertTitle className="text-sm font-semibold">
                  {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                </AlertTitle>
                <AlertDescription className="text-sm">
                  {notification.message}
                </AlertDescription>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(Number(notification.timestamp) / 1000000, { addSuffix: true })}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => markAsRead.mutate(notification.id)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </Alert>
      ))}
    </div>
  );
}
