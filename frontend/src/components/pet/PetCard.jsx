import { motion } from 'framer-motion';
import { getPetConfig, getLevelStage, MOOD_CONFIG, PET_TYPES } from '../../utils/petConfig';

export function PetAvatar({ petType, size = 'md', animate = true }) {
  const pet = getPetConfig(petType);
  const sizes = { sm: 'text-3xl', md: 'text-5xl', lg: 'text-7xl', xl: 'text-8xl' };
  return (
    <div
      className={`${sizes[size]} inline-block ${animate ? 'animate-float' : ''}`}
      style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))' }}
    >
      {pet.emoji}
    </div>
  );
}

export function PetCard({ pet, compact = false }) {
  const config = getPetConfig(pet?.pet_type);
  const stage = getLevelStage(pet?.pet_level || pet?.level || 1);
  const mood = MOOD_CONFIG[pet?.mood] || MOOD_CONFIG.normal;

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-2xl" style={{ background: config.bg }}>
        <span className="text-3xl">{config.emoji}</span>
        <div>
          <div className="text-xs font-medium text-gray-700">{pet?.pet_name || config.name}</div>
          <div className="text-xs text-gray-500">Lv.{pet?.pet_level || pet?.level || 1} · {mood.emoji} {mood.label}</div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
      <div className="w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: config.bg }}>
        <PetAvatar petType={pet?.pet_type} size="lg" />
      </div>
      <div className="text-lg font-display font-bold text-gray-900 mb-1">{pet?.pet_name || config.name}</div>
      <div className="flex items-center justify-center gap-2 mb-4">
        <span className="badge text-xs font-semibold" style={{ background: stage.color + '20', color: stage.color }}>
          {stage.label}
        </span>
        <span className="text-sm text-gray-500">Lv.{pet?.pet_level || pet?.level || 1}</span>
      </div>
      <div className="text-sm text-gray-500">{mood.emoji} {mood.label}</div>
    </motion.div>
  );
}

export function PetTypeSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {PET_TYPES.map(pet => (
        <button
          key={pet.type}
          type="button"
          onClick={() => onChange(pet.type)}
          className={`p-3 rounded-2xl border-2 text-center transition-all duration-150 ${
            value === pet.type ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="text-2xl mb-1">{pet.emoji}</div>
          <div className="text-xs text-gray-600 truncate">{pet.name}</div>
        </button>
      ))}
    </div>
  );
}
