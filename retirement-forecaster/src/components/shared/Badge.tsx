import { motion } from 'framer-motion'

interface BadgeProps {
  name: string
  description: string
  earned: boolean
}

export function Badge({ name, description, earned }: BadgeProps) {
  return (
    <motion.div
      initial={earned ? { scale: 0 } : false}
      animate={earned ? { scale: 1 } : {}}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
        earned
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-gray-50 border-gray-200 text-gray-400'
      }`}
    >
      <span className="text-lg">{earned ? '&#9733;' : '&#9734;'}</span>
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs opacity-75">{description}</p>
      </div>
    </motion.div>
  )
}
