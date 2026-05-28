"use client";
import React, { useState, useMemo } from 'react';
import { Plus, Sparkles, Heart } from 'lucide-react';
import { useLocalStorage, Habit, Achievement } from '@/src/hooks/useLocalStorage';

interface HabitListProps {
    selectedMonth?: number;
    selectedYear?: number;
}

export default function HabitList({ selectedMonth, selectedYear }: HabitListProps = {}) {
    const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
    const [newHabitName, setNewHabitName] = useState('');
    const [isAddingHabit, setIsAddingHabit] = useState(false);

    // Get current date info
    const currentDate = new Date();
    const currentMonth = selectedMonth ?? currentDate.getMonth();
    const currentYear = selectedYear ?? currentDate.getFullYear();

    // All months
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Get days in current month
    const DAYS_IN_MONTH = useMemo(() => {
        return new Date(currentYear, currentMonth + 1, 0).getDate();
    }, [currentMonth, currentYear]);

    const DAYS = useMemo(() => {
        return Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1);
    }, [DAYS_IN_MONTH]);

    // Filter habits for current month (habits with logs in this month OR created in this month)
    const filteredHabits = useMemo(() => {
        return habits.filter(habit => {
            // Check if habit has any logs in the selected month/year
            const hasLogsInMonth = habit.logs.some(log => {
                const logDate = new Date(log.date);
                return logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear;
            });

            // Check if habit was created in the selected month/year
            const createdDate = new Date(habit.createdAt);
            const createdInMonth = createdDate.getMonth() === currentMonth && createdDate.getFullYear() === currentYear;

            return hasLogsInMonth || createdInMonth;
        });
    }, [habits, currentMonth, currentYear]);

    // Handle Toggle
    const toggleLog = (id: string, day: number) => {
        const dateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

        setHabits(prev => prev.map(h =>
            h.id === id ? {
                ...h,
                logs: h.logs.some(log => log.date === dateStr)
                    ? h.logs.filter(log => log.date !== dateStr)
                    : [...h.logs, { date: dateStr, completed: true }]
            } : h
        ));
    };

    // Add new habit
    const addNewHabit = () => {
        if (newHabitName.trim()) {
            const newHabit: Habit = {
                id: Date.now().toString(),
                name: newHabitName.trim(),
                color: 'pastel-green',
                logs: [],
                createdAt: `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-01`,
                streak: 0,
                bestStreak: 0
            };
            setHabits(prev => [...prev, newHabit]);
            setNewHabitName('');
            setIsAddingHabit(false);
        }
    };

    return (
        <div className="min-h-screen bg-pastel-base text-pastel-text p-4 md:p-10 font-sans">
            <div className="max-w-7xl mx-auto">

                {/* Header Area */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-pastel-accent font-bold tracking-widest text-xs uppercase mb-2">
                            <Sparkles size={16} /> <span>Monthly Intention</span>
                        </div>
                        <h1 className="text-6xl font-serif font-black text-stone-800 tracking-tighter">{months[currentMonth]}</h1>
                    </div>
                    <div className="bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-pastel-border italic text-sm">
                        &ldquo;Energy flows where intention goes.&rdquo;
                    </div>
                </div>

                {/* Main Grid Card */}
                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-stone-200/60 border border-pastel-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-separate border-spacing-0">
                            <thead>
                                <tr>
                                    <th className="sticky left-0 z-30 bg-white p-6 text-left border-b border-r border-pastel-border min-w-[220px]">
                                        <span className="text-[10px] uppercase tracking-[0.2em] font-black opacity-40">Habit Name</span>
                                    </th>
                                    {DAYS.map(day => (
                                        <th key={day} className="p-3 border-b border-r border-pastel-border min-w-[45px] text-[11px] font-bold text-stone-400 bg-stone-50/30">
                                            {day}
                                        </th>
                                    ))}
                                    <th className="sticky right-0 z-30 bg-pastel-blue/10 p-4 border-b border-pastel-border text-[10px] font-black uppercase tracking-widest">
                                        Score
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredHabits.map((habit) => (
                                    <tr key={habit.id} className="group transition-colors">
                                        <td className="sticky left-0 z-20 bg-white group-hover:bg-pastel-base/50 p-5 border-b border-r border-pastel-border font-medium text-stone-700 italic">
                                            {habit.name}
                                        </td>

                                        {DAYS.map(day => {
                                            const dateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                                            const isActive = habit.logs.some(log => log.date === dateStr);
                                            return (
                                                <td key={day} className="p-0 border-b border-r border-pastel-border">
                                                    <button
                                                        onClick={() => toggleLog(habit.id, day)}
                                                        className={`w-full h-14 flex items-center justify-center transition-all duration-300
                              ${isActive ? 'bg-pastel-pink/30' : 'hover:bg-pastel-peach/20'}
                            `}
                                                    >
                                                        {isActive && (
                                                            <div className="w-7 h-7 rounded-full bg-pastel-accent shadow-sm flex items-center justify-center animate-in zoom-in duration-300">
                                                                <span className="text-white text-[10px] font-bold">✓</span>
                                                            </div>
                                                        )}
                                                    </button>
                                                </td>
                                            );
                                        })}

                                        <td className="sticky right-0 z-20 bg-white group-hover:bg-pastel-base/50 p-4 border-b border-pastel-border text-center font-bold text-pastel-accent">
                                            {habit.logs.length}
                                        </td>
                                    </tr>
                                ))}

                                {/* New Habit Input Row */}
                                {isAddingHabit && (
                                    <tr className="animate-in fade-in duration-300">
                                        <td className="sticky left-0 z-20 bg-pastel-green/10 p-5 border-b border-r border-pastel-border">
                                            <input
                                                type="text"
                                                value={newHabitName}
                                                onChange={(e) => setNewHabitName(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && addNewHabit()}
                                                placeholder="Enter habit name..."
                                                className="w-full px-3 py-2 border border-pastel-border rounded-lg focus:outline-none focus:ring-2 focus:ring-pastel-accent text-stone-700 placeholder-stone-400"
                                                autoFocus
                                            />
                                        </td>
                                        {DAYS.map(day => (
                                            <td key={day} className="p-0 border-b border-r border-pastel-border bg-pastel-green/5" />
                                        ))}
                                        <td className="sticky right-0 z-20 bg-pastel-green/10 p-4 border-b border-pastel-border text-center">
                                            <div className="flex gap-2 justify-center">
                                                <button
                                                    onClick={addNewHabit}
                                                    className="px-3 py-1 bg-pastel-accent text-white text-xs font-bold rounded-full hover:scale-105 transition-transform"
                                                >
                                                    ✓
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setIsAddingHabit(false);
                                                        setNewHabitName('');
                                                    }}
                                                    className="px-3 py-1 bg-stone-300 text-white text-xs font-bold rounded-full hover:scale-105 transition-transform"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Action Bar */}
                    <div className="p-6 bg-stone-50/50 flex justify-between items-center border-t border-pastel-border">
                        <button
                            onClick={() => setIsAddingHabit(true)}
                            className="flex items-center gap-2 px-5 py-2 rounded-full bg-stone-800 text-white text-sm font-bold hover:scale-105 transition-transform shadow-lg shadow-stone-300"
                        >
                            <Plus size={18} /> New Habit
                        </button>
                        <div className="flex items-center gap-6">
                            <div className="text-[10px] font-black uppercase tracking-widest opacity-40">
                                Monthly Average: {filteredHabits.length > 0 ? Math.round((filteredHabits.reduce((acc, h) => {
                                    return acc + h.logs.filter(log => {
                                        const logDate = new Date(log.date);
                                        return logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear;
                                    }).length;
                                }, 0) / (filteredHabits.length * DAYS_IN_MONTH)) * 100) : 0}%
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Notes Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
                    <div className="p-8 bg-pastel-purple/20 rounded-[2rem] border border-pastel-purple/30 relative overflow-hidden">
                        <Heart className="absolute -right-4 -bottom-4 text-pastel-purple/40 rotate-12" size={80} />
                        <h3 className="font-black text-xs uppercase tracking-widest mb-4">Focus Area</h3>
                        <p className="text-sm leading-relaxed opacity-80">Prioritizing rest and deep work over busy-ness this month.</p>
                    </div>

                    <div className="md:col-span-2 p-8 bg-white rounded-[2rem] border border-pastel-border shadow-sm">
                        <h3 className="font-black text-xs uppercase tracking-widest mb-4">Reflections & Gratitude</h3>
                        <div className="space-y-4">
                            {[1, 2].map(i => (
                                <div key={i} className="h-px bg-stone-100 w-full" />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}