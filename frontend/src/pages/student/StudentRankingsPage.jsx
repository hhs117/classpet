import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../context/authStore';
import { api } from '../../utils/api';
import { RankBadge, Skeleton, EmptyState } from '../../components/ui';
import { getPetConfig } from '../../utils/petConfig';

const TABS = [
  { key: 'points', label: '积分榜', fn: api.getRankingsPoints },
  { key: 'level', label: '等级榜', fn: api.getRankingsLevel },
  { key: 'progress', label: '本周进步', fn: api.getRankingsProgress },
];

export default function StudentRankingsPage() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState('points');
  const [rankings, setRankings] = useState([]);
  const [myStudentId, setMyStudentId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.me().then(me => {
      if (me.studentProfile) setMyStudentId(me.studentProfile.id);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    const tabFn = TABS.find(t => t.key === tab)?.fn;
    if (tabFn) {
      tabFn().then(setRankings).finally(() => setLoading(false));
    }
  }, [tab]);

  const getValue = (item) => {
    if (tab === 'points') return `${item.points} 分`;
    if (tab === 'level') return `Lv.${item.pet_level || 1}`;
    return `+${item.weekly_points || 0} 分`;
  };

  return (
    <div className="page-container max-w-lg mx-auto">
      <div className="text-center mb-8">
        <div className="text-4xl mb-2">🏆</div>
        <h1 className="font-display text-2xl font-bold text-gray-900">班级排行榜</h1>
        <p className="text-gray-500 text-sm mt-1">和同学一起竞争，宠物也会跟着成长哦</p>
      </div>

      {/* Tab selector */}
      <div className="flex gap-1 bg-gray-100 p-1.5 rounded-2xl mb-6">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.key ? 'bg-white shadow-soft text-gray-900' : 'text-gray-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : rankings.length === 0 ? (
        <EmptyState emoji="🏆" title="暂无排名" desc="积分记录产生后会显示排行榜" />
      ) : (
        <div className="space-y-3">
          {/* Top 3 podium */}
          {rankings.length >= 3 && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[rankings[1], rankings[0], rankings[2]].map((item, idx) => {
                if (!item) return <div key={idx} />;
                const pet = getPetConfig(item.pet_type);
                const heights = ['h-28', 'h-36', 'h-24'];
                const medals = ['🥈', '🥇', '🥉'];
                const isMe = item.id === myStudentId;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`card flex flex-col items-center justify-end p-3 ${heights[idx]} ${isMe ? 'ring-2 ring-brand-400' : ''}`}
                  >
                    <div className="text-3xl mb-1">{pet.emoji}</div>
                    <div className="text-xs font-semibold text-gray-800 truncate w-full text-center">{item.display_name}</div>
                    <div className="text-lg">{medals[idx]}</div>
                    <div className="text-xs text-gray-500 font-medium">{getValue(item)}</div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Full list */}
          {rankings.map((item, i) => {
            const pet = getPetConfig(item.pet_type);
            const isMe = item.id === myStudentId;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`card p-4 flex items-center gap-4 ${
                  isMe ? 'ring-2 ring-brand-400 bg-brand-50/30' : ''
                }`}
              >
                <div className="w-10 flex-shrink-0 flex justify-center">
                  <RankBadge rank={item.rank} />
                </div>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: pet.bg }}>
                  {pet.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 flex items-center gap-2">
                    {item.display_name}
                    {isMe && <span className="badge-blue text-xs">我</span>}
                  </div>
                  <div className="text-xs text-gray-400">{item.pet_name} · Lv.{item.pet_level || 1}</div>
                </div>
                <div className={`font-bold text-base flex-shrink-0 ${item.rank <= 3 ? 'text-warm-500' : 'text-gray-700'}`}>
                  {getValue(item)}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
