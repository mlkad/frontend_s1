import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/lib/store'
import { Switch } from '@/shared/ui'
import { preferencesChanged, selectToastsEnabled } from '@/entities/preference'

export function ToastsSwitch() {
  const dispatch = useAppDispatch()
  const enabled = useSelector(selectToastsEnabled)
  return (
    <Switch
      label="Pop-up alerts"
      description="Show a short alert in the corner when you create or finish a task. Errors are always shown."
      checked={enabled}
      onChange={(checked) => dispatch(preferencesChanged({ toastsEnabled: checked }))}
    />
  )
}
