import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, Search, UserPlus } from 'lucide-react';
import { api } from '../../utils/api';
import { Modal, ConfirmDialog, EmptyState, PageHeader } from '../../components/ui';
import { getPetConfig, PET_TYPES } from '../../utils/petConfig';
import PointsModal from '../../components/teacher/PointsModal';

export default function StudentManagePage() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [pointsTarget, setPointsTarget] = useState(null);
  const [pointsMode, setPointsMode] = useState('add');
  const [form, setForm] = useState({ class_id: '', display_name: '', student_no: '', pet_type: 'cat' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [s, c] = await Promise.all([api.getStudents(), api.getClasses()]);
    setStudents(s);
    setClasses(c);
    if (c.length && !form.class_id) setForm(f => ({ ...f, class_id: c[0].id }));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = students.filter(s => {
    const matchSearch = !search || s.display_name.includes(search) || s.student_no?.includes(search);
    const matchClass = !selectedClass || s.class_id === parseInt(selectedClass);
    return matchSearch && matchClass;
  });

  const handleAdd = async () => {
    if (!form.display_name.trim() || !form.class_id) return;
    setSaving(true);
    try {
      const s = await api.addStudent(form);
      setStudents(prev => [...prev, { ...s, class_name: classes.find(c => c.id === s.class_id)?.name }]);
      setAddOpen(false);
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!editTarget) return;
    setSaving(true);
    try {
      const updated = await api.updateStudent(editTarget.id, form);
      setStudents(prev => prev.map(s => s.id === updated.id ? { ...s, ...updated } : s));
      setEditTarget(null);
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    await api.deleteStudent(id);
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="page-container">
      <PageHeader
        title="学生管理"
        sub="管理所有班级的学生信息"
        action={
          <button onClick={() => { setForm({ class_id: classes[0]?.id || '', display_name: '', student_no: '', pet_type: 'cat' }); setAddOpen(true); }}
            className="btn-primary flex items-center gap-2">
            <UserPlus size={16} />添加学生
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-10" placeholder="搜索学生姓名或学号" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field sm:w-48" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
          <option value="">全部班级</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">{Array(6).fill(0).map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState emoji="👨‍🎓" title="没有学生" desc="添加学生或调整筛选条件" />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">学生</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">班级</th>
                <th className="text-center px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">积分</th>
                <th className="text-center px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">宠物</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student, i) => {
                const pet = getPetConfig(student.pet_type);
                return (
                  <motion.tr
                    key={student.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: pet.bg }}>
                          {pet.emoji}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{student.display_name}</div>
                          {student.student_no && <div className="text-xs text-gray-400">{student.student_no}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <span className="badge-blue">{student.class_name || '—'}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="font-bold text-gray-900">{student.points}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center hidden sm:table-cell">
                      <span className="text-sm text-gray-500">Lv.{student.pet_level || 1}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => { setPointsTarget(student); setPointsMode('add'); }}
                          className="px-2.5 py-1.5 bg-green-50 text-green-600 rounded-xl text-xs font-medium hover:bg-green-100 transition-colors">+分</button>
                        <button onClick={() => { setPointsTarget(student); setPointsMode('deduct'); }}
                          className="px-2.5 py-1.5 bg-red-50 text-red-500 rounded-xl text-xs font-medium hover:bg-red-100 transition-colors">-分</button>
                        <button onClick={() => { setEditTarget(student); setForm({ display_name: student.display_name, student_no: student.student_no || '', pet_type: student.pet_type || 'cat' }); }}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                          <Edit3 size={14} />
                        </button>
                        <button onClick={() => setDeleteTarget(student)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="添加学生">
        <div className="space-y-4">
          <div>
            <label className="label">所属班级 *</label>
            <select className="input-field" value={form.class_id} onChange={e => setForm({ ...form, class_id: e.target.value })}>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">学生姓名 *</label>
            <input className="input-field" placeholder="请输入姓名" value={form.display_name} onChange={e => setForm({ ...form, display_name: e.target.value })} />
          </div>
          <div>
            <label className="label">学号（选填）</label>
            <input className="input-field" placeholder="如：2024001" value={form.student_no} onChange={e => setForm({ ...form, student_no: e.target.value })} />
          </div>
          <div>
            <label className="label">默认宠物</label>
            <div className="grid grid-cols-4 gap-2">
              {PET_TYPES.map(p => (
                <button key={p.type} type="button" onClick={() => setForm({ ...form, pet_type: p.type })}
                  className={`p-2.5 rounded-xl border-2 text-center transition-all ${form.pet_type === p.type ? 'border-brand-400 bg-brand-50' : 'border-gray-200'}`}>
                  <div className="text-xl mb-0.5">{p.emoji}</div>
                  <div className="text-xs text-gray-500 truncate">{p.name}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={() => setAddOpen(false)} className="btn-secondary flex-1">取消</button>
            <button onClick={handleAdd} className="btn-primary flex-1" disabled={saving || !form.display_name.trim()}>
              {saving ? '添加中...' : '添加学生'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="编辑学生信息">
        <div className="space-y-4">
          <div>
            <label className="label">学生姓名</label>
            <input className="input-field" value={form.display_name} onChange={e => setForm({ ...form, display_name: e.target.value })} />
          </div>
          <div>
            <label className="label">学号</label>
            <input className="input-field" value={form.student_no} onChange={e => setForm({ ...form, student_no: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={() => setEditTarget(null)} className="btn-secondary flex-1">取消</button>
            <button onClick={handleEdit} className="btn-primary flex-1" disabled={saving}>保存</button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget?.id)}
        title="删除学生"
        message={`确认删除学生「${deleteTarget?.display_name}」？该学生的所有积分记录和宠物数据会一并删除。`}
        confirmLabel="删除"
        danger
      />

      {pointsTarget && (
        <PointsModal
          student={pointsTarget}
          mode={pointsMode}
          onClose={() => setPointsTarget(null)}
          onDone={() => { setPointsTarget(null); load(); }}
        />
      )}
    </div>
  );
}
