
import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import ChatAssistant from './components/ChatAssistant';
import Community from './components/Community';
import Alerts from './components/Alerts';
import DischargeMap from './components/DischargeMap';
import { MOCK_SENSORS, MOCK_INCIDENTS } from './constants';
import { LayoutDashboard, Map as MapIcon, Users, Bell, Bot, Droplet, Moon, Sun } from 'lucide-react';

// Sidebar Navigation Component
const SidebarItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none' 
        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
    }`}
  >
    <div className={`${active ? 'text-white' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`}>
      {icon}
    </div>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Initialize dark mode from localStorage or default to false
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });

  // Apply dark mode class to html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="flex h-screen bg-[#F2F2F7] dark:bg-gray-950 overflow-hidden transition-colors duration-300">
      
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 hidden md:flex flex-col p-6 justify-between z-20 transition-colors duration-300">
        <div>
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-none">
              <Droplet className="text-white" size={24} />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white text-lg tracking-tight leading-tight">Yamuna<br/><span className="text-blue-600">Guard AI</span></h1>
            </div>
          </div>

          <nav className="space-y-2">
            <SidebarItem 
              icon={<LayoutDashboard size={20}/>} 
              label="Command Center" 
              active={currentView === 'dashboard'} 
              onClick={() => setCurrentView('dashboard')}
            />
            <SidebarItem 
              icon={<MapIcon size={20}/>} 
              label="Discharge Map" 
              active={currentView === 'map'} 
              onClick={() => setCurrentView('map')}
            />
            <SidebarItem 
              icon={<Users size={20}/>} 
              label="Community" 
              active={currentView === 'community'} 
              onClick={() => setCurrentView('community')}
            />
            <SidebarItem 
              icon={<Bell size={20}/>} 
              label="Alerts" 
              active={currentView === 'alerts'} 
              onClick={() => setCurrentView('alerts')}
            />
          </nav>
        </div>

        <div className="space-y-4">
           {/* Theme Toggle */}
           <button 
             onClick={toggleTheme}
             className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
           >
             <span className="text-sm font-medium flex items-center gap-2">
               {isDarkMode ? <Moon size={16} /> : <Sun size={16} />}
               {isDarkMode ? 'Dark Mode' : 'Light Mode'}
             </span>
             <div className={`w-10 h-5 rounded-full relative transition-colors ${isDarkMode ? 'bg-blue-600' : 'bg-gray-300'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300 ${isDarkMode ? 'left-6' : 'left-1'}`}></div>
             </div>
           </button>

           <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                 <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                 </div>
                 <div>
                   <p className="text-xs font-bold text-gray-900 dark:text-gray-100">System Status</p>
                   <p className="text-[10px] text-gray-500 dark:text-gray-400">All sensors active</p>
                 </div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <div className="max-w-7xl mx-auto px-6 py-8 md:px-8 md:py-10 h-full">
          {currentView === 'dashboard' && <Dashboard onNavigate={setCurrentView} />}
          {currentView === 'community' && <Community />}
          {currentView === 'alerts' && <Alerts />}
          {currentView === 'map' && <DischargeMap />}
        </div>
      </main>

      {/* Chat Floating Button */}
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-gray-900 dark:bg-blue-600 hover:scale-105 transition-transform text-white rounded-full shadow-2xl flex items-center justify-center z-50"
      >
        <Bot size={28} />
      </button>

      {/* Chat Interface */}
      {isChatOpen && (
        <ChatAssistant 
          sensors={MOCK_SENSORS} 
          incidents={MOCK_INCIDENTS} 
          onClose={() => setIsChatOpen(false)} 
        />
      )}

      {/* Mobile Overlay for background dimming when necessary */}
      {isChatOpen && <div className="fixed inset-0 bg-black/20 z-40 md:hidden" onClick={() => setIsChatOpen(false)} />}

    </div>
  );
};

export default App;
