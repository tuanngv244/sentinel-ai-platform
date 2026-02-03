import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, Check, RefreshCw, Camera as CameraIcon, ScanFace, BrainCircuit, AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface FaceEnrollmentModalProps {
  userName?: string;
  onClose: () => void;
  onSave: (img: string, metadata: any) => void;
}

export const FaceEnrollmentModal: React.FC<FaceEnrollmentModalProps> = ({ userName, onClose, onSave }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [step, setStep] = useState<'camera' | 'analyzing' | 'review'>('camera');
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  // AI Simulation State
  const [aiData, setAiData] = useState({
    quality: 0,
    gender: 'Analyzing...',
    age: 'Analyzing...',
    angle: 'Frontal',
  });
  const [customNotes, setCustomNotes] = useState('');
  const [distinguishingFeatures, setDistinguishingFeatures] = useState('');

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not available in this browser context.");
      }
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (err: any) {
      console.error("Camera access denied or failed", err);
      setCameraError("Camera unavailable. Please check permissions or hardware connection.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const capture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const img = canvas.toDataURL('image/jpeg');
      setCapturedImage(img);
      setStep('analyzing');
      
      // Simulate AI Analysis
      setTimeout(() => {
        setAiData({
          quality: Math.floor(Math.random() * (99 - 85) + 85),
          gender: Math.random() > 0.5 ? 'Male' : 'Female',
          age: `${Math.floor(Math.random() * 15) + 25}-${Math.floor(Math.random() * 10) + 40}`,
          angle: 'Frontal (0°)'
        });
        setStep('review');
      }, 2000);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setStep('camera');
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onSave(capturedImage, {
        genderEstimate: aiData.gender,
        ageRangeEstimate: aiData.age,
        faceQualityScore: aiData.quality,
        identifyingFeatures: distinguishingFeatures,
        notes: customNotes
      });
      onClose();
    }
  };

  const handleSkip = () => {
    // Generate placeholder if skipping from modal
    const name = userName || 'User';
    const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=334155&color=ffffff&bold=true`;
    onSave(placeholder, { notes: 'Biometric enrollment skipped from camera modal.' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <Card className="w-full max-w-4xl bg-slate-900 border-slate-700 overflow-hidden flex flex-col md:flex-row" noPadding>
        
        {/* Left Side: Image/Camera */}
        <div className="md:w-1/2 bg-black relative aspect-[4/3] md:aspect-auto flex flex-col items-center justify-center">
          {step === 'camera' && !cameraError && (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline
                className="w-full h-full object-cover transform scale-x-[-1]" 
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="w-48 h-64 border-2 border-white/30 rounded-[50%] mb-4"></div>
                <div className="bg-black/60 px-4 py-2 rounded text-white text-xs text-center">
                  <p>Position face within oval</p>
                  <p className="text-slate-400">Ensure good lighting</p>
                </div>
              </div>
            </>
          )}

          {step === 'camera' && cameraError && (
             <div className="p-8 text-center space-y-4">
               <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto">
                 <CameraIcon size={32} className="opacity-50" />
               </div>
               <h3 className="text-lg font-bold text-white">Camera Error</h3>
               <p className="text-sm text-slate-400">{cameraError}</p>
               <Button variant="secondary" size="sm" onClick={startCamera}>Retry Connection</Button>
             </div>
          )}

          {step === 'analyzing' && capturedImage && (
             <div className="relative w-full h-full">
                <img src={capturedImage} className="w-full h-full object-cover opacity-50" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                   <ScanFace size={48} className="text-primary-500 animate-pulse mb-4" />
                   <div className="text-primary-400 font-mono text-sm">Extracting facial embeddings...</div>
                </div>
                <div className="absolute top-0 left-0 w-full h-1 bg-primary-600 animate-linear-progress"></div>
             </div>
          )}

          {step === 'review' && capturedImage && (
             <div className="relative w-full h-full">
               <img src={capturedImage} className="w-full h-full object-cover" />
               <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-slate-900/90 backdrop-blur border border-slate-700 p-3 rounded-lg flex items-center justify-between">
                     <div>
                       <div className="text-xs text-slate-400 uppercase font-bold">Quality Score</div>
                       <div className={`text-xl font-bold ${aiData.quality > 80 ? 'text-green-500' : 'text-yellow-500'}`}>
                         {aiData.quality}/100
                       </div>
                     </div>
                     <CheckCircleIcon check={aiData.quality > 80} />
                  </div>
               </div>
             </div>
          )}
        </div>

        {/* Right Side: Controls & Form */}
        <div className="md:w-1/2 p-6 flex flex-col bg-slate-900 border-l border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-white flex items-center">
              <BrainCircuit className="mr-2 text-primary-500" size={20} /> 
              {step === 'review' ? 'Biometric Profile' : 'Face Enrollment'}
            </h3>
            <button onClick={onClose}><X className="text-slate-400 hover:text-white" /></button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {step === 'camera' && (
              <div className="space-y-6">
                 <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                    <h4 className="text-sm font-bold text-white mb-2 flex items-center">
                      <AlertCircle size={14} className="mr-2 text-primary-400"/> Guidelines
                    </h4>
                    <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4">
                      <li>Remove hats, masks, or dark glasses.</li>
                      <li>Face the camera directly (frontal view).</li>
                      <li>Avoid strong backlighting.</li>
                      <li>Neutral expression works best.</li>
                    </ul>
                 </div>
              </div>
            )}

            {step === 'review' && (
              <div className="space-y-6 animate-in slide-in-from-right duration-300">
                 {/* AI Attributes */}
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800 p-3 rounded border border-slate-700">
                       <div className="text-[10px] text-slate-500 uppercase font-bold">Est. Gender</div>
                       <div className="text-white font-medium">{aiData.gender}</div>
                    </div>
                    <div className="bg-slate-800 p-3 rounded border border-slate-700">
                       <div className="text-[10px] text-slate-500 uppercase font-bold">Est. Age</div>
                       <div className="text-white font-medium">{aiData.age}</div>
                    </div>
                 </div>

                 {/* Manual Input */}
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Distinguishing Features</label>
                    <input 
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-primary-500"
                      placeholder="e.g. Scar on left cheek, Glasses"
                      value={distinguishingFeatures}
                      onChange={e => setDistinguishingFeatures(e.target.value)}
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Internal Notes</label>
                    <textarea 
                      className="w-full h-20 bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white text-sm outline-none focus:border-primary-500 resize-none"
                      placeholder="Additional remarks..."
                      value={customNotes}
                      onChange={e => setCustomNotes(e.target.value)}
                    />
                 </div>
              </div>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-slate-800">
             {step === 'camera' && (
                <div className="flex flex-col space-y-3">
                   <Button disabled={!!cameraError} onClick={capture} className="w-full py-3" icon={CameraIcon}>Capture Face</Button>
                   <button 
                     onClick={handleSkip}
                     className="text-xs text-slate-500 hover:text-slate-300 flex items-center justify-center space-x-1 py-2"
                   >
                     <span>Skip biometric enrollment</span>
                     <ArrowRight size={12} />
                   </button>
                </div>
             )}
             {step === 'analyzing' && (
                <Button disabled className="w-full py-3 opacity-50 cursor-not-allowed">Processing...</Button>
             )}
             {step === 'review' && (
                <div className="flex space-x-3">
                  <Button variant="secondary" onClick={handleRetake} className="flex-1" icon={RefreshCw}>Retake</Button>
                  <Button variant="primary" onClick={handleConfirm} className="flex-1" icon={Check}>Confirm Profile</Button>
                </div>
             )}
          </div>
        </div>
      </Card>
    </div>
  );
};

const CheckCircleIcon = ({ check }: { check: boolean }) => (
  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${check ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
     {check ? <Check size={16} /> : <AlertCircle size={16} />}
  </div>
);