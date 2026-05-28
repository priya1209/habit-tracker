import { useState } from 'react';

interface Log {
    date: string;
    completed: boolean;
}

interface Achievement {
    id: string;
    type: 'streak' | 'total' | 'monthly';
    title: string;
    description: string;
    icon: string;
    unlockedAt: string;
    habitId?: string;
}

interface Habit {
    id: string;
    name: string;
    color: string;
    logs: Log[];
    createdAt: string;
    reminderTime?: string; // HH:MM format
    streak: number;
    bestStreak: number;
}

// Custom hook for localStorage
export function useLocalStorage<T>(key: string, initialValue: T) {
    const [storedValue, setStoredValue] = useState<T>(() => {
        if (typeof window === 'undefined') {
            return initialValue;
        }
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.log(error);
            return initialValue;
        }
    });

    const setValue = (value: T | ((val: T) => T)) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.log(error);
        }
    };

    return [storedValue, setValue] as const;
}

export type { Habit, Log, Achievement };
