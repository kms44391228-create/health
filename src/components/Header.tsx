import React from 'react';
import { UserProfile, BodyMetricsCalculated } from '../types';
import { Activity, Calendar, Scale, Utensils, TrendingDown, Bot, Sparkles, ShieldCheck, Camera } from 'lucide-react';

interface HeaderProps {
  activeTab: 'trajectory' | 'meals' | 'body' | 'transform' | 'history' | 'ai' | 'admin';
  setActiveTab: (tab: 'trajectory' | 'meals' | 'body' | 'transform' | 'history' | 'ai' | 'admin') => void;
  profile: UserProfile;
  metrics: BodyMetricsCalculated;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, profile, metrics }) => {
  const weightDiff = Number((profile.currentWeightKg - profile.targetWeightKg).toFixed(1));

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between py-3 gap-3">
          {/* Logo & Title */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                <Activity className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                  핏트래커 <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">다이어트 플래너</span>
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">식단 기반 예상 다이어트 기간 추이 & 신체 관리표</p>
              </div>
            </div>

            {/* Compact target badge on mobile */}
            <div className="sm:hidden flex items-center gap-2">
              <button
                onClick={() => setActiveTab('admin')}
                className="px-2.5 py-1 bg-slate-900 text-emerald-400 font-bold text-[11px] rounded-lg flex items-center gap-1 border border-slate-700"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                관리자
              </button>
              <div className="text-right bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                <div className="text-[11px] font-medium text-slate-500">감량 목표</div>
                <div className="text-xs font-bold text-emerald-600">-{weightDiff}kg</div>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar (Desktop/Tablet) */}
          <div className="hidden md:flex items-center gap-3 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200/80 text-xs">
            <div className="flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-500">현재:</span>
              <span className="font-bold text-slate-800">{profile.currentWeightKg}kg</span>
            </div>
            <div className="h-3 w-[1px] bg-slate-300" />
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">목표:</span>
              <span className="font-bold text-emerald-600">{profile.targetWeightKg}kg</span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">(-{weightDiff}kg)</span>
            </div>
            <div className="h-3 w-[1px] bg-slate-300" />
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-slate-500">예상 달성:</span>
              <span className="font-bold text-slate-800">{metrics.projectedTargetDate}</span>
              <span className="text-slate-500">({metrics.projectedWeeks}주)</span>
            </div>
          </div>

          {/* Action Quick Badges (AI + PROMINENT ADMIN DASHBOARD BUTTON) */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              id="quick-ai-btn"
              onClick={() => setActiveTab('ai')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>AI 식단 코치</span>
            </button>

            {/* Prominent Admin Dashboard Entry Button */}
            <button
              id="admin-dashboard-btn"
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer border shadow-xs ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-emerald-400 border-slate-900 shadow-md ring-2 ring-emerald-500/40'
                  : 'bg-slate-900 hover:bg-slate-800 text-white border-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>관리자 페이지</span>
              <span className="bg-emerald-500 text-slate-950 px-1.5 py-0.2 rounded text-[10px] font-black">
                ADMIN
              </span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-2 border-t border-slate-100 pt-1 pb-1.5 overflow-x-auto no-scrollbar">
          <button
            id="tab-trajectory"
            onClick={() => setActiveTab('trajectory')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'trajectory'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <TrendingDown className="w-4 h-4" />
            <span>다이어트 추이 & 기간</span>
          </button>

          <button
            id="tab-meals"
            onClick={() => setActiveTab('meals')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'meals'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>오늘의 식단 기록</span>
          </button>

          <button
            id="tab-body"
            onClick={() => setActiveTab('body')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'body'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>신체 스펙 & 대사량</span>
          </button>

          <button
            id="tab-transform"
            onClick={() => setActiveTab('transform')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'transform'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                : 'text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100/80 border border-emerald-200/80'
            }`}
          >
            <Camera className="w-4 h-4 text-emerald-600" />
            <span>AI 감량 예상 바디</span>
            <span className="bg-yellow-400 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full">
              NEW
            </span>
          </button>

          <button
            id="tab-history"
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'history'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>체중 히스토리</span>
          </button>

          <button
            id="tab-ai"
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI 식단 분석 & 코치</span>
          </button>

          <button
            id="tab-admin"
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-slate-900 text-emerald-400 shadow-xs'
                : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>관리자 대시보드</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

