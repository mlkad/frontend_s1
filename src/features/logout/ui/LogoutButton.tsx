import { LogOut } from 'lucide-react'
import { useAppDispatch } from '@/shared/lib/store'
import { IconButton } from '@/shared/ui'
import { logout } from '../model/logout'

export function LogoutButton() {
  const dispatch = useAppDispatch()
  return (
    <IconButton label="Sign out" onClick={() => void dispatch(logout())}>
      <LogOut size={17} />
    </IconButton>
  )
}
