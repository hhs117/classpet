import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Users, TrendingUp, Zap, Award, BookOpen } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  show: { transition: { staggerChildren: 0.12 } },
};

const PET_SHOWCASE = [
  { emoji: '🐱', name: '小猫咪', level: 6, mood: '超级棒！' },
  { emoji: '🐶', name: '小狗狗', level: 4, mood: '心情不错' },
  { emoji: '🦕', name: '小恐龙', level: 7, mood: '传说级别' },
  { emoji: '🐸', name: '小青蛙', level: 3, mood: '活跃成长' },
  { emoji: '🐧', name: '小企鹅', level: 5, mood: '成熟稳健' },
  { emoji: '🐹', name: '小仓鼠', level: 2, mood: '继续加油' },
];

const FEATURES = [
  {
    icon: <Users size={22} />,
    color: 'bg-blue-50 text-blue-500',
    title: '班级管理中心',
    desc: '轻松创建班级，生成邀请码，学生自主加入，一切井然有序',
  },
  {
    icon: <Zap size={22} />,
    color: 'bg-yellow-50 text-yellow-500',
    title: '即时积分激励',
    desc: '一键加减分，选择行为标签，积分记录清晰可查，激励从不迟到',
  },
  {
    icon: <Star size={22} />,
    color: 'bg-purple-50 text-purple-500',
    title: '宠物成长系统',
    desc: '8种萌宠，8个成长等级，表现越好宠物越强，让孩子爱上进步',
  },
  {
    icon: <TrendingUp size={22} />,
    color: 'bg-green-50 text-green-500',
    title: '数据可视化看板',
    desc: '班级积分趋势、排行榜、宠物等级分布，数据一目了然',
  },
  {
    icon: <Award size={22} />,
    color: 'bg-red-50 text-red-500',
    title: '实时排行榜',
    desc: '积分榜、等级榜、本周进步榜，前三名特别高亮，竞争趣味十足',
  },
  {
    icon: <BookOpen size={22} />,
    color: 'bg-teal-50 text-teal-500',
    title: '每日签到互动',
    desc: '学生每日签到获得经验，宠物每日一句鼓励，让学习充满仪式感',
  },
];

const STEPS_TEACHER = [
  { n: '01', title: '注册教师账号', desc: '30秒完成注册，立刻开始' },
  { n: '02', title: '创建班级', desc: '命名班级，生成专属邀请码' },
  { n: '03', title: '学生加入', desc: '学生用邀请码自主加入班级' },
  { n: '04', title: '开始激励', desc: '随时给学生加分，宠物实时成长' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌟</span>
            <span className="font-display font-bold text-xl">星宠课堂</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">登录</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-5">免费开始</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial="hidden"
            animate="show"
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-brand-50 text-brand-600 px-4 py-2 rounded-full text-sm font-medium mb-8 border border-brand-100">
              <Zap size={14} />
              游戏化班级管理，让激励真正有效
            </motion.div>

            <motion.h1 variants={fadeUp} className="font-display text-6xl md:text-7xl font-bold text-gray-900 leading-tight mb-6">
              每个学生都有<br />
              <span className="gradient-text">专属的小伙伴</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed">
              用虚拟宠物成长体系激励学生，积分越高宠物越强大。
              让教学管理变得有趣，让每一次进步都值得庆祝。
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary flex items-center justify-center gap-2 text-base py-4 px-8">
                老师免费注册
                <ArrowRight size={18} />
              </Link>
              <Link to="/login?role=student" className="btn-secondary flex items-center justify-center gap-2 text-base py-4 px-8">
                学生加入班级
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Pet Showcase */}
      <section className="py-16 px-6 bg-gray-50/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="section-title mb-3">认识你的宠物伙伴</h2>
            <p className="text-gray-500">8种萌宠，8个成长阶段，总有一款属于你</p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            {PET_SHOWCASE.map((pet, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="card p-5 text-center group hover:shadow-float hover:-translate-y-1 transition-all duration-300 cursor-default"
              >
                <div className="text-5xl mb-3 group-hover:animate-wiggle inline-block">{pet.emoji}</div>
                <div className="font-semibold text-gray-800 text-sm">{pet.name}</div>
                <div className="text-xs text-brand-500 mt-1">Lv.{pet.level}</div>
                <div className="text-xs text-gray-400 mt-1">{pet.mood}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="section-title text-4xl mb-4">专为教学设计的每个细节</h2>
            <p className="text-gray-500 text-lg">管理效率与趣味体验，一个都不能少</p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map((f, i) => (
              <motion.div key={i} variants={fadeUp} className="card-hover p-7">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-5 ${f.color}`}>
                  {f.icon}
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="section-title text-4xl mb-4">4步开始使用</h2>
            <p className="text-gray-500">最快5分钟，让班级运转起来</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STEPS_TEACHER.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-14 h-14 bg-brand-500 text-white rounded-3xl flex items-center justify-center font-display font-bold text-lg mx-auto mb-4 shadow-glow-blue">
                  {step.n}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{step.title}</h3>
                <p className="text-sm text-gray-500">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard preview */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-4xl p-10 text-white text-center"
          >
            <div className="text-5xl mb-6">📊</div>
            <h2 className="font-display text-3xl font-bold mb-4">数据让管理更智慧</h2>
            <p className="text-brand-100 text-lg mb-8 max-w-lg mx-auto">
              实时看板展示班级积分趋势、宠物等级分布、
              本周进步排行，让每位学生的成长都有迹可循。
            </p>
            <div className="grid grid-cols-3 gap-6 mb-8">
              {[
                { num: '8+', label: '宠物种类' },
                { num: '∞', label: '激励可能' },
                { num: '100%', label: '数据透明' },
              ].map((stat, i) => (
                <div key={i} className="bg-white/10 rounded-3xl p-5">
                  <div className="font-display text-3xl font-bold">{stat.num}</div>
                  <div className="text-brand-200 text-sm mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-brand-600 font-semibold px-8 py-4 rounded-2xl hover:bg-brand-50 transition-colors">
              立即体验
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-gray-100 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-2xl">🌟</span>
          <span className="font-display font-bold text-lg">星宠课堂</span>
        </div>
        <p className="text-gray-400 text-sm">让每一次学习都有温度</p>
      </footer>
    </div>
  );
}
