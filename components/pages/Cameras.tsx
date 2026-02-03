import React, { useState, useRef, useEffect } from 'react';
import { useCameras } from '../../context/CameraContext';
import { Button } from '../ui/Button';
import { Plus, Settings, Trash2, Video, RefreshCw, X, Circle, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { CameraType, Camera, ConnectionStatus, RecordingState } from '../../types';

// Live Feed Component
const LiveFeed: React.FC<{ camera: Camera, onRetry: () => void }> = ({ camera, onRetry }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { getCameraStream } = useCameras();
  
  useEffect(() => {
    // Attach stream if available (Local Cameras)
    const stream = getCameraStream(camera.id);
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [camera, getCameraStream, camera.status]);

  if (camera.status === ConnectionStatus.ERROR) {
    return (
      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center space-y-3 p-6 text-center">
         <AlertTriangle size={32} className="text-red-500" />
         <div className="space-y-1">
           <h4 className="text-white font-bold text-sm">Connection Failed</h4>
           <p className="text-xs text-slate-500">Could not access camera feed.</p>
         </div>
         <Button size="sm" variant="secondary" onClick={onRetry} icon={RefreshCw}>
           Retry Connection
         </Button>
      </div>
    );
  }

  if (camera.status === ConnectionStatus.CONNECTING) {
    return (
      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center text-slate-500">
         <RefreshCw size={32} className="animate-spin mb-2" />
         <span className="text-xs">Connecting...</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black rounded-lg overflow-hidden group">
      {camera.type === CameraType.LOCAL_DEVICE ? (
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover transform scale-x-[-1]" 
        />
      ) : (
        // Simulated RTSP Stream
        <div className="w-full h-full relative">
            <img 
              src={camera.thumbnailUrl} 
              alt={camera.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
               <div className="text-white/50 text-4xl font-black tracking-widest uppercase rotate-[-15deg] border-4 border-white/50 p-4 rounded-xl">
                 RTSP SIMULATION
               </div>
            </div>
        </div>
      )}
      
      {/* Recording Indicator */}
      {camera.recordingState === RecordingState.RECORDING && (
        <div className="absolute top-3 left-3 flex items-center space-x-2 bg-red-600/90 text-white px-3 py-1 rounded-full animate-pulse z-10">
          <Circle size={10} fill="white" />
          <span className="text-xs font-bold uppercase tracking-wider">REC 00:00</span>
        </div>
      )}
      
      {/* Overlays */}
      <div className="absolute top-3 right-3 flex space-x-2">
        <span className={`px-2 py-1 rounded text-xs font-bold ${
          camera.status === ConnectionStatus.ONLINE ? 'bg-green-500/80 text-white' : 'bg-red-500/80 text-white'
        }`}>
          {camera.status}
        </span>
      </div>
    </div>
  );
};

const AddCameraModal: React.FC<{ onClose: () => void, onAdd: (c: any) => void }> = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState<{
    name: string;
    type: CameraType;
    location: string;
    connectionUrl: string;
    resolution: string;
    fps: number;
  }>({
    name: '',
    type: CameraType.RTSP,
    location: '',
    connectionUrl: '',
    resolution: '1920x1080',
    fps: 30
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <Card className="w-full max-w-lg bg-slate-900 border-slate-700">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white">Register New Camera</h3>
          <button onClick={onClose}><X className="text-slate-400 hover:text-white" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Camera Name</label>
            <input 
              required
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 outline-none"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              placeholder="e.g., North Gate"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Type</label>
                <select 
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white outline-none"
                  value={formData.type}
                  onChange={(e: any) => setFormData({...formData, type: e.target.value})}
                >
                  {Object.values(CameraType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Location</label>
                <input 
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white outline-none"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  placeholder="e.g., Entrance"
                />
             </div>
          </div>
          
          {formData.type !== CameraType.LOCAL_DEVICE && (
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Connection URL / IP</label>
              <input 
                required
                className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white font-mono text-sm outline-none"
                value={formData.connectionUrl}
                onChange={e => setFormData({...formData, connectionUrl: e.target.value})}
                placeholder={formData.type === CameraType.RTSP ? "rtsp://user:pass@ip:554/..." : "http://ip:80"}
              />
            </div>
          )}
          
          <div className="flex justify-end pt-4 space-x-3">
             <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
             <Button type="submit">Register Camera</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

const Cameras: React.FC = () => {
  const { cameras, addCamera, deleteCamera, toggleRecording, retryConnection } = useCameras();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-white">Live Monitoring</h2>
           <p className="text-slate-400 text-sm">Manage camera streams and AI configurations.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={Plus}>Add Camera</Button>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-2">
         {cameras.map(cam => (
           <Card key={cam.id} className="flex flex-col h-full" noPadding>
              <div className="aspect-video bg-black relative">
                 <LiveFeed camera={cam} onRetry={() => retryConnection(cam.id)} />
              </div>
              <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
                 <div>
                    <h3 className="font-bold text-white">{cam.name}</h3>
                    <div className="text-xs text-slate-500 flex items-center space-x-2">
                      <span>{cam.type}</span>
                      <span>•</span>
                      <span>{cam.resolution}</span>
                      <span>•</span>
                      <span>{cam.location}</span>
                    </div>
                 </div>
                 <div className="flex space-x-2">
                    <Button 
                      variant={cam.recordingState === RecordingState.RECORDING ? 'danger' : 'secondary'} 
                      size="sm" 
                      icon={Video} 
                      onClick={() => toggleRecording(cam.id)}
                      title={cam.recordingState === RecordingState.RECORDING ? "Stop Recording" : "Start Recording"}
                      disabled={cam.status !== ConnectionStatus.ONLINE}
                    />
                    <Button variant="secondary" size="sm" icon={Settings} />
                    <Button variant="ghost" size="sm" className="text-danger-500 hover:text-danger-400 hover:bg-danger-500/10" icon={Trash2} onClick={() => deleteCamera(cam.id)} />
                 </div>
              </div>
           </Card>
         ))}
      </div>

      {isModalOpen && (
        <AddCameraModal onClose={() => setIsModalOpen(false)} onAdd={addCamera} />
      )}
    </div>
  );
};

export default Cameras;