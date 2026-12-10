import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { X } from 'lucide-react'
import { useAppDispatch } from '@/shared/lib/store'
import { IconButton } from '@/shared/ui'
import { NotificationIcon, selectToasts, toastDismissed, type Toast } from '@/entities/notification'
import './ToastStack.css'

const LIFETIME_MS = 4500

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch()
  useEffect(() => {
    const id = setTimeout(() => dispatch(toastDismissed(toast.id)), LIFETIME_MS)
    return () => clearTimeout(id)
  }, [dispatch, toast.id])

  return (
    <li className={`toast toast--${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>
      <NotificationIcon kind={toast.kind} />
      <div className="toast__body">
        <strong>{toast.title}</strong>
        {toast.message && <span>{toast.message}</span>}
      </div>
      <IconButton label="Dismiss" size="sm" onClick={() => dispatch(toastDismissed(toast.id))}>
        <X size={14} />
      </IconButton>
    </li>
  )
}

export function ToastStack() {
  const toasts = useSelector(selectToasts)
  return (
    <ol className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </ol>
  )
}
