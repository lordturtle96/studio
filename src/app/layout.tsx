import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FoundryFlow',
  description: 'Tri-Agent AI Orchestrator',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
