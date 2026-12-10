import { Link } from 'react-router-dom'
import { EmptyState } from '@/shared/ui'

export default function NotFoundPage() {
  return <EmptyState title="This page doesn't exist" hint="Check the address or go back to the overview." action={<Link className="link" to="/">Go to overview</Link>} />
}
