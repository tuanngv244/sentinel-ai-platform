import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DetectedEvent, PersonType } from '../types';
import { cameraSystem } from '../services/CameraSystem';

interface EventContextType {
  recentEvents: DetectedEvent[];
  unreadCount: number;
  markAllAsRead: () => void;
  // Alerting
  audioEnabled: boolean;
  toggleAudio: () => void;
  activeAlert: DetectedEvent | null;
  dismissAlert: () => void;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export const EventProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [recentEvents, setRecentEvents] = useState<DetectedEvent[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [activeAlert, setActiveAlert] = useState<DetectedEvent | null>(null);
  const [lastAlertTime, setLastAlertTime] = useState(0);

  // Simple Beep using Web Audio API to avoid external assets
  const playAlertSound = useCallback(() => {
    if (!audioEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      // Urgent "Ping-Ping" sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.1);

      // Second beep
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(880, ctx.currentTime);
        gain2.gain.setValueAtTime(0.1, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.1);
      }, 150);

    } catch (e) {
      console.error("Audio playback failed", e);
    }
  }, [audioEnabled]);

  useEffect(() => {
    const unsubscribe = cameraSystem.onEvent((newEvent) => {
      setRecentEvents(prev => [newEvent, ...prev].slice(0, 100));
      
      if (newEvent.type === PersonType.STRANGER) {
        setUnreadCount(prev => prev + 1);
        
        // Alert Logic with throttling (3 seconds cooldown for same alert type)
        const now = Date.now();
        if (now - lastAlertTime > 3000) {
          setActiveAlert(newEvent);
          playAlertSound();
          setLastAlertTime(now);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [lastAlertTime, playAlertSound]);

  const markAllAsRead = () => {
    setUnreadCount(0);
    setRecentEvents(prev => prev.map(e => ({ ...e, isViewed: true })));
  };

  const toggleAudio = () => setAudioEnabled(prev => !prev);
  const dismissAlert = () => setActiveAlert(null);

  return (
    <EventContext.Provider value={{ 
      recentEvents, 
      unreadCount, 
      markAllAsRead,
      audioEnabled,
      toggleAudio,
      activeAlert,
      dismissAlert
    }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};