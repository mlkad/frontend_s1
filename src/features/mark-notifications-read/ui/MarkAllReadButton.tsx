import { CheckCheck } from 'lucide-react'
import { useAppDispatch } from '@/shared/lib/store'
import { Button } from '@/shared/ui'
import { markAllNotificationsRead } from '../model/markRead'

export function MarkAllReadButton({ disabled }: { disabled?: boolean }) {
  const dispatch = useAppDispatch()
  return (
    <Button variant="ghost" size="sm" icon={<CheckCheck size={15} />} disabled={disabled} onClick={() => void dispatch(markAllNotificationsRead())}>
      Mark all as read
    </Button>
  )
}
