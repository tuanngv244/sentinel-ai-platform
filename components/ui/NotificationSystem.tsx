import React, { useEffect } from 'react';
import { useEvents } from '../../context/EventContext';
import { X, ShieldAlert, Camera } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export const NotificationSystem: React.FC = () => {
  const { activeAlert, dismissAlert } = useEvents();
  const { setActiveTab } = useNavigation();

  useEffect(() => {
    if (activeAlert) {
      const timer = setTimeout(dismissAlert, 5000); // Auto dismiss after 5s
      return () => clearTimeout(timer);
    }
  }, [activeAlert, dismissAlert]);

  if (!activeAlert) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right fade-in duration-300">
      <div className="bg-slate-900 border-l-4 border-red-500 rounded-r-lg shadow-2xl p-4 w-96 flex items-start space-x-4 relative overflow-hidden">
        {/* Background Flash Effect */}
        <div className="absolute inset-0 bg-red-500/5 animate-pulse pointer-events-none"></div>

        <div className="bg-red-500/20 p-2 rounded-full flex-shrink-0">
          <ShieldAlert className="text-red-500" size={24} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider">Security Alert</h4>
            <button onClick={dismissAlert} className="text-slate-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
          
          <p className="text-slate-300 text-xs mt-1 mb-2">
            Unauthorized person detected on <strong>{activeAlert.cameraName}</strong>
          </p>

          <div className="flex space-x-3 mt-2">
            {activeAlert.snapshotUrl && (
              <img 
                src={activeAlert.snapshotUrl} 
                className="w-12 h-12 rounded object-cover border border-slate-700 bg-black" 
                alt="Suspect" 
              />
            )}
            <div className="flex-1 flex flex-col justify-end">
               <div className="text-[10px] text-slate-500 font-mono mb-2">
                 CONFIDENCE: {(activeAlert.confidence * 100).toFixed(1)}%
               </div>
               <button 
                 onClick={() => {
                   setActiveTab('logs');
                   dismissAlert();
                 }}
                 className="text-xs bg-red-600 hover:bg-red-500 text-white py-1 px-3 rounded font-medium transition-colors w-full text-center"
               >
                 View Incident
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};