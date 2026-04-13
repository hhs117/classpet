import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { api } from '../../utils/api';
import { PageHeader, RankBadge, EmptyState } from '../../components/ui';
import { getPetConfig } from '../../utils/petConfig';

const TABS = [
  { key: 'points', label: '积分榜', fn: api.getRankingsPoints },
  { key: 'level', label: '等级榜', fn: api.getRankingsLevel },
  { key: 'progress', label: '本周进步', fn: api.getRankingsProgress },
];

export default function TeacherRankingsPage() {
  const [tab, setTab] = useState('points');
  const [rankings, setRankings] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getClasses().then(c => { setClasses(c); if (c.length) setSelectedClass(String(c[0].id)); });
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    setLoading(true);
    const tabFn = TABS.find(t => t.key === tab)?.fn;
    if (tabFn) tabFn(selectedClass).then(setRankings).finally(() => setLoading(false));
  }, [tab, selectedClass]);

  const getValue = (item) => {
    if (tab === 'points') return `${item.points} 分`;
    if (tab === 'level') return `Lv.${item.pet_level || 1}`;
    return `+${item.weekly_points || 0} 分`;
  };

  return (
    <div className="page-container">
      <PageHeader title="排行榜" sub="班级学生积分与成长排名" />

      <div className="flex items-center gap-4 mb-6">
        <select className="input-field w-48" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === t.key ? 'bg-white shadow-soft text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{Array(8).fill(0).map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
      ) : rankings.length === 0 ? (
        <EmptyState emoji="🏆" title="暂无排名数据" desc="当班级有学生并且有积分记录后，排行榜会在这里显示" />
      ) : (
        <div className="space-y-3">
          {rankings.map((item, i) => {
            const pet = getPetConfig(item.pet_type);
            const isTop3 = item.rank <= 3;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`card p-4 flex items-center gap-4 ${isTop3 ? 'border-warm-200' : ''}`}
              >
                <div className="w-10 flex-shrink-0 flex justify-center">
                  <RankBadge rank={item.rank} />
                </div>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: pet.bg }}>
                  {pet.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900">{item.display_name}</div>
                  <div className="text-xs text-gray-400">{item.pet_name} · Lv.{item.pet_level || 1}</div>
                </div>
                <div className={`font-bold text-lg ${isTop3 ? 'text-warm-500' : 'text-gray-700'}`}>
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
