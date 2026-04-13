import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Star, Minus } from 'lucide-react';
import { api } from '../../utils/api';
import { Modal, PageHeader } from '../../components/ui';
import { PetAvatar } from '../../components/pet/PetCard';
import { getPetConfig, BEHAVIOR_TAGS } from '../../utils/petConfig';
import PointsModal from '../../components/teacher/PointsModal';

export default function ClassDetailPage() {
  const { id } = useParams();
  const [cls, setCls] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pointsTarget, setPointsTarget] = useState(null);
  const [pointsMode, setPointsMode] = useState('add');

  const load = () => {
    api.getClass(id)
      .then(setCls)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const openPoints = (student, mode) => {
    setPointsTarget(student);
    setPointsMode(mode);
  };

  const handlePointsDone = () => {
    setPointsTarget(null);
    load();
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-gray-200 rounded-2xl" />
          <div className="grid grid-cols-3 gap-4">
            {Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-3xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!cls) return <div className="page-container text-gray-500">班级不存在</div>;

  return (
    <div className="page-container">
      <div className="mb-6">
        <Link to="/teacher/classes" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-700 text-sm mb-4 transition-colors">
          <ArrowLeft size={16} />返回班级列表
        </Link>
        <PageHeader
          title={cls.name}
          sub={`邀请码：${cls.invite_code} · ${cls.students?.length || 0} 名学生`}
          action={
            <Link to="/teacher/students" className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} />添加学生
            </Link>
          }
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: '学生人数', value: cls.students?.length || 0 },
          { label: '总积分', value: cls.students?.reduce((s, st) => s + st.points, 0) || 0 },
          { label: '平均积分', value: cls.students?.length ? Math.round(cls.students.reduce((s, st) => s + st.points, 0) / cls.students.length) : 0 },
        ].map((stat, i) => (
          <div key={i} className="card p-5 text-center">
            <div className="font-display text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Student cards */}
      {!cls.students?.length ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">👨‍🎓</div>
          <h3 className="font-semibold text-gray-700 mb-2">还没有学生</h3>
          <p className="text-gray-500 text-sm">
            分享邀请码 <strong>{cls.invite_code}</strong> 给学生，让他们自行加入
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cls.students.map((student, i) => {
            const petCfg = getPetConfig(student.pet_type);
            return (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="card p-5"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: petCfg.bg }}
                  >
                    {petCfg.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 truncate">{student.display_name}</div>
                    <div className="text-xs text-gray-400">
                      {student.student_no && `${student.student_no} · `}
                      {student.pet_name} Lv.{student.pet_level || 1}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900 text-lg">{student.points}</div>
                    <div className="text-xs text-gray-400">积分</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openPoints(student, 'add')}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-50 text-green-600 rounded-xl text-sm font-medium hover:bg-green-100 transition-colors"
                  >
                    <Plus size={14} />加分
                  </button>
                  <button
                    onClick={() => openPoints(student, 'deduct')}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
                  >
                    <Minus size={14} />扣分
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Points modal */}
      {pointsTarget && (
        <PointsModal
          student={pointsTarget}
          mode={pointsMode}
          onClose={() => setPointsTarget(null)}
          onDone={handlePointsDone}
        />
      )}
    </div>
  );
}
