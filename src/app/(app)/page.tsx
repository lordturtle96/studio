
import { redirect } from 'next/navigation'

// This page should not be accessed directly. Redirect to the main landing page.
export default function AppPage() {
  redirect('/')
}
