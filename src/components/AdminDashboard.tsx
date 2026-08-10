import React, { useState, useEffect } from 'react';
import { AdminStats, SystemUser, FoodPreset, MealCategory } from '../types';
import {
  getStoredAdminStats,
  getStoredSystemUsers,
  getStoredFoodPresets,
  updateStoredUserStatus,
  addStoredFoodPreset,
  deleteStoredFoodPreset,
} from '../utils/localStorageStore';
import {
  ShieldCheck,
  Users,
  Utensils,
  TrendingDown,
  Sparkles,
  Server,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Activity,
  Flame,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [presets, setPresets] = useState<FoodPreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'users' | 'presets'>('overview');

  // New Preset Form State
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetCategory, setNewPresetCategory] = useState<MealCategory>('lunch');
  const [newPresetCalories, setNewPresetCalories] = useState<number>(200);
  const [newPresetCarbs, setNewPresetCarbs] = useState<number>(20);
  const [newPresetProtein, setNewPresetProtein] = useState<number>(20);
  const [newPresetFat, setNewPresetFat] = useState<number>(5);
  const [newPresetAmount, setNewPresetAmount] = useState('1인분 (200g)');
  const [newPresetTag, setNewPresetTag] = useState('추천');

  const loadAdminData = () => {
    setLoading(true);
    setError(null);
    try {
      const dataStats = getStoredAdminStats();
      const dataUsers = getStoredSystemUsers();
      const dataPresets = getStoredFoodPresets();

      setStats(dataStats);
      setUsers(dataUsers);
      setPresets(dataPresets);
    } catch (err: any) {
      setError(err.message || '데이터를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleUpdateUserStatus = (userId: string, newStatus: 'active' | 'paused' | 'goal_reached') => {
    try {
      const updatedUsers = updateStoredUserStatus(userId, newStatus);
      setUsers(updatedUsers);
      setStats(getStoredAdminStats());
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddPreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;

    try {
      const added = addStoredFoodPreset({
        name: newPresetName,
        category: newPresetCategory,
        calories: Number(newPresetCalories),
        carbsGrams: Number(newPresetCarbs),
        proteinGrams: Number(newPresetProtein),
        fatGrams: Number(newPresetFat),
        amount: newPresetAmount,
        tags: [newPresetTag],
      });

      setPresets((prev) => [...prev, added]);
      setStats(getStoredAdminStats());

      // Reset Form
      setNewPresetName('');
      alert('새로운 표준 음식 프리셋이 localStorage에 추가되었습니다!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeletePreset = (presetId: string) => {
    if (!confirm('정말 이 음식 프리셋을 삭제하시겠습니까?')) return;
    try {
      deleteStoredFoodPreset(presetId);
      setPresets((prev) => prev.filter((p) => p.id !== presetId));
      setStats(getStoredAdminStats());
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(searchUserQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Admin Top Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>통합 백엔드 시스템 관리 센터</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              핏트래커 (FitTracker) 관리자 대시보드
            </h2>
            <p className="text-xs text-slate-300">
              서비스 전체 가입자 데이터, AI 식단 스캔 통계 및 통합 음식 DB 관리
            </p>
          </div>

          <button
            onClick={loadAdminData}
            disabled={loading}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700/80 flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>데이터 새로고침</span>
          </button>
        </div>

        {/* Sub Navigation Bar inside Admin */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'overview'
                ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            전체 지표 요약
          </button>
          <button
            onClick={() => setActiveSubTab('users')}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'users'
                ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            회원 및 감량 현황 ({users.length}명)
          </button>
          <button
            onClick={() => setActiveSubTab('presets')}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'presets'
                ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            표준 음식 DB 관리 ({presets.length}개)
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* OVERVIEW SUB-TAB */}
      {activeSubTab === 'overview' && stats && (
        <div className="space-y-6">
          {/* Key KPI Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">총 서비스 회원</span>
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900">{stats.totalUsers} 명</div>
              <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />오늘 활성 {stats.activeToday}명
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">총 기록된 식단</span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Utensils className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900">{stats.totalMealsLogged} 건</div>
              <div className="text-[11px] text-slate-400">전체 사용자 누적</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">누적 체중 감량합</span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <TrendingDown className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-600">-{stats.totalWeightLossKg} kg</div>
              <div className="text-[11px] text-slate-400">평균 적자 {stats.avgCaloriesDeficit} kcal</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">AI 영양 스캔 호출</span>
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900">{stats.aiScansCount} 회</div>
              <div className="text-[11px] text-emerald-600 font-bold">Gemini 3.6 Flash 연동</div>
            </div>
          </div>

          {/* System Status & Server Health */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Server className="w-5 h-5 text-emerald-600" />
              서버 및 인프라 작동 현황
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <div className="text-slate-400 text-[11px]">API 서버 상태</div>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">정상 가동 중 (Healthy)</div>
                </div>
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <div className="text-slate-400 text-[11px]">서버 연동 포트</div>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">Port 3000 (Express ESM)</div>
                </div>
                <Activity className="w-5 h-5 text-emerald-600" />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <div className="text-slate-400 text-[11px]">등록 표준 음식 DB</div>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{stats.foodPresetsCount} 개 항목</div>
                </div>
                <Flame className="w-5 h-5 text-amber-500" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS SUB-TAB */}
      {activeSubTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                가입 회원 및 감량 목표 관리
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                등록된 회원들의 체중 및 다이어트 목표 달성 상태를 조회하고 제어합니다.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="회원 이름 검색..."
                value={searchUserQuery}
                onChange={(e) => setSearchUserQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                  <th className="py-3 px-4">회원명</th>
                  <th className="py-3 px-4">시작 → 현재 → 목표 체중</th>
                  <th className="py-3 px-4">총 감량</th>
                  <th className="py-3 px-4">식단 기록 수</th>
                  <th className="py-3 px-4">가입일 / 최근 활동</th>
                  <th className="py-3 px-4 text-right">상태 제어</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredUsers.map((usr) => (
                  <tr key={usr.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {usr.name}
                      {usr.id === 'usr_2' && (
                        <span className="ml-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">
                          현재 접속
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      <span className="text-slate-400">{usr.startWeightKg}kg</span>
                      <span className="mx-1 text-slate-300">→</span>
                      <span className="text-slate-900 font-bold">{usr.currentWeightKg}kg</span>
                      <span className="mx-1 text-slate-300">→</span>
                      <span className="text-emerald-600 font-bold">{usr.targetWeightKg}kg</span>
                    </td>
                    <td className="py-3 px-4 font-extrabold text-emerald-600">
                      -{usr.totalLossKg} kg
                    </td>
                    <td className="py-3 px-4">{usr.loggedMealsCount} 회</td>
                    <td className="py-3 px-4 text-slate-500">
                      <div>{usr.joinedDate}</div>
                      <div className="text-[10px] text-slate-400">최근: {usr.lastActive}</div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <select
                        value={usr.status}
                        onChange={(e) =>
                          handleUpdateUserStatus(usr.id, e.target.value as any)
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold bg-white cursor-pointer"
                      >
                        <option value="active">진행 중 (Active)</option>
                        <option value="paused">일시 중단 (Paused)</option>
                        <option value="goal_reached">목표 달성 (Goal Reached)</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRESETS SUB-TAB */}
      {activeSubTab === 'presets' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Preset Form */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-600" />
                새 표준 음식 등록
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                모든 회원들이 빠른 기록에 사용할 수 있는 표준 영양 DB를 추가합니다.
              </p>
            </div>

            <form onSubmit={handleAddPreset} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">음식명</label>
                <input
                  type="text"
                  placeholder="예: 구운 아몬드 10알"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">분류</label>
                  <select
                    value={newPresetCategory}
                    onChange={(e) => setNewPresetCategory(e.target.value as MealCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  >
                    <option value="breakfast">아침</option>
                    <option value="lunch">점심</option>
                    <option value="dinner">저녁</option>
                    <option value="snack">간식/기타</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">열량 (kcal)</label>
                  <input
                    type="number"
                    value={newPresetCalories}
                    onChange={(e) => setNewPresetCalories(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">탄수화물(g)</label>
                  <input
                    type="number"
                    value={newPresetCarbs}
                    onChange={(e) => setNewPresetCarbs(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">단백질(g)</label>
                  <input
                    type="number"
                    value={newPresetProtein}
                    onChange={(e) => setNewPresetProtein(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">지방(g)</label>
                  <input
                    type="number"
                    value={newPresetFat}
                    onChange={(e) => setNewPresetFat(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">기준 분량</label>
                  <input
                    type="text"
                    value={newPresetAmount}
                    onChange={(e) => setNewPresetAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">태그</label>
                  <input
                    type="text"
                    value={newPresetTag}
                    onChange={(e) => setNewPresetTag(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>음식 DB에 추가하기</span>
              </button>
            </form>
          </div>

          {/* Preset List */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-emerald-600" />
              시스템 표준 음식 DB 목록 ({presets.length})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {presets.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl border border-slate-200/80 hover:border-emerald-300 transition-all bg-slate-50/50 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{p.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                        {p.calories} kcal
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      탄 {p.carbsGrams}g · 단 {p.proteinGrams}g · 지 {p.fatGrams}g ({p.amount})
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeletePreset(p.id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="프리셋 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
