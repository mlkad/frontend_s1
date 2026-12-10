import { useSelector } from 'react-redux'
import { useDocumentTitle } from '@/shared/lib/hooks'
import { PageHeader, Panel } from '@/shared/ui'
import { selectUser } from '@/entities/session'
import { ProfileForm } from '@/features/edit-profile'

export default function ProfilePage() {
  useDocumentTitle('Profile')
  const user = useSelector(selectUser)
  if (!user) return null
  return (
    <>
      <PageHeader title="Profile" subtitle="How you appear to your team." />
      <Panel className="narrow">
        <ProfileForm key={user.id} user={user} />
      </Panel>
    </>
  )
}
