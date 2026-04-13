import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, RefreshCw, Copy, Users, ArrowRight } from 'lucide-react';
import { api } from '../../utils/api';
import { Modal, ConfirmDialog, EmptyState, PageHeader } from '../../components/ui';

export default function ClassListPage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const load = () => api.getClasses().then(setClasses).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const cls = await api.createClass(form);
      setClasses(prev => [cls, ...prev]);
      setCreateOpen(false);
      setForm({ name: '', description: '' });
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!editTarget || !form.name.trim()) return;
    setSaving(true);
    try {
      const updated = await api.updateClass(editTarget.id, form);
      setClasses(prev => prev.map(c => c.id === updated.id ? { ...c, ...updated } : c));
      setEditTarget(null);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    await api.deleteClass(id);
    setClasses(prev => prev.filter(c => c.id !== id));
  };

  const handleRegenCode = async (id) => {
    const { invite_code } = await api.regenerateCode(id);
    setClasses(prev => prev.map(c => c.id === id ? { ...c, invite_code } : c));
  };

  const copyCode = (cls) => {
    navigator.clipboard.writeText(cls.invite_code);
    setCopiedId(cls.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="page-container">
      <PageHeader
        title="班级管理"
        sub="创建和管理你的所有班级"
        action={
          <button onClick={() => { setForm({ name: '', description: '' }); setCreateOpen(true); }} className="btn-primary flex items-center gap-2">
            <Plus size={16} />新建班级
          </button>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-48 bg-gray-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : classes.length === 0 ? (
        <EmptyState
          emoji="🏫"
          title="还没有班级"
          desc="创建第一个班级，生成邀请码邀请学生加入"
          action={
            <button onClick={() => setCreateOpen(true)} className="btn-primary flex items-center gap-2">
              <Plus size={16} />创建班级
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {classes.map((cls, i) => (
            <motion.div
              key={cls.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-display font-bold text-xl text-gray-900">{cls.name}</h3>
                  {cls.description && <p className="text-gray-500 text-sm mt-0.5">{cls.description}</p>}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { setEditTarget(cls); setForm({ name: cls.name, description: cls.description || '' }); }}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(cls)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 rounded-2xl p-3 text-center">
                  <div className="font-bold text-gray-900 text-lg">{cls.student_count || 0}</div>
                  <div className="text-xs text-gray-500">学生人数</div>
                </div>
                <div className="bg-gray-50 rounded-2xl p-3 text-center">
                  <div className="font-bold text-gray-900 text-lg">{Math.round(cls.avg_points || 0)}</div>
                  <div className="text-xs text-gray-500">平均积分</div>
                </div>
              </div>

              {/* Invite code */}
              <div className="flex items-center gap-2 p-3 bg-brand-50 rounded-2xl mb-4">
                <div className="flex-1">
                  <div className="text-xs text-brand-500 mb-0.5">邀请码</div>
                  <div className="font-mono font-bold text-brand-700 text-lg tracking-widest">{cls.invite_code}</div>
                </div>
                <button onClick={() => copyCode(cls)} className="p-2 text-brand-500 hover:bg-brand-100 rounded-xl transition-colors">
                  <Copy size={15} />
                </button>
                {copiedId === cls.id && <span className="text-xs text-green-500">已复制</span>}
                <button onClick={() => handleRegenCode(cls.id)} className="p-2 text-brand-500 hover:bg-brand-100 rounded-xl transition-colors" title="重新生成">
                  <RefreshCw size={15} />
                </button>
              </div>

              <Link
                to={`/teacher/classes/${cls.id}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium text-sm rounded-2xl transition-colors"
              >
                <Users size={15} />查看班级详情
                <ArrowRight size={14} />
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="新建班级">
        <div className="space-y-4">
          <div>
            <label className="label">班级名称 *</label>
            <input className="input-field" placeholder="如：三年二班" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">班级描述（选填）</label>
            <input className="input-field" placeholder="简单介绍一下这个班级" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setCreateOpen(false)} className="btn-secondary flex-1">取消</button>
            <button onClick={handleCreate} className="btn-primary flex-1" disabled={saving || !form.name.trim()}>
              {saving ? '创建中...' : '创建班级'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="编辑班级">
        <div className="space-y-4">
          <div>
            <label className="label">班级名称</label>
            <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">班级描述</label>
            <input className="input-field" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setEditTarget(null)} className="btn-secondary flex-1">取消</button>
            <button onClick={handleEdit} className="btn-primary flex-1" disabled={saving}>
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget?.id)}
        title="删除班级"
        message={`确认删除「${deleteTarget?.name}」？该班级下的所有学生数据也会被删除，此操作不可恢复。`}
        confirmLabel="删除"
        danger
      />
    </div>
  );
}
