import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Plus, Clock, Target, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface StudySession {
  id: string;
  subject: string;
  duration: number;
  notes: string;
  date: string;
}

export function Planner() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isBreak, setIsBreak] = useState(false);
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [dailyGoal, setDailyGoal] = useState(120); // minutes
  const [todayStudyTime, setTodayStudyTime] = useState(0);
  const intervalRef = useRef<number | null>(null);

  // Form state
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [sessionDuration, setSessionDuration] = useState(60);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadSessions();
    loadTodayStudyTime();
    loadSettings();
  }, []);

  useEffect(() => {
    if (isTimerRunning) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTimerRunning]);

  const loadSessions = () => {
    const stored = localStorage.getItem('studysync_sessions');
    if (stored) {
      setSessions(JSON.parse(stored));
    }
  };

  const loadTodayStudyTime = () => {
    const stored = localStorage.getItem('studysync_today_study_time');
    const today = new Date().toDateString();
    const lastUpdate = localStorage.getItem('studysync_last_study_date');

    if (lastUpdate === today && stored) {
      setTodayStudyTime(parseInt(stored));
    } else {
      setTodayStudyTime(0);
      localStorage.setItem('studysync_last_study_date', today);
      localStorage.setItem('studysync_today_study_time', '0');
    }
  };

  const loadSettings = () => {
    const storedFocus = localStorage.getItem('studysync_focus_duration');
    const storedBreak = localStorage.getItem('studysync_break_duration');
    const storedGoal = localStorage.getItem('studysync_daily_goal');

    if (storedFocus) setFocusDuration(parseInt(storedFocus));
    if (storedBreak) setBreakDuration(parseInt(storedBreak));
    if (storedGoal) setDailyGoal(parseInt(storedGoal));
  };

  const handleTimerComplete = () => {
    setIsTimerRunning(false);

    if (isBreak) {
      toast.success('Break time over! Ready to focus?');
      setIsBreak(false);
      setTimeLeft(focusDuration * 60);
    } else {
      // Add study time
      const newStudyTime = todayStudyTime + focusDuration;
      setTodayStudyTime(newStudyTime);
      localStorage.setItem('studysync_today_study_time', newStudyTime.toString());

      // Update total study time
      const totalTime = parseInt(localStorage.getItem('studysync_total_study_time') || '0');
      localStorage.setItem('studysync_total_study_time', (totalTime + focusDuration).toString());

      toast.success('Focus session complete! Time for a break.');
      setIsBreak(true);
      setTimeLeft(breakDuration * 60);

      // Play notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('StudySync Timer', {
          body: 'Focus session complete! Time for a break.',
          icon: '⏰',
        });
      }
    }
  };

  const toggleTimer = () => {
    if (!isTimerRunning && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setIsBreak(false);
    setTimeLeft(focusDuration * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const saveSession = () => {
    const newSession: StudySession = {
      id: Date.now().toString(),
      subject,
      duration: sessionDuration,
      notes,
      date: new Date().toISOString(),
    };

    const updated = [newSession, ...sessions];
    setSessions(updated);
    localStorage.setItem('studysync_sessions', JSON.stringify(updated));

    toast.success('Study session logged!');
    setShowSessionModal(false);
    setSubject('');
    setSessionDuration(60);
    setNotes('');
  };

  const updateSettings = () => {
    localStorage.setItem('studysync_focus_duration', focusDuration.toString());
    localStorage.setItem('studysync_break_duration', breakDuration.toString());
    localStorage.setItem('studysync_daily_goal', dailyGoal.toString());
    setTimeLeft(focusDuration * 60);
    toast.success('Settings updated!');
  };

  const progressPercentage = Math.min((todayStudyTime / dailyGoal) * 100, 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:ml-64">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Study Planner</h1>
          <p className="text-gray-600">Focus timer and session tracker</p>
        </div>
        <button
          onClick={() => setShowSessionModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Log Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pomodoro Timer */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            {isBreak ? 'Break Time' : 'Focus Timer'}
          </h2>

          <div className="flex flex-col items-center justify-center py-8">
            <div
              className={`relative w-64 h-64 rounded-full border-8 flex items-center justify-center ${
                isBreak ? 'border-green-500 bg-green-50' : 'border-blue-500 bg-blue-50'
              }`}
            >
              <div className="text-center">
                <div className="text-5xl font-bold text-gray-900">{formatTime(timeLeft)}</div>
                <div className="text-sm text-gray-600 mt-2">
                  {isBreak ? `${breakDuration} min break` : `${focusDuration} min focus`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-8">
              <button
                onClick={toggleTimer}
                className={`p-4 rounded-full shadow-lg transition-all ${
                  isTimerRunning
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-blue-500 hover:bg-blue-600'
                } text-white`}
              >
                {isTimerRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button
                onClick={resetTimer}
                className="p-4 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 shadow-lg transition-all"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Timer Settings */}
          <div className="border-t border-gray-200 pt-4 mt-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Focus Duration (minutes)
              </label>
              <input
                type="number"
                value={focusDuration}
                onChange={(e) => setFocusDuration(parseInt(e.target.value))}
                min="1"
                max="120"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Break Duration (minutes)
              </label>
              <input
                type="number"
                value={breakDuration}
                onChange={(e) => setBreakDuration(parseInt(e.target.value))}
                min="1"
                max="60"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={updateSettings}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 rounded-lg transition-colors"
            >
              Update Settings
            </button>
          </div>
        </div>

        {/* Daily Goal */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-500" />
            Daily Goal
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Goal (minutes per day)
              </label>
              <input
                type="number"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(parseInt(e.target.value))}
                min="30"
                max="720"
                step="30"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Today's Progress</span>
                <span className="text-sm font-bold text-blue-600">
                  {todayStudyTime} / {dailyGoal} min
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {progressPercentage >= 100
                  ? '🎉 Goal achieved!'
                  : `${Math.round(progressPercentage)}% complete`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{todayStudyTime}</div>
                <div className="text-sm text-gray-600">Minutes Today</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {Math.max(0, dailyGoal - todayStudyTime)}
                </div>
                <div className="text-sm text-gray-600">Minutes Left</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-500" />
          Recent Study Sessions
        </h2>

        {sessions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No sessions logged yet</p>
        ) : (
          <div className="space-y-3">
            {sessions.slice(0, 10).map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{session.subject}</p>
                  {session.notes && <p className="text-sm text-gray-600 mt-1">{session.notes}</p>}
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(session.date).toLocaleDateString()} at{' '}
                    {new Date(session.date).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">{session.duration}</div>
                  <div className="text-xs text-gray-600">minutes</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Log Session Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Log Study Session</h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Mathematics, Physics"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(parseInt(e.target.value))}
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="What did you study?"
                  rows={3}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  onClick={() => setShowSessionModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={saveSession}
                  disabled={!subject || !sessionDuration}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Log Session
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
