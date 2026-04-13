import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { api } from '../../utils/api';
import { getPetConfig, getLevelStage, MOOD_CONFIG, getExpProgress, LEVEL_STAGES } from '../../utils/petConfig';
import { Skeleton } from '../../components/ui';

const LEVEL_EXP = [0, 100, 250, 450, 700, 1000, 1350, 1750];

export default function MyPetPage() {
  const [pet, setPet] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wiggle, setWiggle] = useState(false);
  const [bubble, setBubble] = useState('');

  useEffect(() => {
    api.me().then(me => {
      if (!me.studentProfile) { setLoading(false); return; }
      setProfile(me.studentProfile);
      return api.getPet(me.studentProfile.id);
    }).then(p => {
      if (p) setPet(p);
    }).finally(() => setLoading(false));
  }, []);

  const handlePoke = async () => {
    setWiggle(true);
    setTimeout(() => setWiggle(false), 600);
    try {
      const res = await api.interact();
      setBubble(res.message);
      setTimeout(() => setBubble(''), 3500);
    } catch {}
  };

  if (loading) {
    return <div className="page-container max-w-lg mx-auto"><Skeleton className="h-96" /></div>;
  }

  if (!pet) {
    return (
      <div className="page-container text-center">
        <div className="text-5xl mb-4">🐾</div>
        <p className="text-gray-500">还没有加入班级，无法查看宠物</p>
      </div>
    );
  }

  const petCfg = getPetConfig(pet.pet_type);
  const mood = MOOD_CONFIG[pet.mood] || MOOD_CONFIG.normal;
  const stage = getLevelStage(pet.level || 1);
  const expProg = getExpProgress(pet.exp || 0, pet.level || 1);

  return (
    <div className="page-container max-w-lg mx-auto">
      {/* Main pet display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-10 text-center mb-6 relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{ background: `radial-gradient(circle at 50% 30%, ${petCfg.color}, transparent 70%)` }}
        />

        {/* Speech bubble */}
        <AnimatePresence>
          {bubble && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute top-5 left-1/2 -translate-x-1/2 bg-white shadow-card border border-gray-100 rounded-2xl px-4 py-2.5 text-sm text-gray-700 z-10 whitespace-nowrap"
            >
              💬 {bubble}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pet */}
        <button
          onClick={handlePoke}
          className={`inline-block mb-6 cursor-pointer select-none active:scale-90 transition-transform ${wiggle ? 'animate-wiggle' : 'animate-float'}`}
          style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.15))' }}
        >
          <span style={{ fontSize: '7rem', lineHeight: 1 }}>{petCfg.emoji}</span>
        </button>

        <h2 className="font-display text-2xl font-bold text-gray-900 mb-1">{pet.pet_name}</h2>
        <p className="text-sm text-gray-500 mb-1">{petCfg.name} · 点击宠物互动</p>
        <p className={`text-sm font-medium mb-6 ${mood.color}`}>{mood.emoji} {mood.label}</p>

        {/* Level & stage badge */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <span
            className="px-4 py-1.5 rounded-full text-sm font-semibold"
            style={{ background: stage.color + '20', color: stage.color }}
          >
            {stage.label}
          </span>
          <span className="text-2xl font-display font-bold text-gray-900">Lv.{pet.level}</span>
        </div>

        {/* EXP progress */}
        <div className="text-left">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>成长经验</span>
            <span>
              {pet.exp} / {expProg.next === Infinity ? '满级' : expProg.next} EXP
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${petCfg.color}, ${petCfg.color}99)` }}
              initial={{ width: 0 }}
              animate={{ width: `${expProg.progress}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
            />
          </div>
          {expProg.next !== Infinity && (
            <p className="text-xs text-gray-400 mt-2 text-center">
              再获得 {expProg.next - pet.exp} EXP 就能升到 Lv.{pet.level + 1}！
            </p>
          )}
        </div>
      </motion.div>

      {/* Today's encouragement */}
      {pet.encouragement && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card p-5 mb-6 flex items-center gap-4"
          style={{ background: petCfg.bg }}
        >
          <Sparkles size={20} style={{ color: petCfg.color }} className="flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-500 mb-0.5">今日寄语</p>
            <p className="text-sm font-medium text-gray-800">{pet.encouragement}</p>
          </div>
        </motion.div>
      )}

      {/* Level roadmap */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-6"
      >
        <h3 className="font-display font-semibold text-gray-900 mb-5">成长路线图</h3>
        <div className="space-y-3">
          {Object.entries(LEVEL_STAGES).map(([lvl, stageInfo]) => {
            const level = parseInt(lvl);
            const isCurrentLevel = level === pet.level;
            const isPast = level < pet.level;
            const expNeeded = LEVEL_EXP[level - 1] || 0;
            return (
              <div
                key={lvl}
                className={`flex items-center gap-4 p-3 rounded-2xl transition-all ${
                  isCurrentLevel ? 'bg-gray-50 ring-2 ring-offset-1' : ''
                }`}
                style={isCurrentLevel ? { ringColor: stageInfo.color } : {}}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{
                    background: isPast || isCurrentLevel ? stageInfo.color + '20' : '#f8fafc',
                    color: isPast || isCurrentLevel ? stageInfo.color : '#cbd5e1',
                  }}
                >
                  {isPast ? '✓' : `${lvl}`}
                </div>
                <div className="flex-1">
                  <div className={`text-sm font-medium ${isPast || isCurrentLevel ? 'text-gray-900' : 'text-gray-400'}`}>
                    {stageInfo.label}
                    {isCurrentLevel && <span className="ml-2 text-xs" style={{ color: stageInfo.color }}>← 当前</span>}
                  </div>
                  <div className="text-xs text-gray-400">{expNeeded} EXP 解锁</div>
                </div>
                <div className={`text-lg ${isPast ? '' : 'opacity-30'}`}>
                  {isPast ? '⭐' : isCurrentLevel ? petCfg.emoji : '🔒'}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
