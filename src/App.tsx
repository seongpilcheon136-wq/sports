import React, { useState, useEffect } from 'react';
import { BiometricStats, WorkoutRecord, SleepSegment } from './types';
import HomeSubScreen from './components/Home';
import ActivitySubScreen from './components/Activity';
import SleepSubScreen from './components/Sleep';
import ProfileSubScreen from './components/Profile';
import { Home as HomeIcon, Dumbbell, Moon, User, Settings, Bell, X, Check, Activity, ShieldAlert, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Current active navigation tab (Default to Profile to match screenshot active state)
  const [activeTab, setActiveTab] = useState<'Home' | 'Activity' | 'Sleep' | 'Profile'>('Profile');

  // Interactive UI overlay states
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  
  // Custom interactive settings variables
  const [useImperialUnits, setUseImperialUnits] = useState(false);
  const [enableHapticSimulator, setEnableHapticSimulator] = useState(true);
  const [autoCoachSyncer, setAutoCoachSyncer] = useState(true);
  const [telemetryLogsOn, setTelemetryLogsOn] = useState(false);

  // Simulated notifications list
  const [notifications, setNotifications] = useState([
    {
      id: 'alert-1',
      title: '⚠️ 교감신경 임계 근접 경고',
      message: '일시적인 기립 심박 가속이 감지되어 심장 부하 계수가 Zone 3에 도달했습니다.',
      time: '방금 전',
      read: false,
    },
    {
      id: 'alert-2',
      title: '💧 수분 항상성 고갈 임박',
      message: '세포 삼투압 유효 범위 유지를 위해 250ml 이상의 이온 전해질 수분 흡수 지침 발령.',
      time: '1시간 전',
      read: false,
    },
    {
      id: 'alert-3',
      title: '🛌 동화 아키텍처 정밀 복원 완료',
      message: '지난 밤 7.6시간의 글림프 세척 주기가 원활하게 성취되어 림프 대사이상이 최소화되었습니다.',
      time: '오늘 아침',
      read: true,
    },
  ]);

  // Initializing high-precision bio-electric physiological baseline stats
  const [biometrics, setBiometrics] = useState<BiometricStats>(() => {
    const cached = localStorage.getItem('kinetic_biometrics');
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
    return {
      stepsCount: 8420,
      stepsGoal: 10000,
      caloriesBurned: 1480,
      caloriesGoal: 2200,
      activeMinutes: 45,
      activeMinutesGoal: 60,
      currentHeartRate: 72,
      restingHeartRate: 64,
      maxHeartRate: 168,
      sleepHours: 7.6,
      sleepGoal: 8.0,
      sleepQuality: 82,
      hydrationMl: 1250,
      hydrationGoal: 2500,
      systolicBP: 118,
      diastolicBP: 76,
      bodyWeightKg: 74.5,
      bodyHeightCm: 178,
      ageYears: 28,
    };
  });

  // Initializing list of workouts completed today
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>(() => {
    const cached = localStorage.getItem('kinetic_workouts');
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
    return [
      {
        id: 'init-1',
        type: 'Strength',
        durationMins: 35,
        calories: 240,
        avgHr: 118,
        timestamp: '오전 08:30'
      }
    ];
  });

  // Initializing sleep architecture pattern segment details of previous night
  const [sleepSegment, setSleepSegment] = useState<SleepSegment>(() => {
    const cached = localStorage.getItem('kinetic_sleep_segment');
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
    return {
      deepSleepMins: 115,
      remSleepMins: 140,
      lightSleepMins: 185,
      awakeMins: 16,
      timestamp: '2026-06-15'
    };
  });

  // Persist biometrics on updates
  useEffect(() => {
    localStorage.setItem('kinetic_biometrics', JSON.stringify(biometrics));
  }, [biometrics]);

  // Persist workouts on updates
  useEffect(() => {
    localStorage.setItem('kinetic_workouts', JSON.stringify(workouts));
  }, [workouts]);

  // Persist sleep patterns on updates
  useEffect(() => {
    localStorage.setItem('kinetic_sleep_segment', JSON.stringify(sleepSegment));
  }, [sleepSegment]);

  // Handlers
  const handleUpdateBiometrics = (stats: Partial<BiometricStats>) => {
    setBiometrics(prev => ({
      ...prev,
      ...stats
    }));
  };

  const handleAddWorkout = (workout: WorkoutRecord) => {
    setWorkouts(prev => [...prev, workout]);
  };

  const handleRemoveWorkout = (id: string) => {
    setWorkouts(prev => prev.filter(w => w.id !== id));
  };

  const handleUpdateSleepSegment = (segment: Partial<SleepSegment>) => {
    setSleepSegment(prev => ({
      ...prev,
      ...segment
    }));
  };

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const handleMarkNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#020205] text-[#f1f5f9] font-sans pb-28 relative overflow-hidden">
      {/* Immersive Theme Decorative Backgrounds */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1e1b4b_0%,transparent_50%)] opacity-40 pointer-events-none" />
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-50px] right-[-50px] w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 relative z-10">
        
        {/* Persistent Premium Top Header bar - Rebuilt according to Immersive UI */}
        <header id="core-telemetry-header" className="flex items-center justify-between border-b border-white/10 pb-4 mb-6 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)]">
              <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45"></div>
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-white tracking-tight flex items-center gap-2">
                KINETIC OS
              </h1>
              <p className="text-[9px] text-indigo-400 font-mono uppercase tracking-[0.2em] leading-tight mt-0.5">
                {activeTab === 'Home' && 'Dashboard Protocol v4.2'}
                {activeTab === 'Activity' && 'Activity Protocol v4.2'}
                {activeTab === 'Sleep' && 'Sleep Analysis Protocol v4.2'}
                {activeTab === 'Profile' && 'Profile Settings Protocol v4.2'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* System Telemetry Status Blocks */}
            <div className="hidden sm:flex items-center space-x-6 text-xs text-right">
              <div className="flex flex-col items-end">
                <span className="text-slate-400 text-[10px]">ENVIRONMENT</span>
                <span className="font-medium text-slate-200">24.5°C — Stable</span>
              </div>
              <div className="h-8 w-[1px] bg-slate-800"></div>
              <div className="flex flex-col items-end">
                <span className="text-slate-400 text-[10px]">SECURITY</span>
                <span className="text-emerald-400 font-medium">Encrypted</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Gear Toggle Setting Button */}
              <button
                id="gear-settings-trigger-btn"
                onClick={() => setSettingsOpen(true)}
                className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-white/5 rounded-xl transition-all cursor-pointer relative"
                title="세팅 및 교정 제어"
              >
                <Settings className="w-5 h-5" />
              </button>

              {/* Notification triggers alerts panel */}
              <button
                id="bell-notifications-trigger-btn"
                onClick={() => setNotificationsOpen(true)}
                className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-white/5 rounded-xl transition-all cursor-pointer relative"
                title="알림 및 원격지 수신국"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-400 rounded-full border-[1.5px] border-[#020205] animate-pulse" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Core Multi-Screen Tab zones switching in SPA */}
        <main id="tab-routing-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {activeTab === 'Home' && (
                <HomeSubScreen
                  biometrics={biometrics}
                  workouts={workouts}
                  sleepSegment={sleepSegment}
                  onUpdateBiometrics={handleUpdateBiometrics}
                />
              )}
              {activeTab === 'Activity' && (
                <ActivitySubScreen
                  biometrics={biometrics}
                  workouts={workouts}
                  onAddWorkout={handleAddWorkout}
                  onRemoveWorkout={handleRemoveWorkout}
                  onUpdateBiometrics={handleUpdateBiometrics}
                />
              )}
              {activeTab === 'Sleep' && (
                <SleepSubScreen
                  biometrics={biometrics}
                  sleepSegment={sleepSegment}
                  onUpdateBiometrics={handleUpdateBiometrics}
                  onUpdateSleepSegment={handleUpdateSleepSegment}
                />
              )}
              {activeTab === 'Profile' && (
                <ProfileSubScreen
                  biometrics={biometrics}
                  onUpdateBiometrics={handleUpdateBiometrics}
                  userEmail="seongpil1000@gmail.com"
                  onOpenSettingsMenu={() => setSettingsOpen(true)}
                  onOpenNotificationsMenu={() => setNotificationsOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Settings Dialog Drawer (Settings toggle configs page) */}
        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="glass-panel w-full max-w-md p-6 rounded-2xl relative"
              >
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-brand-primary" />
                    <span className="font-display font-bold text-base text-white">동화 시스템 제어</span>
                  </div>
                  <button
                    id="close-settings-btn"
                    onClick={() => setSettingsOpen(false)}
                    className="p-1 hover:bg-white/5 text-gray-400 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4 py-2 font-sans text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">야드파 수치 시스템 전환 (Imperial)</h4>
                      <p className="text-gray-400 mt-0.5">kg/cm 지표 규격을 lb/in 지표로 교환합니다.</p>
                    </div>
                    <button
                      id="toggle-imperial-switch"
                      onClick={() => setUseImperialUnits(!useImperialUnits)}
                      className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                        useImperialUnits ? 'bg-brand-primary' : 'bg-white/10'
                      }`}
                    >
                      <div className={`bg-brand-bg w-4 h-4 rounded-full shadow-md transform transition-transform ${useImperialUnits ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">원격 햅틱 진동 시뮬레이터</h4>
                      <p className="text-gray-400 mt-0.5">기상 알람 발생 시 브라우저 내 햅틱 통제 장치를 켭니다.</p>
                    </div>
                    <button
                      id="toggle-haptic-switch"
                      onClick={() => setEnableHapticSimulator(!enableHapticSimulator)}
                      className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                        enableHapticSimulator ? 'bg-brand-primary' : 'bg-white/10'
                      }`}
                    >
                      <div className={`bg-brand-bg w-4 h-4 rounded-full shadow-md transform transition-transform ${enableHapticSimulator ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">AI 마스터 코치 상시 동기화</h4>
                      <p className="text-gray-400 mt-0.5">대사율 변경 시 백그라운드 지표를 상시 분석합니다.</p>
                    </div>
                    <button
                      id="toggle-auto-coach-switch"
                      onClick={() => setAutoCoachSyncer(!autoCoachSyncer)}
                      className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                        autoCoachSyncer ? 'bg-brand-primary' : 'bg-white/10'
                      }`}
                    >
                      <div className={`bg-brand-bg w-4 h-4 rounded-full shadow-md transform transition-transform ${autoCoachSyncer ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">개발자 생체 정보 텔레메트리 (CSV 로그)</h4>
                      <p className="text-gray-400 mt-0.5">안정 시 혈역학 원시 데이터를 HUD 마진에 표현합니다.</p>
                    </div>
                    <button
                      id="toggle-telemetry-switch"
                      onClick={() => setTelemetryLogsOn(!telemetryLogsOn)}
                      className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                        telemetryLogsOn ? 'bg-brand-primary' : 'bg-white/10'
                      }`}
                    >
                      <div className={`bg-brand-bg w-4 h-4 rounded-full shadow-md transform transition-transform ${telemetryLogsOn ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex gap-2 h-10">
                  <button
                    id="save-settings-modal-btn"
                    onClick={() => setSettingsOpen(false)}
                    className="w-full py-2 bg-brand-primary text-brand-bg font-display font-medium text-xs rounded-lg hover:opacity-90 transition-opacity cursor-pointer font-bold flex items-center justify-center"
                  >
                    확인 및 환경 변수 고정
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Notifications Drawer Center Layout */}
        <AnimatePresence>
          {notificationsOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-end"
            >
              <motion.div
                initial={{ x: 280 }}
                animate={{ x: 0 }}
                exit={{ x: 280 }}
                transition={{ type: 'spring', damping: 25 }}
                className="w-full max-w-sm h-full bg-[#0b1326] border-l border-white/5 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-brand-primary" />
                      <span className="font-display font-bold text-base text-white">원격 알림 수신지</span>
                    </div>
                    <button
                      id="close-notifications-btn"
                      onClick={() => setNotificationsOpen(false)}
                      className="p-1 hover:bg-white/5 text-gray-400 rounded-lg cursor-pointer animate-pulse"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {notifications.length === 0 ? (
                      <div className="py-12 text-center text-xs text-[#869397] font-mono">
                        활성화된 생체 원격 알림 경고가 존재하지 않습니다.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          className={`p-3 border rounded-xl relative ${
                            n.read ? 'bg-brand-bg/20 border-white/5 opacity-60' : 'bg-brand-primary/5 border-brand-primary/10'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="font-display font-bold text-xs text-white leading-snug">
                              {n.title}
                            </h5>
                            <button
                              id={`dismiss-notif-${n.id}-btn`}
                              onClick={() => handleDismissNotification(n.id)}
                              className="text-gray-500 hover:text-white cursor-pointer select-none"
                              title="삭제"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="text-[11px] text-[#bcc9cd] mt-1 leading-normal select-text">
                            {n.message}
                          </p>
                          <span className="text-[9px] font-mono text-[#869397] mt-1.5 block">
                            {n.time}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex gap-2 justify-end h-12">
                  {unreadNotificationsCount > 0 && (
                    <button
                      id="mark-all-read-btn"
                      onClick={handleMarkNotificationsRead}
                      className="px-4 py-2 bg-brand-primary/10 border border-brand-primary/20 text-brand-primary hover:bg-brand-primary/15 transition-all text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      모두 읽음
                    </button>
                  )}
                  <button
                    id="clear-notif-btn"
                    onClick={() => { setNotifications([]); }}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white transition-all text-xs rounded-lg cursor-pointer"
                  >
                    비우기
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Developer Raw Telemetry Logs Margin Box */}
        {telemetryLogsOn && (
          <div className="mt-6 p-4 glass-panel rounded-2xl font-mono text-[10px] text-[#869397] space-y-1 py-3 select-all">
            <div className="flex items-center gap-1.5 font-bold text-brand-primary">
              <Cpu className="w-3.5 h-3.5" /> RAW HEMODYNAMIC FLUX TELEMETRY STREAM TYPE-B
            </div>
            <div>BP_VAL: {biometrics.systolicBP}/{biometrics.diastolicBP} mmHg | HR_VAL: {biometrics.currentHeartRate} bpm | RHR: {biometrics.restingHeartRate} bpm</div>
            <div>MET_STEPS: {biometrics.stepsCount}/{biometrics.stepsGoal} | MET_KCAL: {biometrics.caloriesBurned}/{biometrics.caloriesGoal} kcal</div>
            <div>ST_SLEEP: {biometrics.sleepHours}h | GLY_INDEX: {Math.round(sleepSegment.deepSleepMins * 0.85 - sleepSegment.awakeMins * 0.5)}% | LTP_TRANS: {Math.round(sleepSegment.remSleepMins * 0.7 + sleepSegment.deepSleepMins * 0.1)}%</div>
          </div>
        )}

      </div>

      {/* Persistence Glassmorphic Bottom Navigation Tabs bar (Strictly modeled on User image) */}
      <nav id="persistent-bottom-nav" className="fixed bottom-0 inset-x-0 h-20 glass-tabs flex items-center justify-around px-6 z-40 select-none pb-safe">
        <div className="w-full max-w-md mx-auto flex items-center justify-around h-full">
          
          {/* Tab 1: Home */}
          <button
            id="tab-trigger-home-btn"
            onClick={() => setActiveTab('Home')}
            className={`flex flex-col items-center justify-center gap-1 px-4 py-2 h-14 rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'Home' ? 'text-indigo-400' : 'text-[#869397]'
            }`}
          >
            {activeTab === 'Home' ? (
              <div className="px-5 py-1.5 bg-indigo-600/20 rounded-full flex items-center justify-center transition-all animate-none">
                <HomeIcon className="w-5 h-5 text-indigo-400 fill-indigo-400" />
              </div>
            ) : (
              <HomeIcon className="w-5 h-5" />
            )}
            <span className="text-[10px] font-sans font-semibold tracking-wide">Home</span>
          </button>

          {/* Tab 2: Activity */}
          <button
            id="tab-trigger-activity-btn"
            onClick={() => setActiveTab('Activity')}
            className={`flex flex-col items-center justify-center gap-1 px-4 py-2 h-14 rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'Activity' ? 'text-indigo-400' : 'text-[#869397]'
            }`}
          >
            {activeTab === 'Activity' ? (
              <div className="px-5 py-1.5 bg-indigo-600/20 rounded-full flex items-center justify-center transition-all">
                <Dumbbell className="w-5 h-5 text-indigo-400 fill-indigo-400" />
              </div>
            ) : (
              <Dumbbell className="w-5 h-5" />
            )}
            <span className="text-[10px] font-sans font-semibold tracking-wide">Activity</span>
          </button>

          {/* Tab 3: Sleep */}
          <button
            id="tab-trigger-sleep-btn"
            onClick={() => setActiveTab('Sleep')}
            className={`flex flex-col items-center justify-center gap-1 px-4 py-2 h-14 rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'Sleep' ? 'text-indigo-400' : 'text-[#869397]'
            }`}
          >
            {activeTab === 'Sleep' ? (
              <div className="px-5 py-1.5 bg-indigo-600/20 rounded-full flex items-center justify-center transition-all">
                <Moon className="w-5 h-5 text-indigo-400 fill-indigo-400" />
              </div>
            ) : (
              <Moon className="w-5 h-5" />
            )}
            <span className="text-[10px] font-sans font-semibold tracking-wide">Sleep</span>
          </button>

          {/* Tab 4: Profile - Active badge matches screenshot pixel-perfect! */}
          <button
            id="tab-trigger-profile-btn"
            onClick={() => setActiveTab('Profile')}
            className={`flex flex-col items-center justify-center gap-1 px-4 py-2 h-14 rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'Profile' ? 'text-white' : 'text-[#869397]'
            }`}
          >
            {activeTab === 'Profile' ? (
              <div className="px-5 py-1.5 bg-indigo-600 rounded-2xl flex items-center justify-center transition-all shadow-md">
                <User className="w-5 h-5 text-white fill-white" />
              </div>
            ) : (
              <User className="w-5 h-5" />
            )}
            <span className="text-[10px] font-sans font-bold tracking-wide">Profile</span>
          </button>

        </div>
      </nav>

    </div>
  );
}
