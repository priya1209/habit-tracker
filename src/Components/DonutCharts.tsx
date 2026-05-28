"use client";
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useLocalStorage, Habit } from '@/src/hooks/useLocalStorage';

interface ChartData {
    name: string;
    value: number;
    color: string;
}

interface DonutChartProps {
    title: string;
    data: ChartData[];
    totalValue: number;
}

function DonutChart({ title, data, totalValue }: DonutChartProps) {
    const RADIAN = Math.PI / 180;
    const renderCustomizedLabel = ({
        cx, cy, midAngle, innerRadius, outerRadius, percent
    }: any) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);

        if (percent < 0.05) return null; // Don't show label for very small slices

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
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomizedLabel}
                            outerRadius={80}
                            innerRadius={40}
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
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            formatter={(value: string, entry: any) => [
                                <span key="legend-value" className="text-sm">{value}</span>,
                                <span key="legend-percent" className="text-xs text-stone-500 ml-2">
                                    ({((entry.payload.value / totalValue) * 100).toFixed(1)}%)
                                </span>
                            ]}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center">
                <p className="text-2xl font-black text-stone-800">{totalValue}</p>
                <p className="text-xs text-stone-500">Total Days</p>
            </div>
        </div>
    );
}

export default function DonutCharts() {
    const [habits] = useLocalStorage<Habit[]>('habits', []);
    const [selectedMonth, setSelectedMonth] = React.useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = React.useState(new Date().getFullYear());

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const getDaysInMonth = (month: number, year: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const chartData = useMemo(() => {
        const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);

        // Individual habit completion data
        const habitData: ChartData[] = habits.map(habit => {
            const completedDays = habit.logs.filter(log => {
                const logDate = new Date(log.date);
                return logDate.getMonth() === selectedMonth && logDate.getFullYear() === selectedYear;
            }).length;

            return {
                name: habit.name,
                value: completedDays,
                color: habit.color === 'pastel-pink' ? '#fca5a5' :
                    habit.color === 'pastel-blue' ? '#93c5fd' :
                        habit.color === 'pastel-purple' ? '#c4b5fd' : '#86efac'
            };
        }).filter(habit => habit.value > 0); // Only show habits with activity

        // Overall completion vs missed
        const totalCompleted = habitData.reduce((sum, habit) => sum + habit.value, 0);
        const totalPossible = habits.length * daysInMonth;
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

        return { habitData, overallData, totalCompleted, totalPossible };
    }, [habits, selectedMonth, selectedYear]);

    return (
        <div className="space-y-6">
            {/* Month Selector */}
            <div className="bg-white p-6 rounded-4xl border border-pastel-border shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm uppercase tracking-widest opacity-50">Select Month</h3>
                </div>
                <div className="flex gap-4 items-center">
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(Number(e.target.value))}
                        className="px-4 py-2 border border-pastel-border rounded-lg focus:outline-none focus:ring-2 focus:ring-pastel-accent"
                    >
                        {months.map((month, index) => (
                            <option key={month} value={index}>{month}</option>
                        ))}
                    </select>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="px-4 py-2 border border-pastel-border rounded-lg focus:outline-none focus:ring-2 focus:ring-pastel-accent"
                    >
                        {[2023, 2024, 2025, 2026].map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Overall Completion Donut */}
            <DonutChart
                title={`${months[selectedMonth]} ${selectedYear} - Overall Completion`}
                data={chartData.overallData}
                totalValue={chartData.totalPossible}
            />

            {/* Individual Habit Donuts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {chartData.habitData.map((habit, index) => (
                    <DonutChart
                        key={index}
                        title={habit.name}
                        data={[
                            { name: 'Completed', value: habit.value, color: habit.color },
                            {
                                name: 'Remaining',
                                value: getDaysInMonth(selectedMonth, selectedYear) - habit.value,
                                color: '#e5e7eb'
                            }
                        ]}
                        totalValue={getDaysInMonth(selectedMonth, selectedYear)}
                    />
                ))}
            </div>

            {chartData.habitData.length === 0 && (
                <div className="bg-white p-12 rounded-4xl border border-pastel-border shadow-sm text-center">
                    <p className="text-stone-500">No habit data available for {months[selectedMonth]} {selectedYear}</p>
                    <p className="text-stone-400 text-sm mt-2">Start tracking habits to see donut charts!</p>
                </div>
            )}
        </div>
    );
}
