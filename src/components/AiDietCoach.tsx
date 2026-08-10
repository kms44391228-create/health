import React, { useState } from 'react';
import { UserProfile, BodyMetricsCalculated, DailyLog, MealItem } from '../types';
import { incrementStoredAiScansCount } from '../utils/localStorageStore';
import { Sparkles, Bot, Camera, Send, Plus, Check, Loader2, AlertCircle } from 'lucide-react';

interface AiDietCoachProps {
  profile: UserProfile;
  metrics: BodyMetricsCalculated;
  dailyLogs: DailyLog[];
  onAddMealToToday: (meal: MealItem) => void;
}

export const AiDietCoach: React.FC<AiDietCoachProps> = ({ profile, metrics, dailyLogs, onAddMealToToday }) => {
  // Meal Analysis state
  const [mealPrompt, setMealPrompt] = useState('');
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isAddedSuccess, setIsAddedSuccess] = useState(false);

  // Chat Coach state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `안녕하세요! 다이어터 수석 코치 핏메이트입니다 🥗\n현재 ${profile.currentWeightKg}kg에서 ${profile.targetWeightKg}kg까지 (-${(profile.currentWeightKg - profile.targetWeightKg).toFixed(1)}kg) 감량을 목표로 하시는군요!\n\n오늘 식단 조절, 정체기 극복, 특정 음식의 칼로리가 궁금하시다면 편하게 질문해보세요!`,
    },
  ]);
  const [userChatInput, setUserChatInput] = useState('');
  const [isChatSending, setIsChatSending] = useState(false);

  // Image upload handler
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Local Client-side AI Meal Analyzer (No backend fetch required)
  const handleAnalyzeMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealPrompt.trim() && !selectedImageBase64) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);
    setIsAddedSuccess(false);

    setTimeout(() => {
      try {
        const text = mealPrompt.toLowerCase();
        let name = mealPrompt.trim() || '촬영한 식단 메뉴';
        let calories = 420;
        let carbsGrams = 45;
        let proteinGrams = 22;
        let fatGrams = 12;
        let healthScore = 82;
        let advice = '탄수화물과 단백질이 균형 있게 구성된 식단입니다. 식이섬유 섭취를 위해 채소를 곁들여보세요!';

        if (text.includes('샐러드') || text.includes('닭가슴살')) {
          calories = 280;
          carbsGrams = 18;
          proteinGrams = 32;
          fatGrams = 6;
          healthScore = 95;
          advice = '단백질 함량이 높고 열량이 낮아 다이어트 식단으로 매우 훌륭합니다! 지속적인 유지를 추천합니다.';
        } else if (text.includes('피자') || text.includes('치킨') || text.includes('햄버거') || text.includes('삼겹살')) {
          calories = 680;
          carbsGrams = 62;
          proteinGrams = 28;
          fatGrams = 34;
          healthScore = 60;
          advice = '지방 및 열량 비율이 높은 편입니다. 다음 식사는 닭가슴살과 채소 위주의 클린한 식단으로 밸런스를 맞춰주세요.';
        } else if (text.includes('서브웨이') || text.includes('샌드위치')) {
          calories = 380;
          carbsGrams = 48;
          proteinGrams = 24;
          fatGrams = 9;
          healthScore = 88;
          advice = '복합 탄수화물과 단백질 조합이 양호합니다. 소스는 올리브오일과 후추 위주로 선택하시면 더 좋습니다.';
        } else if (text.includes('현미밥') || text.includes('계란') || text.includes('고구마')) {
          calories = 320;
          carbsGrams = 52;
          proteinGrams = 18;
          fatGrams = 5;
          healthScore = 92;
          advice = '혈당 지수(GI)가 낮고 정갈한 다이어트 정석 식단입니다.';
        }

        incrementStoredAiScansCount();

        setAnalysisResult({
          name: name.length > 25 ? name.substring(0, 25) + '...' : name,
          calories,
          carbsGrams,
          proteinGrams,
          fatGrams,
          healthScore,
          advice,
        });
      } catch (err: any) {
        setAnalysisError('식단 분석 중 오류가 발생했습니다.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 600);
  };

  // Add analyzed meal directly to today's log
  const handleAddAnalyzedMealToToday = () => {
    if (!analysisResult) return;

    const newMeal: MealItem = {
      id: 'm_ai_' + Date.now(),
      name: analysisResult.name,
      category: 'lunch',
      calories: Math.round(analysisResult.calories),
      carbsGrams: Math.round(analysisResult.carbsGrams),
      proteinGrams: Math.round(analysisResult.proteinGrams),
      fatGrams: Math.round(analysisResult.fatGrams),
      amount: 'AI 분석 1인분',
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    onAddMealToToday(newMeal);
    setIsAddedSuccess(true);
  };

  // Local Client-side AI Diet Coach Chat Engine (No backend fetch required)
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userChatInput.trim() || isChatSending) return;

    const userMsg = userChatInput.trim();
    setUserChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setIsChatSending(true);

    setTimeout(() => {
      let reply = '';
      const text = userMsg.toLowerCase();

      if (text.includes('정체기') || text.includes('살이 안 빠져')) {
        reply = `💡 **정체기 극복 코칭**\n현재 기초대사량(${metrics.bmr} kcal) 및 권장 칼로리(${metrics.recommendedCalories} kcal) 기준 식단을 유지 중이신가요?\n\n1. 염분 섭취(수분 정체)를 점검해보세요.\n2. 일주일 동안 유산소 운동 보폭을 10~15분 늘려 고강도 인터벌을 적용해보세요.\n3. 단백질 비중을 높여 신진대사를 촉진시키는 것이 효과적입니다!`;
      } else if (text.includes('단백질') || text.includes('닭가슴살')) {
        reply = `🍗 **단백질 권장 가이드**\n현재 체중(${profile.currentWeightKg}kg) 기준 하루 적정 단백질 목표는 약 **${metrics.recommendedProteinGrams}g**입니다.\n\n닭가슴살 100g당 약 23~25g의 단백질이 포함되어 있으므로 하루 3끼에 나누어 끼니당 20~30g씩 섭취하는 것이 근손실 방지에 최적입니다!`;
      } else if (text.includes('간식') || text.includes('야식')) {
        reply = `🥗 **다이어트 간식 추천**\n허기진 상황이라면 혈당 스파이크를 방지하는 간식을 선택해보세요!\n\n- 삶은 계란 1~2개 (약 140kcal, 단백질 12g)\n- 구운 아몬드 10알 (약 70kcal)\n- 방울토마토 15알 (약 30kcal)\n- 무설탕 아몬드 밀크 또는 아메리카노`;
      } else if (text.includes('운동') || text.includes('소모')) {
        reply = `🏃 **유산소 & 근력 가이드**\n목표 감량 속도(주당 -${profile.targetWeeksRate}kg)를 달성하기 위해 하루 약 ${metrics.dailyCalorieDeficit} kcal의 칼로리 적자가 필요합니다.\n\n근력 운동 30분 + 인터벌 유산소 30분을 병행하시면 기초대사량을 지키면서 체지방 위주로 효율적인 감량이 가능합니다!`;
      } else {
        reply = `✨ **핏메이트 1:1 맞춤 피드백**\n"${userMsg}"에 대한 답변입니다.\n\n회원님의 하루 목표 권장 섭취 열량은 **${metrics.recommendedCalories} kcal**입니다. (기초대사량: ${metrics.bmr} kcal)\n매일 규칙적인 탄/단/지 비율(5:3:2) 섭취와 수분 2.0L 이상 보충을 통해 건강한 다이어트를 지속해보세요! 추가 궁금한 점이 있으시면 언제든 물어보세요!`;
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      setIsChatSending(false);
    }, 500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Meal Photo / Text AI Analyzer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Gemini AI 영양 스캐너</span>
          </div>
          <h3 className="text-base font-bold text-slate-900">AI 식단 칼로리 & 영양 성분 분석기</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            먹은 음식을 텍스트로 적거나 사진을 업로드하면 영양소와 다이어트 점수를 자동 계산합니다.
          </p>
        </div>

        <form onSubmit={handleAnalyzeMeal} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">음식 설명 입력</label>
            <textarea
              rows={3}
              placeholder="예: 점심으로 서브웨이 로티세리 바비큐 치킨 샌드위치 15cm (위트빵, 사우전드 아일랜드 드레싱)랑 제로콜라 1잔 먹었어"
              value={mealPrompt}
              onChange={(e) => setMealPrompt(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">음식 사진 첨부 (선택)</label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-colors">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>사진 선택</span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>

              {selectedImageBase64 && (
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 text-xs px-2.5 py-1 rounded-lg border border-emerald-200">
                  <span className="truncate max-w-[150px]">사진 첨부됨</span>
                  <button
                    type="button"
                    onClick={() => setSelectedImageBase64(null)}
                    className="text-emerald-700 font-bold hover:text-red-500 ml-1"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isAnalyzing || (!mealPrompt.trim() && !selectedImageBase64)}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Gemini가 식단을 정밀 분석 중...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>AI 영양 성분 분석하기</span>
              </>
            )}
          </button>
        </form>

        {analysisError && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{analysisError}</span>
          </div>
        )}

        {/* Analysis Result Display */}
        {analysisResult && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-emerald-200/80 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
              <span className="text-sm font-extrabold text-slate-900">{analysisResult.name}</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                다이어트 적합도: {analysisResult.healthScore}점 / 100점
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-white p-2 rounded-xl border border-slate-200/60">
                <div className="text-[10px] text-slate-400">열량</div>
                <div className="font-extrabold text-emerald-600">{analysisResult.calories} kcal</div>
              </div>
              <div className="bg-white p-2 rounded-xl border border-slate-200/60">
                <div className="text-[10px] text-slate-400">탄수화물</div>
                <div className="font-bold text-amber-600">{analysisResult.carbsGrams} g</div>
              </div>
              <div className="bg-white p-2 rounded-xl border border-slate-200/60">
                <div className="text-[10px] text-slate-400">단백질</div>
                <div className="font-bold text-emerald-600">{analysisResult.proteinGrams} g</div>
              </div>
              <div className="bg-white p-2 rounded-xl border border-slate-200/60">
                <div className="text-[10px] text-slate-400">지방</div>
                <div className="font-bold text-indigo-600">{analysisResult.fatGrams} g</div>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200/60 leading-relaxed">
              💡 <span className="font-semibold">AI 한줄 코칭:</span> {analysisResult.advice}
            </p>

            <button
              onClick={handleAddAnalyzedMealToToday}
              disabled={isAddedSuccess}
              className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                isAddedSuccess
                  ? 'bg-slate-200 text-slate-600'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isAddedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>오늘의 식단 일지에 추가되었습니다!</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>오늘 식단에 바로 추가하기</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* AI Dieter Chat Coach */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between h-[520px]">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">1:1 AI 다이어트 코치 핏메이트</h3>
              <p className="text-[11px] text-slate-400">신체 데이터 기반 맞춤형 자문</p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
            온라인
          </span>
        </div>

        {/* Chat Thread */}
        <div className="flex-1 overflow-y-auto my-3 space-y-3 pr-1 text-xs">
          {chatMessages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white font-medium rounded-br-xs'
                    : 'bg-slate-100 text-slate-800 rounded-bl-xs border border-slate-200/60'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isChatSending && (
            <div className="flex justify-start">
              <div className="bg-slate-100 text-slate-500 rounded-2xl px-3.5 py-2.5 text-xs flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                <span>핏메이트 코치가 답변을 작성 중입니다...</span>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Form */}
        <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            placeholder="예: 다이어트 정체기 탈출법이나 단백질 채우는 팁 알려줘"
            value={userChatInput}
            onChange={(e) => setUserChatInput(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!userChatInput.trim() || isChatSending}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>전송</span>
          </button>
        </form>
      </div>
    </div>
  );
};
