import React, { useState } from 'react';
import { UserProfile, BodyMetricsCalculated, TrajectoryPoint } from '../types';
import { generateTrajectoryPoints, getMetabolicSafetyAlerts } from '../utils/dietCalculations';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Calendar, Target, Flame, TrendingDown, AlertTriangle, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

interface TrajectoryChartSectionProps {
  profile: UserProfile;
  metrics: BodyMetricsCalculated;
}

export const TrajectoryChartSection: React.FC<TrajectoryChartSectionProps> = ({ profile, metrics }) => {
  const [selectedScenario, setSelectedScenario] = useState<'myPlan' | 'recommended' | 'conservative' | 'aggressive'>(
    'myPlan'
  );

  const trajectoryPoints = generateTrajectoryPoints(profile, metrics);
  const safetyAlerts = getMetabolicSafetyAlerts(profile, metrics);

  const weightToLose = Number((profile.currentWeightKg - profile.targetWeightKg).toFixed(1));

  // Calculate comparative days for scenarios
  const getScenarioDays = (rateKgPerWeek: number) => {
    if (rateKgPerWeek <= 0 || weightToLose <= 0) return 0;
    const weeks = weightToLose / rateKgPerWeek;
    return Math.ceil(weeks * 7);
  };

  const myPlanDays = metrics.projectedDays;
  const recDays = getScenarioDays(0.5);
  const consDays = getScenarioDays(0.25);
  const aggDays = getScenarioDays(0.75);

  const getDateStrForDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
  };

  return (
    <div className="space-y-6">
      {/* Target Timeline Highlight Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-emerald-100">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>식단 기반 실시간 감량 예측 리포트</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              목표 체중 <span className="text-amber-300">{profile.targetWeightKg}kg</span> 달성 예정일
            </h2>

            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-3xl sm:text-4xl font-black text-white">{metrics.projectedTargetDate}</span>
              <span className="text-lg font-bold text-emerald-100">
                (약 {metrics.projectedWeeks}주 / {metrics.projectedDays}일 소요)
              </span>
            </div>

            <p className="text-xs sm:text-sm text-emerald-100/90 pt-1">
              현재 설정된 하루 <span className="font-bold underline text-white">{metrics.targetDailyCalories.toLocaleString()} kcal</span> 섭취
              (일일 -{metrics.dailyCalorieDeficit} kcal 적자) 유지 시 예상 수치입니다.
            </p>
          </div>

          {/* Quick Stat Pill */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 w-full md:w-auto min-w-[240px] flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs text-emerald-100">
              <span>총 감량 목표</span>
              <span className="font-bold text-white text-sm">-{weightToLose} kg</span>
            </div>
            <div className="flex justify-between items-center text-xs text-emerald-100">
              <span>주당 감량 속도</span>
              <span className="font-bold text-white text-sm">-{metrics.weeklyWeightLossKg} kg/주</span>
            </div>
            <div className="flex justify-between items-center text-xs text-emerald-100">
              <span>총 예상 소모 적자</span>
              <span className="font-bold text-amber-300 text-sm">
                {(weightToLose * 7700).toLocaleString()} kcal
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Safety & Metabolic Health Alerts */}
      {safetyAlerts.length > 0 && (
        <div className="space-y-3">
          {safetyAlerts.map((alert, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border flex items-start gap-3 text-xs leading-relaxed ${
                alert.level === 'danger'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : alert.level === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-blue-50 border-blue-200 text-blue-900'
              }`}
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-current" />
              <div>
                <h4 className="font-bold text-sm mb-0.5">{alert.title}</h4>
                <p>{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chart Section Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-emerald-600" />
              식단에 따른 체중 감량 추이 (Weight Loss Trajectory)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              주차별 체중 감소 라인과 목표 선을 비교 분석합니다
            </p>
          </div>

          {/* Scenario Selector Toggle */}
          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              id="scenario-my-plan"
              onClick={() => setSelectedScenario('myPlan')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedScenario === 'myPlan'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              내 맞춤 플랜 (-{metrics.weeklyWeightLossKg}kg/주)
            </button>
            <button
              id="scenario-recommended"
              onClick={() => setSelectedScenario('recommended')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedScenario === 'recommended'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              안전 추천 (-0.5kg/주)
            </button>
            <button
              id="scenario-conservative"
              onClick={() => setSelectedScenario('conservative')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedScenario === 'conservative'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              완만 감량 (-0.25kg/주)
            </button>
            <button
              id="scenario-aggressive"
              onClick={() => setSelectedScenario('aggressive')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedScenario === 'aggressive'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              빠른 감량 (-0.75kg/주)
            </button>
          </div>
        </div>

        {/* Recharts Chart View */}
        <div className="w-full h-[320px] sm:h-[380px] pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={trajectoryPoints}
              margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="dateStr" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis
                domain={[(dataMin: number) => Math.floor(profile.targetWeightKg - 2), (dataMax: number) => Math.ceil(profile.currentWeightKg + 1)]}
                tick={{ fontSize: 11, fill: '#64748B' }}
                unit="kg"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                  fontSize: '12px',
                }}
                formatter={(value: any, name: any) => [
                  `${value} kg`,
                  name === 'projectedWeight'
                    ? '내 플랜 예상 체중'
                    : name === 'recommendedWeight'
                    ? '안전 감량 (-0.5kg/주)'
                    : name === 'conservativeWeight'
                    ? '완만 감량 (-0.25kg/주)'
                    : name === 'aggressiveWeight'
                    ? '빠른 감량 (-0.75kg/주)'
                    : '실제 기록 체중',
                ]}
              />
              <Legend
                verticalAlign="top"
                height={36}
                wrapperStyle={{ fontSize: '12px', color: '#475569' }}
              />

              {/* Goal Weight Reference Line */}
              <ReferenceLine
                y={profile.targetWeightKg}
                label={{
                  value: `목표: ${profile.targetWeightKg}kg`,
                  position: 'insideBottomRight',
                  fill: '#10B981',
                  fontSize: 12,
                  fontWeight: 'bold',
                }}
                stroke="#10B981"
                strokeDasharray="4 4"
                strokeWidth={2}
              />

              {/* My Plan Line */}
              {(selectedScenario === 'myPlan' || selectedScenario === 'recommended') && (
                <Line
                  type="monotone"
                  dataKey="projectedWeight"
                  name="내 플랜 예상 체중"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#10B981' }}
                  activeDot={{ r: 6 }}
                />
              )}

              {/* Recommended Line */}
              {selectedScenario === 'recommended' && (
                <Line
                  type="monotone"
                  dataKey="recommendedWeight"
                  name="안전 추천 (-0.5kg/주)"
                  stroke="#0EA5E9"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                  dot={false}
                />
              )}

              {/* Conservative Line */}
              {selectedScenario === 'conservative' && (
                <Line
                  type="monotone"
                  dataKey="conservativeWeight"
                  name="완만 감량 (-0.25kg/주)"
                  stroke="#6366F1"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              )}

              {/* Aggressive Line */}
              {selectedScenario === 'aggressive' && (
                <Line
                  type="monotone"
                  dataKey="aggressiveWeight"
                  name="빠른 감량 (-0.75kg/주)"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              )}

              {/* Actual Logged Weight Overlay */}
              <Line
                type="monotone"
                dataKey="actualWeight"
                name="실제 기록 체중"
                stroke="#0f172a"
                strokeWidth={3}
                dot={{ r: 5, fill: '#0f172a' }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Scenario Comparison Table */}
        <div className="pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
            다이어트 시나리오별 감량 소요 기간 비교
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* My Plan */}
            <div className="bg-emerald-50/70 border border-emerald-300 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">내 현재 설정</span>
                <span className="text-[10px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded">
                  주 -{metrics.weeklyWeightLossKg}kg
                </span>
              </div>
              <div className="text-lg font-black text-emerald-800">{myPlanDays}일 소요</div>
              <div className="text-[11px] text-emerald-700">{getDateStrForDays(myPlanDays)} 달성</div>
            </div>

            {/* Recommended */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">안전 표준 플랜</span>
                <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                  주 -0.5kg
                </span>
              </div>
              <div className="text-lg font-black text-slate-800">{recDays}일 소요</div>
              <div className="text-[11px] text-slate-500">{getDateStrForDays(recDays)} 달성</div>
            </div>

            {/* Conservative */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">완만 플랜</span>
                <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                  주 -0.25kg
                </span>
              </div>
              <div className="text-lg font-black text-slate-800">{consDays}일 소요</div>
              <div className="text-[11px] text-slate-500">{getDateStrForDays(consDays)} 달성</div>
            </div>

            {/* Aggressive */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">빠른 타이트 플랜</span>
                <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                  주 -0.75kg
                </span>
              </div>
              <div className="text-lg font-black text-slate-800">{aggDays}일 소요</div>
              <div className="text-[11px] text-slate-500">{getDateStrForDays(aggDays)} 달성</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
