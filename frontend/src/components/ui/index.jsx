import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';

// ─── Loading skeleton ─────────────────────────────────────────────────────────
export function Skeleton({ className = '' }) {
  return <div className={`shimmer rounded-2xl ${className}`} />;
}

// ─── Stat card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, icon, color = 'bg-brand-50 text-brand-500' }) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
      <div className="font-display text-3xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`relative card p-6 w-full ${maxWidth} z-10 shadow-float`}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-xl text-gray-900">{title}</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl p-1.5 transition-colors">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ─── Confirm dialog ───────────────────────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = '确认', danger = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
      <div className="flex items-start gap-3 mb-6">
        {danger && <AlertTriangle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />}
        <p className="text-gray-600 text-sm leading-relaxed">{message}</p>
      </div>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose} className="btn-secondary py-2 px-5 text-sm">取消</button>
        <button
          onClick={() => { onConfirm(); onClose(); }}
          className={danger ? 'btn-danger py-2 px-5 text-sm' : 'btn-primary py-2 px-5 text-sm'}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
export function EmptyState({ emoji = '📭', title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4">{emoji}</div>
      <h3 className="font-display font-semibold text-gray-800 text-lg mb-2">{title}</h3>
      {desc && <p className="text-gray-500 text-sm max-w-xs mb-6">{desc}</p>}
      {action}
    </div>
  );
}

// ─── Toast notification ───────────────────────────────────────────────────────
export function Toast({ message, type = 'success', visible }) {
  const colors = {
    success: 'bg-gray-900 text-white',
    error: 'bg-red-500 text-white',
    info: 'bg-brand-500 text-white',
  };
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className={`fixed bottom-28 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl text-sm font-medium shadow-float ${colors[type]}`}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Page header ──────────────────────────────────────────────────────────────
export function PageHeader({ title, sub, action }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-gray-900">{title}</h1>
        {sub && <p className="text-gray-500 mt-1">{sub}</p>}
      </div>
      {action && <div className="flex-shrink-0 ml-4">{action}</div>}
    </div>
  );
}

// ─── Rank badge ───────────────────────────────────────────────────────────────
export function RankBadge({ rank }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>;
  if (rank === 2) return <span className="text-2xl">🥈</span>;
  if (rank === 3) return <span className="text-2xl">🥉</span>;
  return <span className="text-sm font-bold text-gray-400 w-8 text-center">#{rank}</span>;
}
