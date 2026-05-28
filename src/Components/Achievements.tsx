"use client";
import React from 'react';
import { Trophy, Flame, Target, Calendar, Star } from 'lucide-react';
import { useLocalStorage, Achievement, Habit } from '@/src/hooks/useLocalStorage';

interface AchievementCardProps {
    achievement: Achievement;
}

function AchievementCard({ achievement }: AchievementCardProps) {
    const getIcon = () => {
        switch (achievement.icon) {
            case 'flame': return <Flame className="text-orange-500" />;
            case 'trophy': return <Trophy className="text-yellow-500" />;
            case 'target': return <Target className="text-blue-500" />;
            case 'calendar': return <Calendar className="text-green-500" />;
            case 'star': return <Star className="text-purple-500" />;
            default: return <Trophy className="text-yellow-500" />;
        }
    };

    return (
        <div className="bg-white p-4 rounded-xl border border-pastel-border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
                <div className="p-2 bg-stone-50 rounded-lg">
                    {getIcon()}
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-sm text-stone-800">{achievement.title}</h4>
                    <p className="text-xs text-stone-600 mt-1">{achievement.description}</p>
                    <p className="text-xs text-stone-400 mt-2">
                        Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function Achievements() {
    const [achievements] = useLocalStorage<Achievement[]>('achievements', []);
    const [habits] = useLocalStorage<Habit[]>('habits', []);

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-4xl border border-pastel-border shadow-sm">
                <h3 className="font-bold text-sm uppercase tracking-widest mb-6 opacity-50 flex items-center gap-2">
                    <Trophy size={20} className="text-pastel-accent" />
                    Achievements
                </h3>

                {achievements.length === 0 ? (
                    <div className="text-center py-8">
                        <Trophy className="mx-auto text-stone-300 mb-4" size={48} />
                        <p className="text-stone-500 text-sm">No achievements yet. Keep tracking habits to unlock them!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {achievements.map(achievement => (
                            <AchievementCard key={achievement.id} achievement={achievement} />
                        ))}
                    </div>
                )}
            </div>

            {/* Milestone Progress */}
            <div className="bg-white p-6 rounded-4xl border border-pastel-border shadow-sm">
                <h3 className="font-bold text-sm uppercase tracking-widest mb-6 opacity-50">Milestone Progress</h3>
                <div className="space-y-4">
                    {habits.map(habit => (
                        <div key={habit.id} className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="font-medium">{habit.name}</span>
                                <span className="text-stone-600">{habit.logs.length} completions</span>
                            </div>
                            <div className="flex gap-4 text-xs text-stone-500">
                                <span>Current streak: {habit.streak} days</span>
                                <span>Best streak: {habit.bestStreak} days</span>
                            </div>
                            <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-pastel-accent transition-all duration-500"
                                    style={{ width: `${Math.min((habit.logs.length / 100) * 100, 100)}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
