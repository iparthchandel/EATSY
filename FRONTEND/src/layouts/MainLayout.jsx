
import { Outlet } from 'react-router-dom';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';
import Chatbot from '../components/Chatbot';
import { useContext, useEffect } from 'react';
import { ThemeContext } from '../context/ThemeContext';

const MainLayout = () => {
  const { isDarkMode } = useContext(ThemeContext);
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 bg-background text-foreground ${isDarkMode ? 'dark' : ''}`}>
      <Navbar />
      <main className="flex-grow w-full animate-fade-in">
        <Outlet />
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
};

export default MainLayout;
