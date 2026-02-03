import React, { useState } from 'react';
import { LayoutDashboard, Cctv, Users, FileText, Film, Bell, Menu, X, BrainCircuit, Volume2, VolumeX, HelpCircle } from 'lucide-react';
import Dashboard from './components/pages/Dashboard';
import Cameras from './components/pages/Cameras';
import UsersPage from './components/pages/UsersPage';
import LogsPage from './components/pages/LogsPage';
import ArchivesPage from './components/pages/ArchivesPage';
import ArchitectureDoc from './components/pages/ArchitectureDoc';
import { EventProvider, useEvents } from './context/EventContext';
import { CameraProvider } from './context/CameraContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { NotificationSystem } from './components/ui/NotificationSystem';
import { SystemGuideModal } from './components/modals/SystemGuideModal';

const SidebarControls: React.FC = () => {
  const { audioEnabled, toggleAudio } = useEvents();
  const [showGuide, setShowGuide] = useState(false);

  return (
    <>
      <div className="p-4 border-t border-slate-800 space-y-2">
        <button 
          onClick={toggleAudio}
          className="flex items-center space-x-3 w-full px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          {audioEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          <span className="text-sm font-medium">{audioEnabled ? 'Audio Alerts On' : 'Audio Alerts Muted'}</span>
        </button>

        <button 
          onClick={() => setShowGuide(true)}
          className="flex items-center space-x-3 w-full px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          <HelpCircle size={20} />
          <span className="text-sm font-medium">System Guide</span>
        </button>
      </div>
      {showGuide && <SystemGuideModal onClose={() => setShowGuide(false)} />}
    </>
  );
};

const MainLayout: React.FC = () => {
  const { activeTab, setActiveTab } = useNavigation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NavItem = ({ id, label, icon: Icon }: { id: typeof activeTab, label: string, icon: React.ElementType }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg transition-colors duration-200 ${
        activeTab === id
          ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/20'
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-800 bg-slate-900/50 backdrop-blur-xl z-20">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <BrainCircuit className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Sentinel AI
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />
          <NavItem id="cameras" label="Live & Cameras" icon={Cctv} />
          <NavItem id="users" label="Authorized Users" icon={Users} />
          <NavItem id="logs" label="Logs & Alerts" icon={Bell} />
          <NavItem id="archive" label="Video Archive" icon={Film} />
          <div className="pt-4 mt-4 border-t border-slate-800">
            <div className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">System</div>
            <NavItem id="docs" label="Architecture Docs" icon={FileText} />
          </div>
        </nav>

        <SidebarControls />
        
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <div className="flex items-center space-x-3 bg-slate-800/50 p-3 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold">
              JS
            </div>
            <div>
              <div className="text-sm font-medium">John Smith</div>
              <div className="text-xs text-slate-500">System Admin</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <NotificationSystem />

        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900">
          <div className="flex items-center space-x-2">
            <BrainCircuit className="text-primary-500" size={24} />
            <span className="font-bold text-lg">Sentinel AI</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-400">
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="absolute inset-0 z-50 bg-slate-900 p-4 md:hidden">
            <div className="flex justify-end mb-4">
              <button onClick={() => setIsMobileMenuOpen(false)}><X /></button>
            </div>
            <nav className="space-y-2">
              <NavItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />
              <NavItem id="cameras" label="Live & Cameras" icon={Cctv} />
              <NavItem id="users" label="Authorized Users" icon={Users} />
              <NavItem id="logs" label="Logs & Alerts" icon={Bell} />
              <NavItem id="archive" label="Video Archive" icon={Film} />
              <NavItem id="docs" label="Architecture Docs" icon={FileText} />
            </nav>
          </div>
        )}

        {/* View Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'cameras' && <Cameras />}
          {activeTab === 'users' && <UsersPage />}
          {activeTab === 'logs' && <LogsPage />}
          {activeTab === 'archive' && <ArchivesPage />}
          {activeTab === 'docs' && <ArchitectureDoc />}
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <NavigationProvider>
      <EventProvider>
        <CameraProvider>
          <MainLayout />
        </CameraProvider>
      </EventProvider>
    </NavigationProvider>
  );
};

export default App;