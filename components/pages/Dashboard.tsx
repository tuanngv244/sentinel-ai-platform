import React, { useMemo } from 'react';
import { useEvents } from '../../context/EventContext';
import { useCameras } from '../../context/CameraContext';
import { useNavigation } from '../../context/NavigationContext';
import { ShieldAlert, Users, Activity, HardDrive, CheckCircle, Video } from 'lucide-react';
import { Card } from '../ui/Card';
import { PersonType, ConnectionStatus } from '../../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const Dashboard: React.FC = () => {
  const { recentEvents } = useEvents();
  const { cameras } = useCameras();
  const { setActiveTab } = useNavigation();

  // --- Statistics Calculation ---
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEvents = recentEvents.filter(e => new Date(e.timestamp) >= today);
    const onlineCameras = cameras.filter(c => c.status === ConnectionStatus.ONLINE).length;
    
    return {
      totalCameras: cameras.length,
      onlineCameras,
      offlineCameras: cameras.length - onlineCameras,
      strangersToday: todayEvents.filter(e => e.type === PersonType.STRANGER).length,
      authorizedToday: todayEvents.filter(e => e.type === PersonType.VALID).length,
      totalEventsToday: todayEvents.length,
    };
  }, [recentEvents, cameras]);

  const chartData = [
    { time: '00:00', visitors: 12, threats: 0 },
    { time: '04:00', visitors: 5, threats: 1 },
    { time: '08:00', visitors: 45, threats: 2 },
    { time: '12:00', visitors: 120, threats: 5 },
    { time: '16:00', visitors: 85, threats: 3 },
    { time: '20:00', visitors: 30, threats: 1 },
    { time: '23:59', visitors: 15, threats: 0 },
  ];

  const StatCard = ({ label, value, subLabel, icon: Icon, color, onClick }: any) => (
    <div onClick={onClick} className="cursor-pointer transition-transform hover:scale-[1.02]">
      <Card className="flex items-center p-6 space-x-4 h-full border-l-4" style={{ borderLeftColor: color.hex }}>
        <div className={`p-3 rounded-lg bg-opacity-10 ${color.bg}`}>
          <Icon className={color.text} size={28} />
        </div>
        <div>
          <div className="text-sm text-slate-400 font-medium uppercase tracking-wide">{label}</div>
          <div className="text-3xl font-bold text-slate-100">{value}</div>
          {subLabel && <div className="text-xs text-slate-500 mt-1">{subLabel}</div>}
        </div>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Security Command Center</h2>
          <p className="text-slate-400 text-sm">Real-time surveillance & AI analytics overview.</p>
        </div>
        <div className="text-xs text-slate-500">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="System Health" 
          value={`${stats.onlineCameras}/${stats.totalCameras}`}
          subLabel="Cameras Online"
          icon={Activity} 
          color={{ bg: 'bg-emerald-500', text: 'text-emerald-500', hex: '#10b981' }} 
          onClick={() => setActiveTab('cameras')}
        />
        <StatCard 
          label="Threats Today" 
          value={stats.strangersToday} 
          subLabel="Unauthorized Detections"
          icon={ShieldAlert} 
          color={{ bg: 'bg-danger-500', text: 'text-danger-500', hex: '#ef4444' }} 
          onClick={() => setActiveTab('logs')}
        />
        <StatCard 
          label="Access Granted" 
          value={stats.authorizedToday} 
          subLabel="Authorized Personnel"
          icon={CheckCircle} 
          color={{ bg: 'bg-primary-500', text: 'text-primary-500', hex: '#3b82f6' }} 
          onClick={() => setActiveTab('logs')}
        />
        <StatCard 
          label="Storage" 
          value="85%" 
          subLabel="4.2 TB / 5.0 TB Used"
          icon={HardDrive} 
          color={{ bg: 'bg-purple-500', text: 'text-purple-500', hex: '#a855f7' }} 
          onClick={() => setActiveTab('archive')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-white">Detection Trends (24h)</h3>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                  />
                  <Area type="monotone" dataKey="visitors" stroke="#3b82f6" fillOpacity={1} fill="url(#colorVisitors)" />
                  <Area type="monotone" dataKey="threats" stroke="#ef4444" fillOpacity={1} fill="url(#colorThreats)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold text-white">Recent Security Alerts</h3>
               <button onClick={() => setActiveTab('logs')} className="text-xs text-primary-400 hover:text-primary-300 uppercase font-bold tracking-wider">View Log</button>
             </div>
             <div className="space-y-1">
               {recentEvents
                 .filter(e => e.type === PersonType.STRANGER)
                 .slice(0, 4)
                 .map(evt => (
                 <div key={evt.id} className="flex items-center space-x-4 p-3 hover:bg-slate-800/50 rounded-lg transition-colors border-b border-slate-800/50 last:border-0">
                   <div className="relative">
                      <img src={evt.snapshotUrl} alt="Alert" className="w-16 h-10 rounded bg-slate-800 object-cover" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-slate-900"></div>
                   </div>
                   <div className="flex-1">
                     <div className="flex justify-between">
                        <span className="text-sm font-bold text-danger-500">Stranger Detected</span>
                        <span className="text-xs text-slate-500">{new Date(evt.timestamp).toLocaleTimeString()}</span>
                     </div>
                     <div className="text-xs text-slate-400 mt-0.5">Camera: {evt.cameraName} • Confidence: {(evt.confidence * 100).toFixed(0)}%</div>
                   </div>
                 </div>
               ))}
               {recentEvents.filter(e => e.type === PersonType.STRANGER).length === 0 && (
                 <div className="text-sm text-slate-500 text-center py-6">System Secure. No active threats.</div>
               )}
             </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
           <Card>
              <h3 className="text-lg font-semibold text-white mb-4">Live Feeds</h3>
              <div className="space-y-4">
               {cameras.slice(0, 3).map(cam => (
                 <div key={cam.id} className="relative group rounded-lg overflow-hidden border border-slate-800 aspect-video bg-slate-900">
                    {cam.type === 'LOCAL_DEVICE' ? (
                       <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-500">
                         <Video size={32} className="mb-2 opacity-50" />
                         <span className="text-xs">Local Device Active</span>
                       </div>
                    ) : (
                      <img src={cam.thumbnailUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt={cam.name} />
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-white font-medium">{cam.name}</span>
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      </div>
                    </div>
                 </div>
               ))}
               <button onClick={() => setActiveTab('cameras')} className="w-full py-2 text-center text-sm text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-lg transition-colors">
                 View All Cameras
               </button>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;