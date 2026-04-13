import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Star } from 'lucide-react';
import { api } from '../../utils/api';
import { Skeleton, EmptyState } from '../../components/ui';

const TYPE_TABS = [
  { key: '', label: '全部' },
  { key: 'add', label: '加分' },
  { key: 'deduct', label: '扣分' },
];

export default function MyPointsPage() {
  const [profile, setProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('');
  const [weekPoints, setWeekPoints] = useState(0);

  useEffect(() => {
    api.me().then(me => {
      if (!me.studentProfile) { setLoading(false); return; }
      setProfile(me.studentProfile);
      return api.getPointLogs(me.studentProfile.id);
    }).then(allLogs => {
      if (allLogs) {
        setLogs(allLogs);
        // Calculate this week's points
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weekGained = allLogs
          .filter(l => l.type === 'add' && new Date(l.created_at) >= weekAgo)
          .reduce((s, l) => s + l.delta, 0);
        setWeekPoints(weekGained);
      }
    }).finally(() => setLoading(false));
  }, []);

  const filtered = tab ? logs.filter(l => l.type === tab) : logs;

  const formatDate = (dt) => {
    const d = new Date(dt);
    return d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="page-container max-w-lg mx-auto">
        <Skeleton className="h-36 mb-4" />
        <div className="space-y-3">{Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-lg mx-auto">
      {/* Stats summary */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 mb-6"
      >
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-3xl font-display font-bold text-gray-900">{profile?.points || 0}</div>
            <div className="text-xs text-gray-500 mt-1">总积分</div>
          </div>
          <div className="border-x border-gray-100">
            <div className="text-3xl font-display font-bold text-green-500">+{weekPoints}</div>
            <div className="text-xs text-gray-500 mt-1">本周获得</div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-gray-900">{logs.filter(l => l.type === 'add').length}</div>
            <div className="text-xs text-gray-500 mt-1">加分次数</div>
          </div>
        </div>
      </motion.div>

      {/* Tab filter */}
      <div className="flex gap-1.5 mb-5 bg-gray-100 p-1.5 rounded-2xl">
        {TYPE_TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.key ? 'bg-white shadow-soft text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Log list */}
      {filtered.length === 0 ? (
        <EmptyState emoji="📋" title="暂无记录" desc="加减分记录将在这里显示" />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((log, i) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="card p-4 flex items-center gap-3"
            >
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                log.type === 'add' ? 'bg-green-100' : 'bg-red-100'
              }`}>
                {log.type === 'add'
                  ? <Plus size={16} className="text-green-500" />
                  : <Minus size={16} className="text-red-400" />
                }
              </div>

              <div className="flex-1 min-w-0">
                {log.behavior_tag && (
                  <span className="badge-blue text-xs mb-1 mr-1.5">{log.behavior_tag}</span>
                )}
                <div className="text-sm text-gray-800 truncate">{log.reason}</div>
                <div className="text-xs text-gray-400 mt-0.5">{formatDate(log.created_at)}</div>
              </div>

              <div className={`text-lg font-bold flex-shrink-0 ${log.type === 'add' ? 'text-green-500' : 'text-red-400'}`}>
                {log.type === 'add' ? '+' : ''}{log.delta}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
