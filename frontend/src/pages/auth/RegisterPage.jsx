import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, GraduationCap, BookOpen } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role) return setError('请选择你的角色');
    setError('');
    setLoading(true);
    try {
      const data = await register(form.name, form.email, form.password, form.role);
      navigate(data.user.role === 'teacher' ? '/teacher' : '/student');
    } catch (err) {
      setError(err.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-8 text-sm transition-colors">
          <ArrowLeft size={16} />返回首页
        </Link>

        <div className="card p-8">
          <div className="mb-8">
            <div className="text-4xl mb-4">🌟</div>
            <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">创建账号</h1>
            <p className="text-gray-500">加入星宠课堂，开始你的旅程</p>
          </div>

          {/* Role selector */}
          <div className="mb-6">
            <label className="label">我的角色</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, role: 'teacher' })}
                className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                  form.role === 'teacher'
                    ? 'border-brand-400 bg-brand-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <GraduationCap className={`mb-2 ${form.role === 'teacher' ? 'text-brand-500' : 'text-gray-400'}`} size={22} />
                <div className={`font-semibold text-sm ${form.role === 'teacher' ? 'text-brand-700' : 'text-gray-700'}`}>教师</div>
                <div className="text-xs text-gray-400 mt-0.5">管理班级与学生</div>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, role: 'student' })}
                className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                  form.role === 'student'
                    ? 'border-brand-400 bg-brand-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <BookOpen className={`mb-2 ${form.role === 'student' ? 'text-brand-500' : 'text-gray-400'}`} size={22} />
                <div className={`font-semibold text-sm ${form.role === 'student' ? 'text-brand-700' : 'text-gray-700'}`}>学生</div>
                <div className="text-xs text-gray-400 mt-0.5">加入班级养宠物</div>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">姓名</label>
              <input
                type="text"
                className="input-field"
                placeholder="你的姓名"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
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
              <input
                type="password"
                className="input-field"
                placeholder="至少6位"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                minLength={6}
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-4 text-base mt-2" disabled={loading}>
              {loading ? '注册中...' : '创建账号'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <span className="text-gray-500 text-sm">已有账号？</span>
            <Link to="/login" className="text-brand-500 font-medium text-sm ml-1 hover:text-brand-600">
              直接登录
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
