import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus } from 'lucide-react';
import { api } from '../../utils/api';
import { BEHAVIOR_TAGS } from '../../utils/petConfig';

export default function PointsModal({ student, mode, onClose, onDone }) {
  const isAdd = mode === 'add';
  const [delta, setDelta] = useState(5);
  const [reason, setReason] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  const relevantTags = BEHAVIOR_TAGS.filter(t => t.type === mode || t.type === 'add');

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const body = {
        student_id: student.id,
        delta: parseInt(delta),
        reason: reason || selectedTag || (isAdd ? '加分' : '扣分'),
        behavior_tag: selectedTag || null,
      };
      const res = isAdd ? await api.addPoints(body) : await api.deductPoints(body);
      setResult(res);
      setTimeout(() => {
        onDone();
      }, 1800);
    } catch (err) {
      alert(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="relative bg-white rounded-3xl p-6 w-full max-w-md z-10 shadow-float"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-display font-bold text-xl">
              {isAdd ? '✨ 给学生加分' : '📝 给学生扣分'}
            </h3>
            <p className="text-gray-500 text-sm mt-0.5">{student.display_name}</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 rounded-xl">
            <X size={18} />
          </button>
        </div>

        {result ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-8"
          >
            <div className="text-6xl mb-4">{result.leveledUp ? '🎉' : isAdd ? '⭐' : '📝'}</div>
            <div className={`text-2xl font-bold mb-2 ${isAdd ? 'text-green-500' : 'text-red-400'}`}>
              {isAdd ? '+' : '-'}{delta} 分
            </div>
            {result.leveledUp && (
              <div className="text-brand-500 font-semibold">🐾 宠物升级啦！</div>
            )}
            <div className="text-gray-500 text-sm mt-2">
              当前总积分：{result.student?.points}
            </div>
          </motion.div>
        ) : (
          <>
            {/* Behavior tags */}
            <div className="mb-4">
              <div className="text-sm font-medium text-gray-700 mb-2">行为标签</div>
              <div className="flex flex-wrap gap-2">
                {BEHAVIOR_TAGS.map(t => (
                  <button
                    key={t.tag}
                    type="button"
                    onClick={() => {
                      setSelectedTag(t.tag);
                      setDelta(t.defaultDelta);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-sm transition-all ${
                      selectedTag === t.tag
                        ? 'bg-brand-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {t.icon} {t.tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Delta input */}
            <div className="mb-4">
              <label className="label">分数</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDelta(Math.max(1, delta - 1))}
                  className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  className="input-field text-center text-xl font-bold w-24"
                  value={delta}
                  onChange={e => setDelta(Math.max(1, parseInt(e.target.value) || 1))}
                  min={1}
                />
                <button
                  type="button"
                  onClick={() => setDelta(delta + 1)}
                  className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Reason */}
            <div className="mb-5">
              <label className="label">备注说明（选填）</label>
              <input
                type="text"
                className="input-field"
                placeholder="说明加减分原因..."
                value={reason}
                onChange={e => setReason(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              <button onClick={onClose} className="btn-secondary flex-1">取消</button>
              <button
                onClick={handleSubmit}
                disabled={saving}
                className={`flex-1 py-3 rounded-2xl font-medium text-white transition-all ${
                  isAdd
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-red-400 hover:bg-red-500'
                }`}
              >
                {saving ? '处理中...' : isAdd ? `+${delta} 确认加分` : `-${delta} 确认扣分`}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
