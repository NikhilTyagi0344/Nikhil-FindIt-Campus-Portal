import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Standard full-height page shell wrapping Navbar, main landmark, and Footer.
 */
export default function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
