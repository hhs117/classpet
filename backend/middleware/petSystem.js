// Pet growth system configuration
// MVP: 8 levels, each requiring more EXP
// Points earned -> EXP conversion: 1 point = 2 EXP

const PET_TYPES = [
  { type: 'cat', name: '小猫咪', emoji: '🐱', color: '#FFB347' },
  { type: 'dog', name: '小狗狗', emoji: '🐶', color: '#C8956C' },
  { type: 'bear', name: '小熊熊', emoji: '🐻', color: '#8B6914' },
  { type: 'penguin', name: '小企鹅', emoji: '🐧', color: '#4A90D9' },
  { type: 'dino', name: '小恐龙', emoji: '🦕', color: '#7BC67E' },
  { type: 'sheep', name: '小绵羊', emoji: '🐑', color: '#E8D5C4' },
  { type: 'frog', name: '小青蛙', emoji: '🐸', color: '#5CB85C' },
  { type: 'hamster', name: '小仓鼠', emoji: '🐹', color: '#FFCA7A' },
];

// EXP required to reach next level (index = current level - 1)
const LEVEL_EXP_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1350, 1750, Infinity];
const MAX_LEVEL = 8;

function getExpForLevel(level) {
  return LEVEL_EXP_THRESHOLDS[level - 1] || 0;
}

function getExpForNextLevel(level) {
  return LEVEL_EXP_THRESHOLDS[level] || Infinity;
}

function calculateLevel(totalExp) {
  let level = 1;
  for (let i = 1; i <= MAX_LEVEL; i++) {
    if (totalExp >= LEVEL_EXP_THRESHOLDS[i - 1]) {
      level = i;
    } else {
      break;
    }
  }
  return Math.min(level, MAX_LEVEL);
}

function pointsToExp(points) {
  return Math.abs(points) * 2;
}

function getMoodFromPoints(recentDelta) {
  if (recentDelta >= 20) return 'ecstatic';
  if (recentDelta >= 5) return 'happy';
  if (recentDelta >= 0) return 'normal';
  if (recentDelta >= -10) return 'tired';
  return 'sad';
}

const MOOD_LABELS = {
  ecstatic: '超级棒！✨',
  happy: '心情不错 😊',
  normal: '状态平稳 😌',
  tired: '有点疲惫 😴',
  sad: '需要加油 💪',
};

const LEVEL_STAGE_LABELS = {
  1: '萌芽期',
  2: '成长期',
  3: '活跃期',
  4: '进阶期',
  5: '成熟期',
  6: '精英期',
  7: '传说期',
  8: '神话期',
};

const DAILY_ENCOURAGEMENT = [
  '今天的你比昨天更厉害！',
  '每一点努力都被我看见了哦～',
  '你是最棒的！继续加油！',
  '保持这个节奏，你一定能升级！',
  '我为你骄傲！继续努力吧！',
  '你的坚持让我很感动，加油！',
  '今天也要元气满满地学习！',
  '相信自己，你可以的！',
];

function getDailyEncouragement() {
  const idx = new Date().getDate() % DAILY_ENCOURAGEMENT.length;
  return DAILY_ENCOURAGEMENT[idx];
}

module.exports = {
  PET_TYPES,
  MAX_LEVEL,
  LEVEL_EXP_THRESHOLDS,
  calculateLevel,
  getExpForLevel,
  getExpForNextLevel,
  pointsToExp,
  getMoodFromPoints,
  MOOD_LABELS,
  LEVEL_STAGE_LABELS,
  getDailyEncouragement,
};
