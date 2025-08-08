
import { redirect } from 'next/navigation'

// This page is no longer the main entry point, redirect to the chat interface.
export default function AppPage() {
  redirect('/character')
}

    