import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/lib/store'
import { Switch } from '@/shared/ui'
import { preferencesChanged, selectToastsEnabled } from '@/entities/preferences'

export function ToastsSwitch() {
  const dispatch = useAppDispatch()
  const enabled = useSelector(selectToastsEnabled)
  return (
    <Switch
      label="Pop-up alerts"
      description="Show a short alert in the corner when a task is created, completed or a request fails. Everything still goes to the inbox."
      checked={enabled}
      onChange={(checked) => dispatch(preferencesChanged({ toastsEnabled: checked }))}
    />
  )
}
