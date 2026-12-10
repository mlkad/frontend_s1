import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useDocumentTitle } from '@/shared/lib/hooks'
import { PageHeader } from '@/shared/ui'
import { selectUser } from '@/entities/session'
import { DashboardOverview } from '@/widgets/dashboard-overview'

function greeting(hour: number) {
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function OverviewPage() {
  useDocumentTitle('Overview')
  const user = useSelector(selectUser)
  const [now] = useState(() => new Date())
  const firstName = user?.name.split(' ')[0] ?? ''
  return (
    <>
      <PageHeader
        title={`${greeting(now.getHours())}, ${firstName}`}
        subtitle={now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
      />
      <DashboardOverview />
    </>
  )
}
