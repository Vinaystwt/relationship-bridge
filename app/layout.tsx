import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Relationship Bridge — Powered by Lauki',
  description: 'Discover how any two builders are connected. Enter two GitHub usernames and watch the network reveal itself.',
  openGraph: {
    title: 'Relationship Bridge',
    description: 'Discover how any two builders are connected through Lauki\'s intelligence layer.',
    url: process.env.NEXT_PUBLIC_SITE_URL,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}