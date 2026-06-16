import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialization of Gemini
let aiClient: GoogleGenAI | null = null;

function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is missing. Live AI suggestions will fall back to local rule-based diagnostics.");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Smart Biometric Analysis
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const { biometrics, workouts, sleep } = req.body;
      
      const ai = getGemini();
      if (!ai) {
        // Fallback local rule-based smart insights if Gemini API key is missing
        return res.json(getLocalFallbackInsights(biometrics, workouts, sleep));
      }

      const prompt = `
        You are Kinetic Coach, a premium biometric performance advisor and master of physiological analysis.
        Analyze the following user health data of today and produce a highly technical, data-driven, motivating, and personalized bio-electric assessment.
        
        USER SPECIFICS:
        - Age: ${biometrics.ageYears} years
        - Height: ${biometrics.bodyHeightCm} cm
        - Weight: ${biometrics.bodyWeightKg} kg
        
        BIOMETRIC STATS OF TODAY:
        - Steps taken: ${biometrics.stepsCount} / Target: ${biometrics.stepsGoal}
        - Calories burned: ${biometrics.caloriesBurned} / Target: ${biometrics.caloriesGoal}
        - Active minutes: ${biometrics.activeMinutes} / Target: ${biometrics.activeMinutesGoal}
        - Current Heart Rate: ${biometrics.currentHeartRate} bpm
        - Resting Heart Rate: ${biometrics.restingHeartRate} bpm (Normal ranges are 60-100)
        - Max Heart Rate hit: ${biometrics.maxHeartRate} bpm
        - Blood Pressure: ${biometrics.systolicBP}/${biometrics.diastolicBP} mmHg (Normal is 120/80)
        - Sleep registered: ${biometrics.sleepHours} hrs / Target: ${biometrics.sleepGoal} hrs
        - Sleep Quality score: ${biometrics.sleepQuality}/100
        - Hydration: ${biometrics.hydrationMl} ml / Target: ${biometrics.hydrationGoal} ml
        
        RECENT WORKOUTS COMPLETED TODAY:
        ${JSON.stringify(workouts || [])}

        SLEEP BREAKDOWN DETAIL:
        - Deep Sleep: ${sleep?.deepSleepMins || 90} mins
        - REM Sleep: ${sleep?.remSleepMins || 100} mins
        - Light Sleep: ${sleep?.lightSleepMins || 240} mins
        - Awake during night: ${sleep?.awakeMins || 20} mins

        Please respond with a structured biometric breakdown. Make the style feel like a high-end medical or aerospace biometric HUD - technical, precise, encouraging, and focused on physiologic parameters (e.g. oxygenation, glycogen depletion, vagal tone, sleep architecture efficiency, heart rate recovery). Always respond in Korean, as the user requested in Korean ("이와 같은 화면이 있는 앱을 만들어 줘").
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are Kinetic Coach, a professional bio-analyst. Output strictly structured JSON conforming to the requested schema. Ensure tone is clinical and hyper-performance oriented. Give Korean translations.",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "Clinical summary of today's biological performance and energetic output.",
              },
              cardioAnalysis: {
                type: Type.STRING,
                description: "Evaluation of resting heart rate, blood pressure, and cardiovascular reserves.",
              },
              sleepAnalysis: {
                type: Type.STRING,
                description: "Analysis of sleep architecture, highlighting deep vs REM sleep efficiency and recovery index.",
              },
              athleticQuote: {
                type: Type.STRING,
                description: "A short, razor-sharp technical biometric recommendation (1 sentence).",
              },
              achievements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Achievements triggered today (e.g. 'Vascular Peak achieved', 'Glycogen Master').",
              },
              insights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: { type: Type.STRING }, // activity, cardiac, sleep, hydration
                    message: { type: Type.STRING },
                    recommendation: { type: Type.STRING },
                    severity: { type: Type.STRING }, // good, info, warning
                  },
                  required: ["title", "category", "message", "recommendation", "severity"],
                },
                description: "List of actionable bio-insights.",
              },
            },
            required: ["summary", "cardioAnalysis", "sleepAnalysis", "athleticQuote", "achievements", "insights"],
          },
        },
      });

      const responseText = response.text || "{}";
      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      // fallback to local rule-based engine on any error
      try {
        const biometrics = req.body.biometrics;
        const workouts = req.body.workouts;
        const sleep = req.body.sleep;
        res.json(getLocalFallbackInsights(biometrics, workouts, sleep));
      } catch (innerError) {
        res.status(500).json({ error: "Failed to generate biometric analytics." });
      }
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kinetic Pulse Full-Stack Server running on port ${PORT}`);
  });
}

// Full offline biological analysis fallback
function getLocalFallbackInsights(biometrics: any, workouts: any[], sleep: any) {
  const stepsPct = biometrics ? Math.round((biometrics.stepsCount / biometrics.stepsGoal) * 100) : 0;
  const sleepHrs = biometrics ? biometrics.sleepHours : 8;
  const hrResting = biometrics ? biometrics.restingHeartRate : 64;
  const hydPct = biometrics ? Math.round((biometrics.hydrationMl / biometrics.hydrationGoal) * 100) : 0;

  const insights: any[] = [];
  const achievements: string[] = [];

  // Rules
  if (stepsPct >= 100) {
    achievements.push("자율신경 지구력 피크");
    insights.push({
      title: "활동량 목표 달성 완료",
      category: "activity",
      message: "일일 걸음 수 목표인 ${biometrics.stepsGoal}보를 초과 달성하여 하체 모세혈관 발달과 유산소 대사를 최고조로 높였습니다.",
      recommendation: "내일도 유기적인 지방 분해 대사를 유지하기 위해 지속적으로 가벼운 활동을 추천합니다.",
      severity: "good"
    });
  } else {
    insights.push({
      title: "활동 대사 촉진 필요",
      category: "activity",
      message: "현재 일일 활동 목표치의 ${stepsPct}%에 머물러 있습니다. 신진대사 정체를 막기 위한 가벼운 고유수용성 자극이 필요합니다.",
      recommendation: "저녁 식사 후 15분간 가벼운 산책으로 글리코겐 급증을 방지하세요.",
      severity: "warning"
    });
  }

  if (sleepHrs < 7) {
    insights.push({
      title: "수면 아키텍처 결집도 부진",
      category: "sleep",
      message: "총 수면 시간이 ${sleepHrs}시간으로 권장 주기에 미치지 못합니다. 뇌척수액 유체 세척(글림프 체계) 효율이 약화될 수 있습니다.",
      recommendation: "수면 2시간 전부터 일주기 리듬 유지를 위해 청색광(스마트폰 정밀 제어) 노출을 전면 차단하십시오.",
      severity: "warning"
    });
  } else {
    achievements.push("심층 서파 휴식 완료");
    insights.push({
      title: "안정적인 동화 작용 수면",
      category: "sleep",
      message: "안정 상태의 수면 주기를 통해 신체 세포 재생과 중추신경 피로 해소가 조화롭게 이루어졌습니다.",
      recommendation: "주말에도 수면 각성 주기 오차를 30분 이내로 유지해 일주기 리듬을 완벽하게 강화하세요.",
      severity: "good"
    });
  }

  if (hrResting < 65) {
    achievements.push("우수한 기저 심박수 지표");
    insights.push({
      title: "최적화된 미주신경 톤",
      category: "cardiac",
      message: "안정시 심박수가 ${hrResting} bpm으로, 뛰어난 심비대 효과 또는 휴식을 증명하며 미주신경 부교감 활성화가 활발합니다.",
      recommendation: "안정 상태를 유지하고 체계적인 유산소 세션(Zone 2)을 정기적으로 수반하십시오.",
      severity: "good"
    });
  } else {
    insights.push({
      title: "심폐 긴장도 고도화 발생",
      category: "cardiac",
      message: "안정시 심박수가 ${hrResting} bpm으로 다소 높게 관찰됩니다. 교감신경계 부하 또는 신체적 피로 축적 가능성이 존재합니다.",
      recommendation: "급격한 교감신경 고혈압 운동 대신 5분간 호흡 훈련(일정 간격 들숨/날숨)을 수행하세요.",
      severity: "info"
    });
  }

  if (hydPct < 80) {
    insights.push({
      title: "세포 수준 수분 보충 지시",
      category: "hydration",
      message: "수분 보충 수치가 목표대비 ${hydPct}%에 불과해 혈장 활성 용량 유지가 방해를 받고 산소 운반 계통에 긴장을 줄 수 있습니다.",
      recommendation: "즉시 250ml의 순수한 산소화 전해질 물을 한 모금씩 천천히 섭취하여 수분 항상성을 복원하세요.",
      severity: "warning"
    });
  }

  return {
    summary: `오늘 세포 대사 및 바이오리듬 종합 지표는 안전 범위 내에 안착했으나 일부 개선이 필요한 지표가 포착되었습니다. 운동 대사량 증가(${biometrics?.caloriesBurned || 240} kcal)와 심박수 회복력 보간법은 정상입니다.`,
    cardioAnalysis: `안정 심박수 ${hrResting} bpm 및 혈압 ${biometrics?.systolicBP || 120}/${biometrics?.diastolicBP || 80} mmHg 관측 결과, 수축기 압력 변화 지표는 안정적이며 수면 중 심장 휴식 비율이 양호합니다.`,
    sleepAnalysis: `총 수면 ${sleepHrs}시간 동안 수면 품질지수 ${biometrics?.sleepQuality || 80}/100을 기록하여 심층 델타파 수축과 단기 기억의 대뇌피질 장기강화(LTP) 전이가 안정적으로 진행되었습니다.`,
    athleticQuote: "기저 미주신경 자극을 위해 인슐린 통제를 강화하고 세밀한 유산소 지표를 준수하십시오.",
    achievements: achievements.length > 0 ? achievements : ["바이오 기초 동화"],
    insights
  };
}

startServer();
