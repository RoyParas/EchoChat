import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { Menu } from 'lucide-react';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

const MENU_BUTTON_CLASSES = "md:hidden fixed top-4 left-4 z-50 p-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 hover:bg-white dark:hover:bg-gray-800 transition-all duration-200 transform hover:scale-105";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('auto');

  const MenuButton = () => (
    <button
      onClick={() => setSidebarOpen(true)}
      className={`${MENU_BUTTON_CLASSES} ${
        sidebarOpen ? 'opacity-0 pointer-events-none' : 'opacity-100 delay-300'
      }`}
    >
      <Menu className="h-6 w-6 text-gray-700 dark:text-gray-300" />
    </button>
  );

  const LanguageSelector = () => (
    <div className="absolute top-4 right-4 z-40">
      <select
        value={selectedLanguage}
        onChange={(e) => setSelectedLanguage(e.target.value)}
        className="px-3 py-2 text-sm bg-white/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-md"
      >
        <option value="auto" disabled>Select Language</option>
        <option value="en-US">English</option>
        <option value="hi-IN">Hindi</option>
      </select>
    </div>
  );

  const Layout = ({ children, showLanguageSelector = false }) => (
    <ProtectedRoute>
      <div className="flex h-screen">
        <MenuButton />
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        <div className={`flex-1 ${showLanguageSelector ? 'flex flex-col' : ''}`}>
          {showLanguageSelector && <LanguageSelector />}
          {children}
        </div>
      </div>
    </ProtectedRoute>
  );

  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={<Layout><Dashboard /></Layout>} />
            <Route path="/chat/:chatId" element={
              <Layout showLanguageSelector>
                <Chat selectedLanguage={selectedLanguage} />
              </Layout>
            } />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;