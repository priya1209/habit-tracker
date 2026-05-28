"use client";
import React, { useMemo, useState } from 'react';
import { BarChart3, PieChart, TrendingUp, Calendar } from 'lucide-react';
import { useLocalStorage, Habit } from '@/src/hooks/useLocalStorage';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
}

interface DashboardProps {
    onMonthSelect?: (month: number, year: number) => void;
    selectedMonth?: number;
    selectedYear?: number;
}

interface ChartData {
    name: string;
    value: number;
    color: string;
}

function DonutChart({ title, data, totalValue }: { title: string; data: ChartData[]; totalValue: number }) {
    const RADIAN = Math.PI / 180;
    const renderCustomizedLabel = ({
        cx, cy, midAngle, innerRadius, outerRadius, percent
    }: any) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);

        if (percent < 0.05) return null;

        return (
            <text
                x={x}
                y={y}
                fill="white"
                textAnchor={x > cx ? 'start' : 'end'}
                dominantBaseline="central"
                className="text-xs font-bold"
            >
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    return (
        <div className="bg-white p-6 rounded-4xl border border-pastel-border shadow-sm">
            <h3 className="font-bold text-sm uppercase tracking-widest mb-6 opacity-50">{title}</h3>
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomizedLabel}
                            outerRadius={60}
                            innerRadius={30}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value: number) => [`${value} days`, 'Count']}
                            contentStyle={{
                                backgroundColor: '#1f2937',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#fff'
                            }}
                        />
                    </RechartsPieChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center">
                <p className="text-xl font-black text-stone-800">{totalValue}</p>
                <p className="text-xs text-stone-500">Total Days</p>
            </div>
        </div>
    );
}

export default function Dashboard({ onMonthSelect, selectedMonth, selectedYear }: DashboardProps = {}) {
    const [habits] = useLocalStorage<Habit[]>('habits', []);
    const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('monthly');

    // Get current date info
    const currentDate = new Date();
    const currentMonth = selectedMonth ?? currentDate.getMonth();
    const currentYear = selectedYear ?? currentDate.getFullYear();
    const currentDay = currentDate.getDate();

    // All months
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Get days in current month
    const getDaysInMonth = (month: number, year: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const daysInCurrentMonth = getDaysInMonth(currentMonth, currentYear);

    // Calculate stats for selected month
    const selectedMonthStats = useMemo(() => {
        const filteredHabits = habits.filter(habit => {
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

        const totalPossible = filteredHabits.length * daysInCurrentMonth;
        const totalDone = filteredHabits.reduce((acc: number, h: Habit) => {
            return acc + h.logs.filter(log => {
                const logDate = new Date(log.date);
                return logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear;
            }).length;
        }, 0);
        const completionRate = Math.round((totalDone / totalPossible) * 100) || 0;

        return { totalPossible, totalDone, completionRate, filteredHabits };
    }, [habits, currentMonth, currentYear, daysInCurrentMonth]);

    // Calculate yearly stats
    const yearlyStats = useMemo(() => {
        const totalPossible = habits.length * 365; // Approximate
        const totalDone = habits.reduce((acc: number, h: Habit) => {
            return acc + h.logs.filter(log => {
                const logDate = new Date(log.date);
                return logDate.getFullYear() === currentYear;
            }).length;
        }, 0);
        const completionRate = Math.round((totalDone / totalPossible) * 100) || 0;

        return { totalPossible, totalDone, completionRate };
    }, [habits, currentYear]);

    // Calculate chart data
    const chartData = useMemo(() => {
        const daysInMonth = getDaysInMonth(currentMonth, currentYear);

        // Overall completion vs missed
        const totalCompleted = selectedMonthStats.totalDone;
        const totalPossible = selectedMonthStats.totalPossible;
        const missedDays = Math.max(0, totalPossible - totalCompleted);

        const overallData: ChartData[] = [
            {
                name: 'Completed',
                value: totalCompleted,
                color: '#86efac'
            },
            {
                name: 'Missed',
                value: missedDays,
                color: '#fca5a5'
            }
        ];

        return { overallData, totalCompleted, totalPossible };
    }, [selectedMonthStats, currentMonth, currentYear]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500" >
            {/* Month Selector */}
            <div className="bg-white p-6 rounded-4xl border border-pastel-border shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm uppercase tracking-widest opacity-50">Monthly Overview</h3>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setViewMode('monthly')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${viewMode === 'monthly' ? 'bg-pastel-accent text-white' : 'bg-stone-100 text-stone-600'
                                }`}
                        >
                            Monthly
                        </button>
                        <button
                            onClick={() => setViewMode('yearly')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${viewMode === 'yearly' ? 'bg-pastel-accent text-white' : 'bg-stone-100 text-stone-600'
                                }`}
                        >
                            Yearly
                        </button>
                        <Calendar className="text-pastel-accent" size={20} />
                    </div>
                </div>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {months.map((month, index) => (
                        <button
                            key={month}
                            onClick={() => onMonthSelect && onMonthSelect(index, currentYear)}
                            className={`p-3 rounded-xl text-xs font-bold transition-all ${index === currentMonth
                                ? 'bg-pastel-accent text-white shadow-md'
                                : 'bg-stone-50 text-stone-600 hover:bg-stone-100 hover:scale-105'
                                }`}
                        >
                            {month.slice(0, 3)}
                        </button>
                    ))}
                </div>
                <div className="mt-4 text-center">
                    <p className="text-2xl font-black text-stone-800">
                        {months[currentMonth]} {currentYear}
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                        Day {currentDay} of {daysInCurrentMonth}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" >
                <StatCard
                    title={viewMode === 'monthly' ? `${months[currentMonth]} Completion` : `${currentYear} Completion`}
                    value={`${viewMode === 'monthly' ? selectedMonthStats.completionRate : 0}%`}
                    icon={<PieChart className="text-pastel-accent" />}
                    color="bg-pastel-pink/20"
                />
                <StatCard
                    title={viewMode === 'monthly' ? `${months[currentMonth]} Check-ins` : `${currentYear} Check-ins`}
                    value={viewMode === 'monthly' ? selectedMonthStats.totalDone : 0}
                    icon={<TrendingUp className="text-pastel-blue" />}
                    color="bg-pastel-blue/20"
                />
                <StatCard
                    title="Active Habits"
                    value={habits.length}
                    icon={<BarChart3 className="text-pastel-purple" />}
                    color="bg-pastel-purple/20"
                />
            </div>

            {/* Donut Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <DonutChart
                    title={`${months[currentMonth]} ${currentYear} - Overall Completion`}
                    data={chartData.overallData}
                    totalValue={chartData.totalPossible}
                />
                <div className="bg-white p-6 rounded-4xl border border-pastel-border shadow-sm">
                    <h3 className="font-bold text-sm uppercase tracking-widest mb-6 opacity-50">Habit Breakdown</h3>
                    <div className="space-y-4">
                        {selectedMonthStats.filteredHabits.map((habit: Habit) => {
                            const completedDays = habit.logs.filter(log => {
                                const logDate = new Date(log.date);
                                return logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear;
                            }).length;
                            const percent = Math.round((completedDays / daysInCurrentMonth) * 100);
                            return (
                                <div key={habit.id} className="flex justify-between items-center">
                                    <span className="text-sm font-medium">{habit.name}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-2 bg-stone-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-500 ${habit.color === 'pastel-pink' ? 'bg-pastel-accent' :
                                                        habit.color === 'pastel-blue' ? 'bg-pastel-blue' : 'bg-pastel-purple'
                                                    }`}
                                                style={{ width: `${percent}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-stone-600 w-12 text-right">{percent}%</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

        </div>
    );
}

function StatCard({ title, value, icon, color }: StatCardProps) {
    return (
        <div className={`${color} p-6 rounded-4xl border border-white/50 shadow-sm`}>
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-white rounded-xl shadow-sm">{icon}</div>
            </div>
            <p className="text-[10px] uppercase tracking-widest font-black opacity-40">{title}</p>
            <h4 className="text-3xl font-black text-stone-800">{value}</h4>
        </div>
    );
}