import { motion, AnimatePresence } from 'framer-motion'
import { formatCurrencyCompact } from '../../utils/formatters'

interface MilestoneToastProps {
  amount: number | null
  onDismiss: () => void
}

const MESSAGES: Record<number, string> = {
  100000: 'Six figures! Your future is looking bright.',
  500000: 'Half a million! Compound interest is doing its thing.',
  1000000: 'Your future self just became a millionaire!',
}

export function MilestoneToast({ amount, onDismiss }: MilestoneToastProps) {
  return (
    <AnimatePresence>
      {amount && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed bottom-6 right-6 bg-emerald-600 text-white rounded-xl shadow-xl px-6 py-4 max-w-sm z-50"
          onClick={onDismiss}
        >
          <p className="text-2xl font-bold mb-1">{formatCurrencyCompact(amount)}</p>
          <p className="text-sm opacity-90">{MESSAGES[amount] ?? 'A new milestone reached!'}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
