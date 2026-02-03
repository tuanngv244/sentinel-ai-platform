import { Camera, CameraType, ConnectionStatus, DetectedEvent, PersonType, RecordingState } from '../types';

// --- ADAPTER INTERFACE ---
export interface ICameraAdapter {
  connect(): Promise<void>;
  disconnect(): void;
  getStream(): MediaStream | null;
  captureFrame(): string | null; // Returns Base64 image
  startRecording(): void;
  stopRecording(): Promise<Blob | null>;
}

// --- LOCAL CAMERA ADAPTER (REAL IMPLEMENTATION) ---
export class LocalCameraAdapter implements ICameraAdapter {
  private stream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  public videoElement: HTMLVideoElement; // Public for motion detector access
  private isDisposed = false;

  constructor(private deviceId?: string) {
    this.videoElement = document.createElement('video');
    this.videoElement.muted = true;
    this.videoElement.playsInline = true;
  }

  async connect(): Promise<void> {
    this.isDisposed = false;

    // 1. Check if API is supported
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
       console.warn("Local Camera Error: navigator.mediaDevices.getUserMedia is not supported in this environment.");
       throw new Error("Camera API not supported");
    }

    try {
      // 2. Define Constraints
      const videoConstraints: MediaTrackConstraints = {
        width: { ideal: 1280 },
        height: { ideal: 720 }
      };
      
      if (this.deviceId) {
        videoConstraints.deviceId = { exact: this.deviceId };
      }

      // 3. Attempt Connection
      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints
      });

      // 4. Handle Cleanup Race Condition
      if (this.isDisposed) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      this.stream = stream;
      this.videoElement.srcObject = this.stream;
      await this.videoElement.play();
    } catch (err: any) {
      // 5. Graceful Error Handling
      this.disconnect();
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
         console.warn("Local Camera Permission Denied: User blocked access or system policy restriction.");
         // Re-throw with specific message for UI to handle
         throw new Error("Permission denied"); 
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
         console.warn("Local Camera Not Found: No video input devices detected.");
         throw new Error("No camera device found");
      }
      
      console.error("Local Camera Connection Error:", err);
      throw err; 
    }
  }

  disconnect(): void {
    this.isDisposed = true;
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.videoElement.srcObject = null;
  }

  getStream(): MediaStream | null {
    return this.stream;
  }

  captureFrame(): string | null {
    if (!this.stream || this.videoElement.readyState < 2) return null;
    
    const canvas = document.createElement('canvas');
    canvas.width = this.videoElement.videoWidth;
    canvas.height = this.videoElement.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    
    ctx.drawImage(this.videoElement, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.8);
  }

  startRecording(): void {
    if (!this.stream) return;
    this.chunks = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') 
      ? 'video/webm;codecs=vp9' 
      : 'video/webm';
      
    this.mediaRecorder = new MediaRecorder(this.stream, { mimeType });
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    this.mediaRecorder.start();
  }

  async stopRecording(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'video/webm' });
        resolve(blob);
      };
      this.mediaRecorder.stop();
    });
  }
}

// --- VIRTUAL CAMERA ADAPTER (SIMULATION) ---
export class VirtualCameraAdapter implements ICameraAdapter {
  private interval: any;
  private isRecording = false;

  async connect(): Promise<void> {
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  disconnect(): void {}

  getStream(): MediaStream | null {
    return null;
  }

  captureFrame(): string | null {
    return `https://picsum.photos/seed/${Date.now()}/640/360`;
  }

  startRecording(): void {
    this.isRecording = true;
  }

  async stopRecording(): Promise<Blob | null> {
    this.isRecording = false;
    return null;
  }
}

// --- MOTION DETECTOR ENGINE ---
class MotionDetector {
  private prevFrame: Uint8ClampedArray | null = null;
  private canvas = document.createElement('canvas');
  private ctx = this.canvas.getContext('2d', { willReadFrequently: true });

  detect(video: HTMLVideoElement): number {
    if (!this.ctx || video.readyState < 2) return 0;
    
    const w = 64;
    const h = 36;
    this.canvas.width = w;
    this.canvas.height = h;

    this.ctx.drawImage(video, 0, 0, w, h);
    const frame = this.ctx.getImageData(0, 0, w, h).data;
    
    if (!this.prevFrame) {
      this.prevFrame = frame;
      return 0;
    }

    let diff = 0;
    for (let i = 0; i < frame.length; i += 4) {
      diff += Math.abs(frame[i+1] - this.prevFrame[i+1]);
    }
    
    this.prevFrame = frame;
    return diff / (w * h);
  }
}

// --- MAIN CONTROLLER ---
export class CameraSystem {
  private cameras: Map<string, ICameraAdapter> = new Map();
  private listeners: ((event: DetectedEvent) => void)[] = [];
  private motionDetectors: Map<string, MotionDetector> = new Map();
  private processingInterval: any;

  // Stability Logic
  private consecutiveDetections: Map<string, number> = new Map();
  private lastTriggered: Map<string, number> = new Map();
  private readonly COOLDOWN_MS = 8000; // 8 seconds cooldown per camera
  private readonly DETECTION_THRESHOLD = 3; // Frames of motion required before trigger

  constructor() {
    this.startProcessingLoop();
  }

  registerCamera(camera: Camera): ICameraAdapter {
    // If camera exists, disconnect it first to free resources
    if (this.cameras.has(camera.id)) {
      this.removeCamera(camera.id);
    }

    let adapter: ICameraAdapter;
    
    if (camera.type === CameraType.LOCAL_DEVICE) {
      adapter = new LocalCameraAdapter();
      this.motionDetectors.set(camera.id, new MotionDetector());
    } else {
      adapter = new VirtualCameraAdapter();
    }
    
    this.cameras.set(camera.id, adapter);
    this.consecutiveDetections.set(camera.id, 0);
    this.lastTriggered.set(camera.id, 0);
    
    return adapter;
  }

  getCamera(id: string) {
    return this.cameras.get(id);
  }

  removeCamera(id: string) {
    const cam = this.cameras.get(id);
    if (cam) {
      cam.disconnect();
      this.cameras.delete(id);
    }
    this.motionDetectors.delete(id);
    this.consecutiveDetections.delete(id);
    this.lastTriggered.delete(id);
  }

  onEvent(cb: (event: DetectedEvent) => void) {
    this.listeners.push(cb);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  private startProcessingLoop() {
    this.processingInterval = setInterval(() => {
      const now = Date.now();

      this.cameras.forEach((adapter, id) => {
        let motionScore = 0;

        // 1. Detect Motion
        if (adapter instanceof LocalCameraAdapter) {
          const detector = this.motionDetectors.get(id);
          const videoEl = adapter.videoElement;
          if (detector && videoEl) {
            motionScore = detector.detect(videoEl);
          }
        } else {
          // Virtual camera random motion
          motionScore = Math.random() > 0.95 ? 20 : 0;
        }

        // 2. Stability Logic (Multi-frame confirmation)
        const currentCount = this.consecutiveDetections.get(id) || 0;
        
        if (motionScore > 15) {
          this.consecutiveDetections.set(id, currentCount + 1);
        } else {
          this.consecutiveDetections.set(id, Math.max(0, currentCount - 1));
        }

        // 3. Trigger Event (Cooldown check)
        const lastTime = this.lastTriggered.get(id) || 0;
        
        if ((this.consecutiveDetections.get(id) || 0) >= this.DETECTION_THRESHOLD) {
          if (now - lastTime > this.COOLDOWN_MS) {
            this.triggerEvent(id, adapter instanceof LocalCameraAdapter);
            this.lastTriggered.set(id, now);
            this.consecutiveDetections.set(id, 0); // Reset after trigger
          }
        }
      });
    }, 200); // 5 FPS check
  }

  private triggerEvent(cameraId: string, isReal: boolean) {
    // Simulation Logic
    const isStranger = Math.random() > 0.3; // 70% chance of Stranger if motion detected
    
    const event: DetectedEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      cameraId,
      cameraName: 'Camera ' + cameraId.split('-')[1], 
      timestamp: new Date(),
      type: isStranger ? PersonType.STRANGER : PersonType.VALID,
      confidence: 0.85 + (Math.random() * 0.14),
      personName: isStranger ? undefined : 'Authorized Staff',
      snapshotUrl: isReal 
        ? this.cameras.get(cameraId)?.captureFrame() || '' 
        : `https://picsum.photos/seed/${Date.now()}/300/300`,
      isViewed: false
    };

    this.listeners.forEach(cb => cb(event));
  }
}

export const cameraSystem = new CameraSystem(); // Singleton export