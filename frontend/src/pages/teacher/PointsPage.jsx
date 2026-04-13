import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Search } from 'lucide-react';
import { api } from '../../utils/api';
import { PageHeader, EmptyState } from '../../components/ui';
import { getPetConfig } from '../../utils/petConfig';
import PointsModal from '../../components/teacher/PointsModal';

export default function PointsPage() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [search, setSearch] = useState('');
  const [pointsTarget, setPointsTarget] = useState(null);
  const [pointsMode, setPointsMode] = useState('add');

  const loadStudents = async () => {
    const [s, c] = await Promise.all([api.getStudents(), api.getClasses()]);
    setStudents(s);
    setClasses(c);
    setLoading(false);
  };

  const loadLogs = async (studentId) => {
    if (!studentId) return;
    setLogsLoading(true);
    const logs = await api.getPointLogs(studentId);
    setLogs(logs);
    setLogsLoading(false);
  };

  useEffect(() => { loadStudents(); }, []);
  useEffect(() => { if (selectedStudent) loadLogs(selectedStudent.id); }, [selectedStudent]);

  const filteredStudents = students.filter(s => {
    const matchSearch = !search || s.display_name.includes(search) || s.student_no?.includes(search);
    const matchClass = !selectedClass || s.class_id === parseInt(selectedClass);
    return matchSearch && matchClass;
  });

  const formatDate = (dt) => new Date(dt).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="page-container">
      <PageHeader title="积分管理" sub="查看和调整学生积分" />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Student list */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input-field pl-9 py-2.5 text-sm" placeholder="搜索学生" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="input-field py-2.5 text-sm w-32" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">全部班级</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="space-y-2">{Array(6).fill(0).map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
          ) : filteredStudents.length === 0 ? (
            <EmptyState emoji="👤" title="没有学生" desc="调整筛选条件" />
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {filteredStudents.map(student => {
                const pet = getPetConfig(student.pet_type);
                const isSelected = selectedStudent?.id === student.id;
                return (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all duration-150 flex items-center gap-3 ${
                      isSelected ? 'border-brand-400 bg-brand-50' : 'border-gray-100 bg-white hover:border-gray-200'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: pet.bg }}>
                      {pet.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 text-sm truncate">{student.display_name}</div>
                      <div className="text-xs text-gray-400">{student.class_name}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-bold text-gray-900">{student.points}</div>
                      <div className="text-xs text-gray-400">分</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Logs panel */}
        <div className="lg:col-span-3">
          {!selectedStudent ? (
            <div className="card flex items-center justify-center h-96">
              <div className="text-center text-gray-400">
                <div className="text-4xl mb-3">👈</div>
                <p className="text-sm">选择左侧学生查看积分记录</p>
              </div>
            </div>
          ) : (
            <div className="card p-5">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{selectedStudent.display_name}</h3>
                  <p className="text-sm text-gray-500">当前积分：<span className="font-bold text-gray-900">{selectedStudent.points}</span></p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setPointsTarget(selectedStudent); setPointsMode('add'); }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-600 rounded-xl text-sm font-medium hover:bg-green-100 transition-colors"
                  >
                    <Plus size={14} />加分
                  </button>
                  <button
                    onClick={() => { setPointsTarget(selectedStudent); setPointsMode('deduct'); }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
                  >
                    <Minus size={14} />扣分
                  </button>
                </div>
              </div>

              {logsLoading ? (
                <div className="space-y-2">{Array(5).fill(0).map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />)}</div>
              ) : logs.length === 0 ? (
                <EmptyState emoji="📋" title="暂无积分记录" desc="给该学生加减分后将在这里显示" />
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {logs.map((log, i) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        log.type === 'add' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {log.type === 'add' ? <Plus size={14} className="text-green-500" /> : <Minus size={14} className="text-red-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-gray-800 truncate">
                          {log.behavior_tag && <span className="badge-blue mr-1.5">{log.behavior_tag}</span>}
                          {log.reason}
                        </div>
                        <div className="text-xs text-gray-400">{formatDate(log.created_at)}</div>
                      </div>
                      <div className={`font-bold text-sm flex-shrink-0 ${log.type === 'add' ? 'text-green-500' : 'text-red-400'}`}>
                        {log.type === 'add' ? '+' : ''}{log.delta}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {pointsTarget && (
        <PointsModal
          student={pointsTarget}
          mode={pointsMode}
          onClose={() => setPointsTarget(null)}
          onDone={() => {
            setPointsTarget(null);
            const updatedSelected = { ...selectedStudent };
            loadStudents();
            if (selectedStudent) loadLogs(selectedStudent.id);
          }}
        />
      )}
    </div>
  );
}
