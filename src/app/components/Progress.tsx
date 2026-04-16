import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Clock, CheckCircle, Calendar } from 'lucide-react';

interface Task {
  id: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: string;
}

interface StudySession {
  id: string;
  duration: number;
  date: string;
}

export function Progress() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [timeframe, setTimeframe] = useState<'week' | 'month'>('week');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const storedTasks = localStorage.getItem('studysync_tasks');
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    }

    const storedSessions = localStorage.getItem('studysync_sessions');
    if (storedSessions) {
      setSessions(JSON.parse(storedSessions));
    }
  };

  // Task statistics
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Study time statistics
  const totalStudyTime = sessions.reduce((sum, s) => sum + s.duration, 0);
  const avgSessionTime =
    sessions.length > 0 ? Math.round(totalStudyTime / sessions.length) : 0;

  // Task status pie chart data
  const taskStatusData = [
    { name: 'Completed', value: completedTasks, color: '#10b981' },
    { name: 'In Progress', value: inProgressTasks, color: '#3b82f6' },
    { name: 'Pending', value: pendingTasks || 1, color: '#f59e0b' },
  ];

  // Weekly study time chart
  const getWeeklyData = () => {
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    return last7Days.map((date) => {
      const dateStr = date.toDateString();
      const dayStudyTime = sessions
        .filter((s) => new Date(s.date).toDateString() === dateStr)
        .reduce((sum, s) => sum + s.duration, 0);

      return {
        day: date.toLocaleDateString('en', { weekday: 'short' }),
        minutes: dayStudyTime,
      };
    });
  };

  // Monthly study time chart
  const getMonthlyData = () => {
    const today = new Date();
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (29 - i));
      return date;
    });

    // Group by week
    const weeks: { [key: string]: number } = {};
    last30Days.forEach((date) => {
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toLocaleDateString();

      if (!weeks[weekKey]) weeks[weekKey] = 0;

      const dateStr = date.toDateString();
      const dayStudyTime = sessions
        .filter((s) => new Date(s.date).toDateString() === dateStr)
        .reduce((sum, s) => sum + s.duration, 0);

      weeks[weekKey] += dayStudyTime;
    });

    return Object.entries(weeks).map(([week, minutes], index) => ({
      week: `Week ${index + 1}`,
      minutes,
    }));
  };

  const studyTimeData = timeframe === 'week' ? getWeeklyData() : getMonthlyData();

  // Task completion trend
  const getTaskTrendData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    return last7Days.map((date) => {
      const dateStr = date.toDateString();
      const completed = tasks.filter(
        (t) =>
          t.status === 'completed' && new Date(t.createdAt).toDateString() === dateStr
      ).length;

      return {
        day: date.toLocaleDateString('en', { weekday: 'short' }),
        completed,
      };
    });
  };

  const taskTrendData = getTaskTrendData();

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:ml-64">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Progress Tracker</h1>
        <p className="text-gray-600">Track your productivity and study habits</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{completionRate}%</p>
          <p className="text-sm text-gray-600">Completion Rate</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalTasks}</p>
          <p className="text-sm text-gray-600">Total Tasks</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatTime(totalStudyTime)}</p>
          <p className="text-sm text-gray-600">Total Study Time</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatTime(avgSessionTime)}</p>
          <p className="text-sm text-gray-600">Avg Session Time</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Task Status Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Task Status Distribution</h2>
          {totalTasks === 0 ? (
            <p className="text-gray-500 text-center py-8">No tasks data available</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {taskStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center">
                  <p className="text-xl font-bold text-green-600">{completedTasks}</p>
                  <p className="text-xs text-gray-600">Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-blue-600">{inProgressTasks}</p>
                  <p className="text-xs text-gray-600">In Progress</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-yellow-600">{pendingTasks}</p>
                  <p className="text-xs text-gray-600">Pending</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Task Completion Trend */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Task Completion Trend</h2>
          {totalTasks === 0 ? (
            <p className="text-gray-500 text-center py-8">No tasks data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={taskTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#10b981" name="Completed Tasks" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Study Time Chart */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Study Time Tracking</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTimeframe('week')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                timeframe === 'week'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setTimeframe('month')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                timeframe === 'month'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Month
            </button>
          </div>
        </div>

        {sessions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No study sessions recorded yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={studyTimeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={timeframe === 'week' ? 'day' : 'week'} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="minutes"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Study Time (minutes)"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Insights */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">📊 Insights & Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Task Performance</p>
            <p className="text-lg font-bold text-gray-900">
              {completedTasks > 0
                ? `Great work! You've completed ${completedTasks} tasks.`
                : 'Start completing tasks to see your progress!'}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Study Consistency</p>
            <p className="text-lg font-bold text-gray-900">
              {sessions.length > 0
                ? `${sessions.length} study sessions logged`
                : 'Log your first study session!'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
