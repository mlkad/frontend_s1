import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/lib/store'
import { Button, Field } from '@/shared/ui'
import { preferencesChanged, selectPreferences } from '@/entities/preferences'

export function NetworkSimulationForm() {
  const dispatch = useAppDispatch()
  const { latencyMs, failureRate } = useSelector(selectPreferences)
  const failurePct = Math.round(failureRate * 100)

  return (
    <div className="stack">
      <Field label={`Response delay: ${latencyMs} ms`} hint="How long the mock server takes to answer each request">
        <input
          className="range"
          type="range"
          min={0}
          max={2500}
          step={100}
          value={latencyMs}
          onChange={(e) => dispatch(preferencesChanged({ latencyMs: Number(e.target.value) }))}
        />
      </Field>
      <Field label={`Failed requests: ${failurePct}%`} hint="Share of requests that return a server error, to see error states and rollbacks">
        <input
          className="range"
          type="range"
          min={0}
          max={100}
          step={10}
          value={failurePct}
          onChange={(e) => dispatch(preferencesChanged({ failureRate: Number(e.target.value) / 100 }))}
        />
      </Field>
      <div className="form-actions">
        <Button variant="secondary" size="sm" onClick={() => dispatch(preferencesChanged({ latencyMs: 600, failureRate: 0 }))}>
          Reset to defaults
        </Button>
      </div>
    </div>
  )
}
