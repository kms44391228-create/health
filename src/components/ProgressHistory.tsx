import React, { useState } from 'react';
import { DailyLog, UserProfile } from '../types';
import { Calendar, Plus, Scale, TrendingDown, CheckCircle2, History } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';

interface ProgressHistoryProps {
  profile: UserProfile;
  dailyLogs: DailyLog[];
  onAddWeightLog: (date: string, weightKg: number, notes?: string) => void;
}

export const ProgressHistory: React.FC<ProgressHistoryProps> = ({ profile, dailyLogs, onAddWeightLog }) => {
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [logWeight, setLogWeight] = useState<number>(profile.currentWeightKg);
  const [logNotes, setLogNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logWeight || logWeight <= 0) return;
    onAddWeightLog(logDate, logWeight, logNotes);
    setLogNotes('');
  };

  // Sort logs by date ascending for chart
  const sortedLogs = [...dailyLogs]
    .filter((l) => l.weightKg !== undefined)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const chartData = sortedLogs.map((l) => ({
    dateStr: l.date.substring(5), // MM-DD
    weight: l.weightKg,
    targetWeight: profile.targetWeightKg,
  }));

  return (
    <div className="space-y-6">
      {/* Quick Weight Log Entry Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Scale className="w-5 h-5 text-emerald-600" />
          체중 측정 기록 추가하기
        </h3>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">측정 날짜</label>
            <input
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">체중 (kg)</label>
            <input
              type="number"
              step="0.1"
              value={logWeight || ''}
              onChange={(e) => setLogWeight(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">메모 (선택)</label>
            <input
              type="text"
              placeholder="예: 공복 상태 측정"
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            />
          </div>

          <button
            type="submit"
            className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>기록 저장</span>
          </button>
        </form>
      </div>

      {/* Actual Weight Progress Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-emerald-600" />
            실제 측정 체중 변화 추이
          </h3>
          <p className="text-xs text-slate-500">기록된 일별 체중 트렌드</p>
        </div>

        {chartData.length < 2 ? (
          <div className="text-center py-10 text-xs text-slate-400 bg-slate-50 rounded-2xl">
            체중 기록이 2개 이상 모이면 변화 그래프가 생성됩니다.
          </div>
        ) : (
          <div className="w-full h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="dateStr" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  domain={[(dataMin: number) => Math.floor(profile.targetWeightKg - 2), (dataMax: number) => Math.ceil(dataMax + 2)]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  unit="kg"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine y={profile.targetWeightKg} stroke="#10B981" strokeDasharray="4 4" label="목표 체중" />
                <Line type="monotone" dataKey="weight" name="체중" stroke="#0f172a" strokeWidth={3} dot={{ r: 5, fill: '#0f172a' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* History Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <History className="w-5 h-5 text-emerald-600" />
          과거 일일 기록 내역
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                <th className="py-3 px-4">날짜</th>
                <th className="py-3 px-4">체중 (kg)</th>
                <th className="py-3 px-4">식사 수</th>
                <th className="py-3 px-4">수분 섭취</th>
                <th className="py-3 px-4">메모</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {dailyLogs.map((log) => (
                <tr key={log.date} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{log.date}</td>
                  <td className="py-3 px-4 font-extrabold text-emerald-600">
                    {log.weightKg ? `${log.weightKg} kg` : '-'}
                  </td>
                  <td className="py-3 px-4">{log.meals.length} 회</td>
                  <td className="py-3 px-4 text-blue-600">{log.waterIntakeMl} ml</td>
                  <td className="py-3 px-4 text-slate-500">{log.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
