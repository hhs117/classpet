export const PET_TYPES = [
  { type: 'cat',     name: '小猫咪', emoji: '🐱', color: '#FFB347', bg: '#FFF4E0' },
  { type: 'dog',     name: '小狗狗', emoji: '🐶', color: '#C8956C', bg: '#FDF0E8' },
  { type: 'bear',    name: '小熊熊', emoji: '🐻', color: '#8B6914', bg: '#F5EDD8' },
  { type: 'penguin', name: '小企鹅', emoji: '🐧', color: '#4A90D9', bg: '#E8F2FB' },
  { type: 'dino',    name: '小恐龙', emoji: '🦕', color: '#7BC67E', bg: '#EBF7EB' },
  { type: 'sheep',   name: '小绵羊', emoji: '🐑', color: '#B89FCC', bg: '#F2EEF8' },
  { type: 'frog',    name: '小青蛙', emoji: '🐸', color: '#5CB85C', bg: '#E8F5E8' },
  { type: 'hamster', name: '小仓鼠', emoji: '🐹', color: '#FFCA7A', bg: '#FFF7E6' },
];

export const MOOD_CONFIG = {
  ecstatic: { label: '超级棒！',  emoji: '✨', color: 'text-yellow-500' },
  happy:    { label: '心情不错',  emoji: '😊', color: 'text-green-500' },
  normal:   { label: '状态平稳',  emoji: '😌', color: 'text-blue-500'  },
  tired:    { label: '有点疲惫',  emoji: '😴', color: 'text-gray-500'  },
  sad:      { label: '需要加油',  emoji: '💪', color: 'text-orange-500' },
};

export const LEVEL_STAGES = {
  1: { label: '萌芽期', color: '#94a3b8' },
  2: { label: '成长期', color: '#60a5fa' },
  3: { label: '活跃期', color: '#34d399' },
  4: { label: '进阶期', color: '#a78bfa' },
  5: { label: '成熟期', color: '#f59e0b' },
  6: { label: '精英期', color: '#f97316' },
  7: { label: '传说期', color: '#ef4444' },
  8: { label: '神话期', color: '#ec4899' },
};

export const LEVEL_EXP = [0, 100, 250, 450, 700, 1000, 1350, 1750, Infinity];

export function getPetConfig(type) {
  return PET_TYPES.find(p => p.type === type) || PET_TYPES[0];
}

export function getLevelStage(level) {
  return LEVEL_STAGES[level] || LEVEL_STAGES[1];
}

export function getExpProgress(exp, level) {
  const current = LEVEL_EXP[level - 1] || 0;
  const next = LEVEL_EXP[level] === Infinity ? current + 500 : LEVEL_EXP[level];
  const progress = Math.min(100, Math.round(((exp - current) / (next - current)) * 100));
  return { current, next: LEVEL_EXP[level], progress };
}

export const BEHAVIOR_TAGS = [
  { tag: '作业完成',  icon: '📚', type: 'add',    defaultDelta: 5  },
  { tag: '课堂表现',  icon: '🙋', type: 'add',    defaultDelta: 3  },
  { tag: '卫生值日',  icon: '🧹', type: 'add',    defaultDelta: 2  },
  { tag: '帮助同学',  icon: '🤝', type: 'add',    defaultDelta: 4  },
  { tag: '考试进步',  icon: '📈', type: 'add',    defaultDelta: 10 },
  { tag: '创意表现',  icon: '🎨', type: 'add',    defaultDelta: 5  },
  { tag: '迟到',      icon: '⏰', type: 'deduct', defaultDelta: 2  },
  { tag: '请假',      icon: '📝', type: 'deduct', defaultDelta: 1  },
  { tag: '其他',      icon: '⭐', type: 'add',    defaultDelta: 1  },
];
