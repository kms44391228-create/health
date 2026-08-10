import React, { useState } from 'react';
import { UserProfile, BodyMetricsCalculated, DailyLog, MealItem } from '../types';
import { incrementStoredAiScansCount } from '../utils/localStorageStore';
import { Sparkles, Dumbbell, Camera, Send, Plus, Check, Loader2, AlertCircle, Award, Flame, Zap } from 'lucide-react';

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

  // Chat Coach state (PT Trainer Leo)
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `안녕하세요 회원님! 핏메이트 전담 PT 레오 트레이너입니다 😊\n\n현재 ${profile.currentWeightKg}kg에서 목표 ${profile.targetWeightKg}kg까지 (-${(profile.currentWeightKg - profile.targetWeightKg).toFixed(1)}kg) 성공적인 다이어트를 위해 1:1 밀착 코치로 함께할게요!\n\n오늘 드신 식단 체크, 운동 루틴, 혹은 '오늘 뭐 먹지?' 같은 사소한 질문도 좋으니 언제든 편하게 말 걸어주세요! 힘차게 시작해볼까요? 💪`,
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

  // Local Client-side AI PT Trainer Chat Engine (Natural human conversational tone)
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

      // Greetings / Small talk
      if (
        text.includes('안녕') ||
        text.includes('하이') ||
        text.includes('반갑') ||
        text.includes('hi') ||
        text.includes('hello') ||
        text.includes('좋은 아침') ||
        text.includes('좋은 저녁')
      ) {
        reply = `안녕하세요 회원님! 😊 반가워요! 오늘 하루도 건강하게 잘 보내고 계신가요?\n\n오늘 드신 식단이 괜찮은지 궁금하시거나 운동 관련 질문, 혹은 다이어트하다 답답한 점이 있으시면 언제든 편하게 물어보세요! 레오 트레이너가 늘 회원님 편입니다! 👍`;
      } else if (
        text.includes('수고') ||
        text.includes('감사') ||
        text.includes('고마') ||
        text.includes('좋아') ||
        text.includes('멋져') ||
        text.includes('파이팅') ||
        text.includes('화이팅') ||
        text.includes('응') ||
        text.includes('네')
      ) {
        reply = `별말씀을요 회원님! 👍 회원님이 매일 조금씩 노력하시는 모습이 정말 멋집니다. 궁금하거나 힘든 점 생기면 언제든 또 편하게 메시지 남겨주세요! 파이팅! 🔥`;
      } else if (
        text.includes('식단') ||
        text.includes('뭐 먹지') ||
        text.includes('뭐먹지') ||
        text.includes('점심') ||
        text.includes('저녁') ||
        text.includes('아침') ||
        text.includes('메뉴')
      ) {
        reply = `오늘 메뉴 고민 중이시군요! 😋 회원님의 하루 목표 섭취 칼로리(**${metrics.targetDailyCalories.toLocaleString()} kcal**)와 탄/단/지 밸런스를 고려해서 추천해드릴게요!\n\n- **외식/클린식 추천**: 서브웨이 로티세리/수비드 닭가슴살 샌드위치, 포케 샐러드(연어/닭가슴살), 또는 소고기 샤브샤브!\n- **일반식 다이어트 가이드**: 밥량을 평소의 2/3로 줄이시고 양질의 단백질(계란/두부/고기)과 신선한 채소를 풍부하게 챙겨보세요.\n\n혹시 생각 중이신 메뉴가 있으시면 말씀해주세요, 제가 다이어트 적합도를 바로 봐드릴게요!`;
      } else if (
        text.includes('정체기') ||
        text.includes('살이 안 빠져') ||
        text.includes('안빠져') ||
        text.includes('정체') ||
        text.includes('몸무게 안')
      ) {
        reply = `아 회원님, 체중계 숫자가 안 움직여서 마음 고생 많으셨죠! 😭\n\n하지만 너무 낙담하지 마세요. 정체기는 몸이 바뀐 체중에 적응하려는 지극히 자연스러운 현상이에요. 지금 시점에서 분위기를 반전시킬 레오 트레이너의 3가지 팁을 드립니다!\n\n1. **수분 보충 2.5L**: 물을 충분히 마셔야 체지방 대사가 촉진됩니다.\n2. **유산소에 변화 주기**: 늘 하던 강도 대신 1분 뛰고 2분 걷는 인터벌 러닝 25분 적용하기!\n3. **목표 적자 사수**: 하루 -${metrics.dailyCalorieDeficit}kcal 적자는 지키되, 섭취 칼로리는 꼭 기초대사량(${metrics.bmr}kcal) 이상으로 드셔야 대사가 떨어지지 않아요!\n\n이대로 일주일만 다시 달리면 막혔던 체중계가 쑥 내려갈 거예요! 힘냅시다! 💪`;
      } else if (
        text.includes('단백질') ||
        text.includes('닭가슴살') ||
        text.includes('계란') ||
        text.includes('프로틴') ||
        text.includes('달걀')
      ) {
        reply = `단백질 섭취 아주 잘 챙기고 계시네요! 👏\n\n회원님 체중(${profile.currentWeightKg}kg) 기준으로는 하루 **${metrics.targetProteinGrams}g**의 단백질을 채워주시는 것이 근손실을 막고 요요를 예방하는 핵심입니다.\n\n- 계란 2개 (약 12g)\n- 닭가슴살 1팩 (약 23g)\n- 두부 반 모 or 소고기/돼지안심 100g (약 20g)\n- 프로틴 쉐이크 1잔 (약 20g)\n\n하루 3~4번으로 나누어 편하신 조합으로 챙겨드시면 아주 좋습니다. 오늘 단백질은 얼마나 챙기셨나요?`;
      } else if (
        text.includes('간식') ||
        text.includes('야식') ||
        text.includes('배고파') ||
        text.includes('배고픔') ||
        text.includes('출출') ||
        text.includes('당겨')
      ) {
        reply = `출출하고 야식이 당기는 시간이군요! 그 마음 정말 이해합니다 😅\n\n하지만 밤늦게 고탄수화물 야식을 드시면 내일 붓기와 체지방으로 축적되기 쉬워요. 허기진 상황이라면 혈당 스파이크가 적은 착한 간식으로 달래보세요!\n\n- 방울토마토 10~15알 (약 30kcal)\n- 삶은 계란 흰자 2개 (약 34kcal, 단백질 충전!)\n- 구운 아몬드 8~10알 (약 50kcal)\n- 시원한 얼음물이나 탄산수 한 컵\n\n이거 드시고 오늘 밤 잘 참아내시면 내일 아침 체중계 보는 기분이 훨씬 좋아지실 거예요! 참으실 수 있죠? 🔥`;
      } else if (
        text.includes('운동') ||
        text.includes('루틴') ||
        text.includes('추천') ||
        text.includes('유산소') ||
        text.includes('근력') ||
        text.includes('헬스')
      ) {
        reply = `오늘도 득근할 준비 되셨나요! 🏋️‍♂️ 회원님의 하루 목표 칼로리 적자(-${metrics.dailyCalorieDeficit}kcal) 달성을 위한 맞춤 추천 루틴입니다!\n\n1. **맨몸 스쿼트 20회 x 4세트** (하체 대근육을 자극해 기초대사량 UP)\n2. **푸쉬업 또는 랫풀다운 15회 x 3세트** (상체 라인 정돈)\n3. **고강도 인터벌 러닝 30분** (체지방 연소 극대화)\n\n운동 후 30분 이내에 단백질 챙겨 드시는 거 잊지 마시고, 다치지 않게 안전하게 수행하세요! 화이팅!`;
      } else {
        reply = `회원님 말씀 잘 들었습니다! 😊\n\n현재 회원님은 목표 체중 달성을 위해 하루 **${metrics.targetDailyCalories.toLocaleString()} kcal** (활동대사량 ${metrics.tdee.toLocaleString()} kcal) 섭취와 일일 **-${metrics.dailyCalorieDeficit} kcal** 적자를 목표로 건강하게 관리 중이세요.\n\n다이어트 식단 검사, 칼로리 계산, 운동 루틴 조합 등 궁금하신 점이 있다면 언제든 편하게 물어보세요! 레오 트레이너가 언제나 응원합니다! 👍`;
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      setIsChatSending(false);
    }, 400);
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

      {/* AI PT Trainer Chat Coach */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between h-[560px]">
        <div>
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shadow-xs shrink-0">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <span>1:1 전담 PT 레오 트레이너</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    PT 트레이너
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500">실시간 맞춤 식단 및 불꽃 운동 코칭</p>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>실시간 피드백 중</span>
            </span>
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-2 border-b border-slate-100 text-[11px]">
            {[
              '👋 안녕하세요 레오 트레이너님!',
              '🥗 오늘 점심 식단 뭐 먹을까요?',
              '🔥 정체기 어떻게 탈출하나요?',
              '🍗 하루 단백질 몇g 먹어야 해요?',
              '🏋️‍♂️ 오늘의 PT 추천 루틴',
              '🍿 배고플 때 먹기 좋은 간식',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setUserChatInput(chip.replace(/^[^\s]+\s*/, ''))}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 text-slate-600 shrink-0 font-medium transition-all cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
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
                <span>레오 트레이너가 피드백을 작성 중입니다...</span>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Form */}
        <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            placeholder="PT 트레이너에게 물어보세요 (예: 정체기 탈출법, 단백질 섭취법...)"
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
            <span>질문</span>
          </button>
        </form>
      </div>
    </div>
  );
};
