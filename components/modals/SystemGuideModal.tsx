import React from 'react';
import { Card } from '../ui/Card';
import { X, Eye, ShieldCheck, Activity, BrainCircuit } from 'lucide-react';
import { Button } from '../ui/Button';

export const SystemGuideModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <Card className="w-full max-w-3xl bg-slate-900 border-slate-700 shadow-2xl overflow-hidden" noPadding>
        <div className="relative h-48 bg-gradient-to-r from-blue-900 to-slate-900 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          <div className="relative z-10 text-center">
            <div className="mx-auto w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primary-500/30">
              <BrainCircuit className="text-white" size={32} />
            </div>
            <h2 className="text-3xl font-bold text-white">Welcome to Sentinel AI</h2>
            <p className="text-blue-200">Next-Gen Autonomous Surveillance Platform</p>
          </div>
          <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
             <div className="flex items-start space-x-4">
                <div className="bg-slate-800 p-3 rounded-lg text-primary-400">
                  <Eye size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Continuous Monitoring</h3>
                  <p className="text-slate-400 text-sm mt-1">
                    The AI engine processes video streams at <strong>5-10 frames per second</strong>. 
                    It requires multiple consecutive frames to confirm an identity, ensuring high accuracy and low false positives.
                  </p>
                </div>
             </div>

             <div className="flex items-start space-x-4">
                <div className="bg-slate-800 p-3 rounded-lg text-green-400">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Identity Verification</h3>
                  <p className="text-slate-400 text-sm mt-1">
                    Authorized personnel are matched against stored biometric profiles. 
                    Detection confidence scores above <strong>80%</strong> are automatically marked valid.
                  </p>
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="flex items-start space-x-4">
                <div className="bg-slate-800 p-3 rounded-lg text-red-400">
                  <Activity size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Real-time Alerts</h3>
                  <p className="text-slate-400 text-sm mt-1">
                    Unrecognized persons trigger immediate visual and audio alarms. 
                    Alerts have a <strong>3-second cooldown</strong> to prevent notification fatigue during continuous tracking.
                  </p>
                </div>
             </div>
             
             <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 mt-2">
                <h4 className="font-bold text-white text-sm mb-2 uppercase tracking-wide">Optimization Tips</h4>
                <ul className="list-disc pl-4 text-xs text-slate-400 space-y-1">
                  <li>Ensure cameras are mounted at eye level (1.5m - 2m).</li>
                  <li>Avoid strong backlighting behind subjects.</li>
                  <li>Enroll users with neutral expressions and good lighting.</li>
                </ul>
             </div>
          </div>
        </div>

        <div className="p-6 bg-slate-950 border-t border-slate-800 flex justify-end">
           <Button size="lg" onClick={onClose}>Get Started</Button>
        </div>
      </Card>
    </div>
  );
};