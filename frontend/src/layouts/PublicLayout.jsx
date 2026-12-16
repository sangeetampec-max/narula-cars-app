import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import WhatsAppFloatingButton from '../components/WhatsAppFloatingButton';
import IntroTransition from '../components/IntroTransition';
import ShortlistDrawer from '../components/ShortlistDrawer';

export default function PublicLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Private keyboard shortcut (Ctrl+Shift+O or Cmd+Shift+O) for owners/staff to jump to /owner/login
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        navigate('/owner/login');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-neutral-900">
      <IntroTransition />
      <Navbar />
      <main key={pathname} className="animate-page-enter flex-1">
        <Outlet />
      </main>
      <Footer />
      <ShortlistDrawer />
      <WhatsAppFloatingButton />
    </div>
  );
}
