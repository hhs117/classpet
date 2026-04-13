import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      navigate(data.user.role === 'teacher' ? '/teacher' : '/student');
    } catch (err) {
      setError(err.message || '登录失败，请检查邮箱和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-brand-500 to-brand-700 items-center justify-center p-12">
        <div className="text-white text-center max-w-md">
          <div className="text-8xl mb-8 animate-float inline-block">🌟</div>
          <h2 className="font-display text-4xl font-bold mb-4">欢迎回来</h2>
          <p className="text-brand-100 text-lg leading-relaxed">
            每天登录，见证学生们的成长，
            让每一次努力都被看见。
          </p>
          <div className="mt-12 grid grid-cols-3 gap-4">
            {['🐱', '🐶', '🦕', '🐸', '🐧', '🐹'].map((e, i) => (
              <div key={i} className="bg-white/10 rounded-2xl p-4 text-3xl text-center hover:bg-white/20 transition-colors">
                {e}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-8 text-sm transition-colors">
            <ArrowLeft size={16} />
            返回首页
          </Link>

          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">登录账号</h1>
            <p className="text-gray-500">使用邮箱和密码登录</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">邮箱地址</label>
              <input
                type="email"
                className="input-field"
                placeholder="your@email.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="label">密码</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="输入密码"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-4 text-base" disabled={loading}>
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-gray-500 text-sm">还没有账号？</span>
            <Link to="/register" className="text-brand-500 font-medium text-sm ml-1 hover:text-brand-600">
              立即注册
            </Link>
          </div>

          {/* Demo hint */}
          <div className="mt-8 p-4 bg-gray-100 rounded-2xl">
            <p className="text-xs text-gray-500 font-medium mb-2">演示账号（注册后使用）</p>
            <p className="text-xs text-gray-400">老师：注册时选择"教师"角色</p>
            <p className="text-xs text-gray-400">学生：注册时选择"学生"角色，加入班级</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
