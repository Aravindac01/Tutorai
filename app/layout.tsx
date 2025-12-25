import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Visual AI Tutor',
  description: 'Learn through interactive visual challenges powered by AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-secondary-50">
        {children}
      </body>
    </html>
  );
}