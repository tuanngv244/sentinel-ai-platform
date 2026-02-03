import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Camera, CameraType, ConnectionStatus, RecordingState } from '../types';
import { cameraSystem } from '../services/CameraSystem';
import { useEvents } from './EventContext';

interface CameraContextType {
  cameras: Camera[];
  addCamera: (camera: Omit<Camera, 'id' | 'status' | 'thumbnailUrl' | 'recordingState'>) => void;
  deleteCamera: (id: string) => void;
  updateStatus: (id: string, status: ConnectionStatus) => void;
  toggleRecording: (id: string) => void;
  getCameraStream: (id: string) => MediaStream | null;
  retryConnection: (id: string) => Promise<void>;
}

const CameraContext = createContext<CameraContextType | undefined>(undefined);

export const CameraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { recentEvents } = useEvents(); // Trigger re-renders on events if needed
  
  const [cameras, setCameras] = useState<Camera[]>([
    {
      id: 'cam-1',
      name: 'Lobby Entrance',
      type: CameraType.RTSP,
      location: 'Building A, Ground Floor',
      status: ConnectionStatus.ONLINE,
      recordingState: RecordingState.IDLE,
      resolution: '1920x1080',
      fps: 30,
      thumbnailUrl: 'https://picsum.photos/id/15/800/450',
      connectionUrl: 'rtsp://192.168.1.10:554/stream1'
    },
    {
      id: 'cam-3',
      name: 'Local Demo Webcam',
      type: CameraType.LOCAL_DEVICE,
      location: 'Workstation',
      status: ConnectionStatus.CONNECTING,
      recordingState: RecordingState.IDLE,
      resolution: '1280x720',
      fps: 30,
      thumbnailUrl: '',
      deviceIndex: 0
    }
  ]);

  // Initialize System
  useEffect(() => {
    const activeCameraIds: string[] = [];

    cameras.forEach(cam => {
      activeCameraIds.push(cam.id);
      
      const adapter = cameraSystem.registerCamera(cam);
      adapter.connect()
        .then(() => {
          updateStatus(cam.id, ConnectionStatus.ONLINE);
        })
        .catch((err) => {
          // If the error is a Permission Denied (common on page load), don't log it as a critical console error
          if (!err.message.includes('Permission denied')) {
             console.error(`Failed to connect camera ${cam.name}:`, err);
          }
          updateStatus(cam.id, ConnectionStatus.ERROR);
        });
    });

    return () => {
      // Cleanup: Stop all cameras when component unmounts
      activeCameraIds.forEach(id => {
        cameraSystem.removeCamera(id);
      });
    };
  }, []); 

  const addCamera = (newCam: Omit<Camera, 'id' | 'status' | 'thumbnailUrl' | 'recordingState'>) => {
    const id = `cam-${Date.now()}`;
    const cam: Camera = {
      ...newCam,
      id,
      status: ConnectionStatus.CONNECTING,
      recordingState: RecordingState.IDLE,
      thumbnailUrl: `https://picsum.photos/seed/${Date.now()}/800/450`
    };
    
    setCameras(prev => [...prev, cam]);
    
    cameraSystem.registerCamera(cam).connect()
      .then(() => updateStatus(id, ConnectionStatus.ONLINE))
      .catch(() => updateStatus(id, ConnectionStatus.ERROR));
  };

  const deleteCamera = (id: string) => {
    cameraSystem.removeCamera(id);
    setCameras(prev => prev.filter(c => c.id !== id));
  };

  const updateStatus = (id: string, status: ConnectionStatus) => {
    setCameras(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const toggleRecording = async (id: string) => {
    const cam = cameras.find(c => c.id === id);
    if (!cam) return;

    const adapter = cameraSystem.getCamera(id);
    if (!adapter) return;

    if (cam.recordingState === RecordingState.IDLE) {
      adapter.startRecording();
      setCameras(prev => prev.map(c => c.id === id ? { ...c, recordingState: RecordingState.RECORDING } : c));
    } else if (cam.recordingState === RecordingState.RECORDING) {
      setCameras(prev => prev.map(c => c.id === id ? { ...c, recordingState: RecordingState.SAVING } : c));
      const blob = await adapter.stopRecording();
      
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recording-${id}-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
      }
      
      setCameras(prev => prev.map(c => c.id === id ? { ...c, recordingState: RecordingState.IDLE } : c));
    }
  };

  const getCameraStream = (id: string) => {
    return cameraSystem.getCamera(id)?.getStream() || null;
  };

  const retryConnection = async (id: string) => {
    const cam = cameras.find(c => c.id === id);
    if (!cam) return;

    updateStatus(id, ConnectionStatus.CONNECTING);
    try {
       // Ensure adapter exists
       let adapter = cameraSystem.getCamera(id);
       if (!adapter) {
         adapter = cameraSystem.registerCamera(cam);
       }
       await adapter.connect();
       updateStatus(id, ConnectionStatus.ONLINE);
    } catch (e) {
       console.error(`Retry connection failed for ${id}:`, e);
       updateStatus(id, ConnectionStatus.ERROR);
    }
  };

  return (
    <CameraContext.Provider value={{ cameras, addCamera, deleteCamera, updateStatus, toggleRecording, getCameraStream, retryConnection }}>
      {children}
    </CameraContext.Provider>
  );
};

export const useCameras = () => {
  const context = useContext(CameraContext);
  if (context === undefined) {
    throw new Error('useCameras must be used within a CameraProvider');
  }
  return context;
};