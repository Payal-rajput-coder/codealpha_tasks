import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { IoChatbubbles, IoFlash, IoHappy, IoTrendingUp } from 'react-icons/io5';
import { RiRobot2Fill } from 'react-icons/ri';
import api from '../../services/api';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

function StatCard({ icon, label, value, sub, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card p-5 flex items-start gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <span className="text-white text-xl">{icon}</span>
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(res => setStats(res.data.stats))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="card p-8 text-center text-red-500">{error}</div>
  );

  const pieData = [
    { name: 'AI Responses', value: stats.responseDistribution.aiCount },
    { name: 'FAQ/Retrieval', value: stats.responseDistribution.retrievalCount },
  ];

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Overview of your chatbot performance</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={<IoChatbubbles />}
          label="Total Conversations"
          value={stats.totalConversations.toLocaleString()}
          sub={`${stats.recentConversations} in last 7 days`}
          color="bg-primary-500"
          delay={0}
        />
        <StatCard
          icon={<IoFlash />}
          label="Total Messages"
          value={stats.totalMessages.toLocaleString()}
          sub="All time"
          color="bg-green-500"
          delay={0.05}
        />
        <StatCard
          icon={<IoHappy />}
          label="Avg Satisfaction"
          value={stats.avgSatisfaction ? `${stats.avgSatisfaction}/5` : 'N/A'}
          sub={`${stats.satisfactionCount} ratings`}
          color="bg-yellow-500"
          delay={0.1}
        />
        <StatCard
          icon={<RiRobot2Fill />}
          label="AI Response Rate"
          value={`${stats.responseDistribution.ai}%`}
          sub={`${stats.responseDistribution.retrieval}% from FAQs`}
          color="bg-violet-500"
          delay={0.15}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Daily conversations chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-5 xl:col-span-2"
        >
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Conversations (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats.dailyStats} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
              <XAxis dataKey="_id" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false}
                tickFormatter={v => v ? v.slice(5) : ''} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--tw-bg-white, #fff)', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Area type="monotone" dataKey="conversations" stroke="#6366f1" strokeWidth={2} fill="url(#colorConv)" name="Conversations" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card p-5"
        >
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Response Distribution</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [v.toLocaleString(), '']} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 12, color: '#6b7280' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Top intents */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card p-5"
      >
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Top Matched Intents</h2>
        {stats.topIntents.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">No intent data yet. Start chatting to see results.</p>
        ) : (
          <div className="space-y-3">
            {stats.topIntents.map((intent, i) => {
              const maxCount = stats.topIntents[0]?.usageCount || 1;
              const pct = Math.round((intent.usageCount / maxCount) * 100);
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-4 text-right">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{intent.displayName}</span>
                      <span className="text-xs text-gray-400 dark:text-gray-500 ml-2 flex-shrink-0">{intent.usageCount} hits</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                        className="h-full rounded-full bg-primary-500"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
