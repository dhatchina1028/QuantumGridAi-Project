import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'
import { Toast as ToastType } from '../../hooks/useToast'

interface ToastContainerProps {
  toasts: ToastType[]
  onRemove: (id: string) => void
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
}

const colors = {
  success: 'border-accent-500 text-accent-500',
  error: 'border-red-500 text-red-500',
  info: 'border-primary-500 text-primary-500',
}

export default function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map(toast => {
          const Icon = icons[toast.type]
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              className={`glass-card flex items-center gap-3 px-4 py-3 min-w-[300px] border-l-4 ${colors[toast.type]}`}
            >
              <Icon size={20} />
              <span className="flex-1 text-sm theme-text-primary">{toast.message}</span>
              <button onClick={() => onRemove(toast.id)} className="theme-text-secondary hover:theme-text-primary transition-colors">
                <X size={16} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
