import React, { useState } from 'react';
import { BiometricStats, WorkoutRecord, SleepSegment } from '../types';
import { Sparkles, Brain, Cpu, Heart, CheckCircle2, AlertTriangle, Info, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InsightsPanelProps {
  biometrics: BiometricStats;
  workouts: WorkoutRecord[];
  sleepSegment: SleepSegment;
}

interface AIInsight {
  title: string;
  category: string;
  message: string;
  recommendation: string;
  severity: 'good' | 'info' | 'warning';
}

interface AIResponse {
  summary: string;
  cardioAnalysis: string;
  sleepAnalysis: string;
  athleticQuote: string;
  achievements: string[];
  insights: AIInsight[];
}

export default function InsightsPanel({ biometrics, workouts, sleepSegment }: InsightsPanelProps) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          biometrics,
          workouts,
          sleep: sleepSegment,
        }),
      });
      if (!response.ok) {
        throw new Error('생물의학 엔진 피드백 수신 실패.');
      }
      const data = await response.json();
      setAnalysis(data);
    } catch (err: any) {
      setError(err?.message || '바이오 자문 AI 서킷 통신 두절.');
    } finally {
      setLoading(false);
    }
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    activity: <Cpu className="w-4 h-4 text-brand-primary" />,
    cardiac: <Heart className="w-4 h-4 text-red-400" />,
    sleep: <Brain className="w-4 h-4 text-brand-tertiary" />,
    hydration: <Sparkles className="w-4 h-4 text-blue-400" />,
  };

  const severityColors = {
    good: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    info: 'border-brand-secondary/30 bg-brand-secondary/10 text-[#dae2fd]',
    warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  };

  return (
    <div id="ai-biometric-panel" className="glass-panel p-5 rounded-2xl mb-6 relative overflow-hidden">
      {/* Decorative neon linear overlay */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-brand-primary/40 to-transparent" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-primary/15 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-brand-primary animate-pulse" />
          </div>
          <div>
            <h3 className="font-display font-medium text-lg text-white">Kinetic Coach AI 분석</h3>
            <p className="text-xs text-[#bcc9cd] font-mono select-none">AI-POWERED RECONSTRUCTIVE WELLNESS</p>
          </div>
        </div>
        <button
          id="trigger-ai-analysis-btn"
          onClick={handleFetchAnalysis}
          disabled={loading}
          className="glow-btn bg-brand-primary text-brand-bg hover:opacity-90 transition-all font-mono text-xs px-4 py-2 flex items-center justify-center gap-2 rounded-lg font-bold disabled:opacity-50 select-none cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {analysis ? '지표 재분석' : '바이오 분석 개시'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="py-12 flex flex-col items-center justify-center text-center font-mono"
          >
            <div className="relative mb-4 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border-t-2 border-brand-primary animate-spin" />
              <Brain className="w-6 h-6 text-brand-primary absolute animate-bounce" />
            </div>
            <p className="text-sm text-brand-primary font-bold tracking-widest pulse-text select-none">
              대사 데이터 분석 및 리모델링 중...
            </p>
            <p className="text-[10px] text-[#869397] mt-1 select-none">
              GLYCOGEN LEVEL • CARDIOVASCULAR RESERVES • SLEEP ARCHITECTURE
            </p>
          </motion.div>
        )}

        {error && !loading && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-4 border border-red-500/20 bg-red-500/5 rounded-xl flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-300 text-sm">연결 불안정 상태</h4>
              <p className="text-xs text-red-200/80 mt-1">{error}</p>
              <button
                id="retry-ai-btn"
                onClick={handleFetchAnalysis}
                className="mt-2 text-xs text-brand-primary underline hover:text-white font-mono cursor-pointer"
              >
                지표 강제 통신 재시도
              </button>
            </div>
          </motion.div>
        )}

        {analysis && !loading && !error && (
          <motion.div
            key="result"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Athletic Motto Bar */}
            <div className="bg-brand-primary/10 border-l-[3px] border-brand-primary p-3 rounded-r-lg font-mono text-xs text-brand-primary tracking-wide">
              &quot;{analysis.athleticQuote}&quot;
            </div>

            {/* Main summaries */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-panel p-4 rounded-xl border border-white/5">
                <h4 className="text-xs text-brand-primary font-mono tracking-wider mb-2 select-none">
                  INTEGRATED BIOLOGICAL ADVICE • 생체 요약
                </h4>
                <p className="text-sm text-[#dae2fd] leading-relaxed select-text">
                  {analysis.summary}
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-brand-bg/50 border border-white/5 rounded-xl">
                  <div className="flex items-center gap-2 mb-1.5 h-4">
                    <Heart className="w-4 h-4 text-rose-400" />
                    <span className="text-xs text-rose-300 font-display font-medium select-none">Cardio & Rhythm 리포트</span>
                  </div>
                  <p className="text-xs text-[#bcc9cd] leading-relaxed select-text">
                    {analysis.cardioAnalysis}
                  </p>
                </div>

                <div className="p-3 bg-brand-bg/50 border border-white/5 rounded-xl">
                  <div className="flex items-center gap-2 mb-1.5 h-4">
                    <Brain className="w-4 h-4 text-brand-tertiary" />
                    <span className="text-xs text-brand-tertiary font-display font-medium select-none">뇌파 및 회복 아키텍처</span>
                  </div>
                  <p className="text-xs text-[#bcc9cd] leading-relaxed select-text">
                    {analysis.sleepAnalysis}
                  </p>
                </div>
              </div>
            </div>

            {/* Achievements checklist */}
            {analysis.achievements && analysis.achievements.length > 0 && (
              <div>
                <h4 className="text-[10px] text-brand-secondary font-mono tracking-widest uppercase mb-2 select-none">
                  BIOMETRIC ACHIEVEMENTS SECURED • 획득 생체 업적
                </h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.achievements.map((ach, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-brand-secondary/15 border border-brand-secondary/20 rounded-full text-xs font-medium text-brand-secondary flex items-center gap-1.5 select-none"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {ach}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Specific Detailed Insights */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <h4 className="text-[10px] text-brand-primary font-mono tracking-widest uppercase select-none">
                CRITICAL RECOVERY CHECKS • 맞춤 데이터 피드백
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analysis.insights.map((insight, idx) => (
                  <div
                    key={idx}
                    className={`border p-3.5 rounded-xl flex items-start gap-3 transition-colors ${
                      severityColors[insight.severity] || severityColors.info
                    }`}
                  >
                    <div className="p-1 px-1.5 bg-white/5 rounded flex-shrink-0 mt-0.5">
                      {categoryIcons[insight.category] || <Info className="w-4 h-4" />}
                    </div>
                    <div className="space-y-1">
                      <h5 className="font-display font-semibold text-xs text-white">
                        {insight.title}
                      </h5>
                      <p className="text-xs leading-relaxed text-[#bcc9cd] select-text">
                        {insight.message}
                      </p>
                      <p className="text-[11px] italic font-medium text-white/90 font-sans border-t border-white/5 pt-1 mt-1">
                        🎯 실천 처방: {insight.recommendation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {!analysis && !loading && !error && (
          <div className="py-6 flex flex-col items-center justify-center text-center bg-brand-bg/20 rounded-xl border border-white/5 p-4">
            <Brain className="w-10 h-10 text-brand-primary/40 mb-2" />
            <p className="text-sm text-[#dae2fd] font-medium leading-relaxed">
              오늘 기록된 실시간 바이오 수치 및 수면/운동 패턴을 종합하여,<br/> 
              AI 마스터 코치의 정밀 일주기 리듬 분석과 맞춤 피드백을 받아보세요.
            </p>
            <button
              id="start-biometric-coaching-btn"
              onClick={handleFetchAnalysis}
              className="mt-4 px-5 py-2 bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/30 text-brand-primary font-mono text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              종합 생체 리하빌리 분석 개시
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
