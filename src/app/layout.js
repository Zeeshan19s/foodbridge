import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Providers from '@/components/Providers';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata = {
  title: 'FoodBridge — Smart Food Rescue Platform',
  description: 'FoodBridge connects food donors, NGOs, and volunteers to rescue surplus food and feed communities in need.',
  keywords: 'food donation, food rescue, NGO, volunteers, surplus food, food waste',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <Providers>
          <Navbar />
          <main className="app-shell">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
