import { useEffect, useState } from 'react';

interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'achievement' | 'reminder' | 'milestone';
    timestamp: string;
    read: boolean;
}

export function useNotifications() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [permission, setPermission] = useState<NotificationPermission>('default');

    useEffect(() => {
        // Request notification permission
        if ('Notification' in window) {
            Notification.requestPermission().then(setPermission);
        }
    }, []);

    const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
        const newNotification: Notification = {
            ...notification,
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            read: false
        };

        setNotifications(prev => [newNotification, ...prev]);

        // Show browser notification if permission granted
        if (permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.ico'
            });
        }
    };

    const markAsRead = (id: string) => {
        setNotifications(prev => 
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
    };

    const clearNotifications = () => {
        setNotifications([]);
    };

    const scheduleReminder = (habitName: string, time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        const now = new Date();
        const reminderTime = new Date();
        reminderTime.setHours(hours, minutes, 0, 0);

        // If time has passed today, schedule for tomorrow
        if (reminderTime <= now) {
            reminderTime.setDate(reminderTime.getDate() + 1);
        }

        const timeUntilReminder = reminderTime.getTime() - now.getTime();

        setTimeout(() => {
            addNotification({
                title: 'Habit Reminder',
                message: `Time to complete: ${habitName}`,
                type: 'reminder'
            });
        }, timeUntilReminder);
    };

    return {
        notifications,
        addNotification,
        markAsRead,
        clearNotifications,
        scheduleReminder,
        permission
    };
}
