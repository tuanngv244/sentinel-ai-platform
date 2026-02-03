export enum CameraType {
  RTSP = 'RTSP',
  ONVIF = 'ONVIF',
  WEBRTC = 'WEBRTC',
  VENDOR_API = 'VENDOR_API',
  LOCAL_DEVICE = 'LOCAL_DEVICE'
}

export enum ConnectionStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  CONNECTING = 'CONNECTING',
  ERROR = 'ERROR'
}

export enum RecordingState {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  SAVING = 'SAVING'
}

export interface Camera {
  id: string;
  name: string;
  type: CameraType;
  connectionUrl?: string;
  deviceIndex?: number; // For local cameras
  location: string;
  status: ConnectionStatus;
  recordingState: RecordingState;
  resolution: string;
  fps: number;
  thumbnailUrl: string;
  lastEvent?: Date;
}

export enum PersonType {
  VALID = 'VALID',
  STRANGER = 'STRANGER'
}

export interface DetectedEvent {
  id: string;
  cameraId: string;
  cameraName: string;
  timestamp: Date;
  type: PersonType;
  confidence: number;
  personName?: string;
  personId?: string;
  snapshotUrl: string;
  isViewed: boolean;
  videoClipUrl?: string; // Link to recorded clip
}

export interface AuthorizedUser {
  id: string;
  name: string;
  role: string;
  employeeId?: string;
  department: string;
  faceEmbeddingsCount: number;
  lastSeen: Date | null;
  avatarUrl: string;
  assignedCameras: string[];
  
  // Extended Metadata
  notes?: string;
  genderEstimate?: string;
  ageRangeEstimate?: string;
  faceQualityScore?: number; // 0-100
  identifyingFeatures?: string;
}

export interface SystemConfig {
  aiConfidenceThreshold: number;
  motionSensitivity: number;
  recordingDuration: number; // Seconds
  isArmed: boolean;
}