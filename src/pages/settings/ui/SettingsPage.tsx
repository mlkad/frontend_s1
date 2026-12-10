import { useDocumentTitle } from '@/shared/lib/hooks'
import { PageHeader, Panel } from '@/shared/ui'
import { NetworkSimulationForm } from '@/features/configure-network'
import { ThemeSwitcher } from '@/features/toggle-theme'
import { ToastsSwitch } from '@/features/toggle-toasts'

export default function SettingsPage() {
  useDocumentTitle('Settings')
  return (
    <>
      <PageHeader title="Settings" subtitle="Saved in this browser." />
      <div className="settings">
        <Panel title="Appearance">
          <div className="settings__row">
            <div>
              <p className="field__label">Theme</p>
              <p className="field__hint">Dark theme is easier on the eyes in the evening.</p>
            </div>
            <ThemeSwitcher />
          </div>
        </Panel>
        <Panel title="Notifications">
          <ToastsSwitch />
        </Panel>
        <Panel title="Network simulation" hint="The app talks to a mock server. Slow it down or make it fail to see loading, error and rollback states.">
          <NetworkSimulationForm />
        </Panel>
      </div>
    </>
  )
}
