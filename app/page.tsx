"use client";
import { useState } from 'react';

import { LayoutGrid, ListTodo, Sparkles, Trophy } from 'lucide-react';
import HabitList from '@/src/Components/HabitList';
import Dashboard from '@/src/Components/Dashboard';
import Achievements from '@/src/Components/Achievements';

export default function Home() {
  const [view, setView] = useState<'tracker' | 'dashboard' | 'achievements'>('tracker');
  const [selectedMonth, setSelectedMonth] = useState<number | undefined>();
  const [selectedYear, setSelectedYear] = useState<number | undefined>();

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const handleMonthSelect = (month: number, year: number) => {
    setSelectedMonth(month);
    setSelectedYear(year);
    setView('tracker');
  };

  const isCurrentMonth = selectedMonth === currentMonth && selectedYear === currentYear;

  return (
    <main className="min-h-screen bg-pastel-base py-8 px-4 font-sans">
      <div className="max-w-7xl mx-auto">

        {/* Floating Aesthetic Header/Nav */}
        <nav className="flex justify-between items-center mb-12">
          <div className="flex justify-center flex-1">
            <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl border border-pastel-border shadow-lg flex gap-2">
              <button
                onClick={() => setView('tracker')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'tracker' ? 'bg-stone-800 text-white shadow-md' : 'text-stone-400 hover:bg-stone-50'
                  }`}
              >
                <ListTodo size={18} /> Tracker
              </button>
              <button
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'dashboard' ? 'bg-stone-800 text-white shadow-md' : 'text-stone-400 hover:bg-stone-50'
                  }`}
              >
                <LayoutGrid size={18} /> Dashboard
              </button>
              <button
                onClick={() => setView('achievements')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'achievements' ? 'bg-stone-800 text-white shadow-md' : 'text-stone-400 hover:bg-stone-50'
                  }`}
              >
                <Trophy size={18} /> Achievements
              </button>
            </div>
          </div>
        </nav>

        {/* Content Switching */}
        {view === 'tracker' ? (
          <>
            <header className="mb-10 text-center">
              <div className="flex items-center justify-center gap-2 text-pastel-accent mb-2">
                <Sparkles size={20} />
                <span className="uppercase tracking-[0.4em] text-xs font-black">Habit Tracker</span>
              </div>
            </header>
            <HabitList selectedMonth={selectedMonth} selectedYear={selectedYear} />
          </>
        ) : view === 'achievements' ? (
          <Achievements />
        ) : (
          <Dashboard onMonthSelect={handleMonthSelect} selectedMonth={selectedMonth} selectedYear={selectedYear} />
        )}

      </div>
    </main>
  );
}