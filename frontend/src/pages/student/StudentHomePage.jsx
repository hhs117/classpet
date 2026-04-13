import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Calendar, ArrowRight, Trophy } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';
import { api } from '../../utils/api';
import { getPetConfig, getLevelStage, MOOD_CONFIG, getExpProgress } from '../../utils/petConfig';
import { Skeleton } from '../../components/ui';

export default function StudentHomePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [pet, setPet] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkinResult, setCheckinResult] = useState(null);
  const [interactMsg, setInteractMsg] = useState('');
  const [petWiggle, setPetWiggle] = useState(false);

  const loadData = async () => {
    try {
      const me = await api.me();
      if (!me.studentProfile) { setLoading(false); return; }
      const [petData, logsData] = await Promise.all([
        api.getPet(me.studentProfile.id),
        api.getPointLogs(me.studentProfile.id),
      ]);
      setProfile(me.studentProfile);
      setPet(petData);
      setLogs(logsData.slice(0, 5));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCheckin = async () => {
    if (pet?.has_checked_in_today || checkingIn) return;
    setCheckingIn(true);
    try {
      const res = await api.checkin();
      setCheckinResult(res);
      setPet(prev => ({ ...prev, has_checked_in_today: true, ...res.pet }));
      setTimeout(() => setCheckinResult(null), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setCheckingIn(false);
    }
  };

  const handleInteract = async () => {
    setPetWiggle(true);
    setTimeout(() => setPetWiggle(false), 600);
    try {
      const res = await api.interact();
      setInteractMsg(res.message);
      setTimeout(() => setInteractMsg(''), 3000);
    } catch {}
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="space-y-4">
          <Skeleton className="h-64" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-container">
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">🐾</div>
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">还没有加入班级</h2>
          <p className="text-gray-500 mb-6">向老师获取邀请码，加入你的班级，领取专属宠物！</p>
          <JoinClassBox onJoined={loadData} />
        </div>
      </div>
    );
  }

  const petCfg = getPetConfig(pet?.pet_type);
  const mood = MOOD_CONFIG[pet?.mood] || MOOD_CONFIG.normal;
  const stage = getLevelStage(pet?.level || 1);
  const expProg = getExpProgress(pet?.exp || 0, pet?.level || 1);

  return (
    <div className="page-container max-w-2xl mx-auto">
      {/* Pet hero card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8 text-center mb-6 relative overflow-hidden"
      >
        {/* Background decoration */}
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{ background: `radial-gradient(circle at 50% 0%, ${petCfg.color}40, transparent 70%)` }}
        />

        {/* Encouragement bubble */}
        <AnimatePresence>
          {(interactMsg || pet?.encouragement) && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute top-4 left-1/2 -translate-x-1/2 bg-white shadow-card border border-gray-100 rounded-2xl px-4 py-2 text-sm text-gray-700 max-w-xs text-center z-10 whitespace-nowrap"
            >
              💬 {interactMsg || pet?.encouragement}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Checkin result badge */}
        <AnimatePresence>
          {checkinResult && (
            <motion.div
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: 1, y: -20 }}
              exit={{ opacity: 0 }}
              className="absolute top-20 right-8 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg z-10"
            >
              +{checkinResult.reward_exp} EXP ✨
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pet display */}
        <button
          onClick={handleInteract}
          className={`inline-block mb-4 cursor-pointer select-none transition-transform active:scale-90 ${petWiggle ? 'animate-wiggle' : 'animate-float'}`}
          style={{ filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.12))' }}
        >
          <span style={{ fontSize: '6rem', lineHeight: 1 }}>{petCfg.emoji}</span>
        </button>

        <div className="relative z-10">
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-1">
            {pet?.pet_name || petCfg.name}
          </h2>
          <div className="flex items-center justify-center gap-2 mb-1">
            <span
              className="badge text-xs font-semibold"
              style={{ background: stage.color + '20', color: stage.color }}
            >
              {stage.label}
            </span>
            <span className="text-gray-500 text-sm">Lv.{pet?.level || 1}</span>
          </div>
          <p className={`text-sm mb-5 ${mood.color}`}>{mood.emoji} {mood.label}</p>

          {/* EXP bar */}
          <div className="mb-2">
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>经验值</span>
              <span>{pet?.exp || 0} / {expProg.next === Infinity ? '满级' : expProg.next}</span>
            </div>
            <div className="exp-bar">
              <motion.div
                className="exp-bar-fill"
                initial={{ width: 0 }}
                animate={{ width: `${expProg.progress}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
              />
            </div>
          </div>
          <p className="text-xs text-gray-400">
            {expProg.next === Infinity ? '🎉 已达到最高等级！' : `距离升级还差 ${expProg.next - (pet?.exp || 0)} EXP`}
          </p>
        </div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-5 text-center"
        >
          <Star className="mx-auto mb-2 text-yellow-400" size={22} />
          <div className="font-display text-3xl font-bold text-gray-900">{profile?.points || 0}</div>
          <div className="text-sm text-gray-500 mt-0.5">我的积分</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className={`card p-5 text-center cursor-pointer transition-all hover:shadow-float ${
            pet?.has_checked_in_today ? 'opacity-60' : 'hover:-translate-y-1'
          }`}
          onClick={handleCheckin}
        >
          <Calendar className={`mx-auto mb-2 ${pet?.has_checked_in_today ? 'text-green-400' : 'text-brand-400'}`} size={22} />
          <div className="font-display text-xl font-bold text-gray-900">
            {pet?.has_checked_in_today ? '✓ 已签到' : '每日签到'}
          </div>
          <div className="text-sm text-gray-500 mt-0.5">
            {pet?.has_checked_in_today ? '明天见！' : '签到 +10 EXP'}
          </div>
        </motion.div>
      </div>

      {/* Recent point logs */}
      {logs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-5 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-gray-900">最近积分动态</h3>
            <Link to="/student/points" className="text-brand-500 text-xs flex items-center gap-1 hover:text-brand-600">
              全部记录 <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {logs.map(log => (
              <div key={log.id} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${
                  log.type === 'add' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {log.type === 'add' ? '⬆' : '⬇'}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-gray-700 truncate block">
                    {log.behavior_tag || log.reason}
                  </span>
                </div>
                <span className={`text-sm font-bold flex-shrink-0 ${log.type === 'add' ? 'text-green-500' : 'text-red-400'}`}>
                  {log.type === 'add' ? '+' : ''}{log.delta}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/student/rankings" className="card p-4 flex items-center gap-3 hover:shadow-float hover:-translate-y-0.5 transition-all">
          <Trophy size={20} className="text-warm-400 flex-shrink-0" />
          <div>
            <div className="text-sm font-semibold text-gray-900">查看排行榜</div>
            <div className="text-xs text-gray-400">看看你在第几名</div>
          </div>
        </Link>
        <Link to="/student/pet" className="card p-4 flex items-center gap-3 hover:shadow-float hover:-translate-y-0.5 transition-all">
          <span className="text-xl flex-shrink-0">{petCfg.emoji}</span>
          <div>
            <div className="text-sm font-semibold text-gray-900">宠物详情</div>
            <div className="text-xs text-gray-400">查看宠物成长</div>
          </div>
        </Link>
      </div>
    </div>
  );
}

function JoinClassBox({ onJoined }) {
  const [code, setCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = async () => {
    if (!code.trim()) return setError('请输入邀请码');
    setLoading(true);
    setError('');
    try {
      await api.joinClass({ invite_code: code.trim().toUpperCase(), display_name: displayName });
      onJoined();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xs mx-auto space-y-3">
      <input
        className="input-field text-center font-mono tracking-widest uppercase"
        placeholder="输入班级邀请码"
        value={code}
        onChange={e => setCode(e.target.value)}
        maxLength={8}
      />
      <input
        className="input-field text-center"
        placeholder="你的姓名（选填）"
        value={displayName}
        onChange={e => setDisplayName(e.target.value)}
      />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button onClick={handleJoin} className="btn-primary w-full" disabled={loading}>
        {loading ? '加入中...' : '🐾 加入班级'}
      </button>
    </div>
  );
}
