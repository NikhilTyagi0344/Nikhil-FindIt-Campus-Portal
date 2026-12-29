import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Standard full-height page shell wrapping Navbar, active route content, and Footer.
 */
export default function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
