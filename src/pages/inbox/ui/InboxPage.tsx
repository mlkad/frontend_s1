import { useDocumentTitle } from '@/shared/lib/hooks'
import { PageHeader } from '@/shared/ui'
import { NotificationFeed } from '@/widgets/notification-feed'

export default function InboxPage() {
  useDocumentTitle('Inbox')
  return (
    <>
      <PageHeader title="Inbox" subtitle="Updates about your tasks and projects." />
      <NotificationFeed />
    </>
  )
}
