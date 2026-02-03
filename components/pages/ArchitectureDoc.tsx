import React from 'react';
import { Card } from '../ui/Card';

const ArchitectureDoc: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">System Architecture Documentation</h2>
        <p className="text-slate-400">Technical specifications for the Sentinel AI Camera Platform.</p>
      </div>

      <Card className="prose prose-invert max-w-none p-8">
        <h3>1. High-Level Architecture</h3>
        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs whitespace-pre overflow-x-auto mb-6">
{`
[ Client Browsers ] <---> [ Load Balancer (Nginx) ]
                                   |
                                   v
                    [ API Gateway / Backend (FastAPI + Node.js) ]
                      /           |            \\
                     /            |             \\
           (REST API)       (WebSocket)      (Stream Ingestion)
                |                 |                 |
[ PostgreSQL ] -+                 |          [ Media Server (FFmpeg/GStreamer) ]
(Metadata)                        |                 |
                                  |          [ Shared Memory / Redis Queue ]
[ S3 / MinIO ] -------------------+                 |
(Video Storage)                                     v
                                          [ AI Inference Service (Python) ]
                                          (YOLOv8 + InsightFace + PyTorch)
`}
        </div>

        <h3>2. Unified Camera Adapter Pattern</h3>
        <p>
          To support RTSP, ONVIF, WebRTC, and Local inputs uniformly, we employ the 
          <strong> Adapter Design Pattern</strong> in the Python backend.
        </p>
        <pre className="bg-slate-950 p-4 rounded-lg text-sm text-blue-300 overflow-x-auto">
{`class CameraAdapter(ABC):
    @abstractmethod
    def connect(self): pass

    @abstractmethod
    def get_frame(self) -> np.ndarray: pass

    @abstractmethod
    def release(self): pass

class RTSPAdapter(CameraAdapter):
    def __init__(self, url):
        self.cap = cv2.VideoCapture(url)

    def get_frame(self):
        ret, frame = self.cap.read()
        return frame if ret else None

class LocalUSBAdapter(CameraAdapter):
    def __init__(self, device_index):
        self.cap = cv2.VideoCapture(device_index)
    ...
`}
        </pre>

        <h3>3. AI Pipeline</h3>
        <ol className="list-decimal pl-5 space-y-2">
          <li><strong>Ingestion:</strong> Frames are grabbed at 5-10 FPS (configurable) to save resources.</li>
          <li><strong>Person Detection:</strong> YOLOv8 Nano/Small model detects class `person`.</li>
          <li><strong>Face Extraction:</strong> If a person is detected, the bounding box is cropped.</li>
          <li><strong>Face Quality Check:</strong> Blur/Angle check using OpenCV.</li>
          <li><strong>Embedding Generation:</strong> InsightFace (ArcFace) generates a 512-d vector.</li>
          <li><strong>Vector Search:</strong> The vector is compared against the `authorized_users` embeddings in memory (FAISS) or DB (pgvector) using Cosine Similarity.</li>
          <li><strong>Decision:</strong>
            <ul className="list-disc pl-5 mt-1 text-slate-400">
              <li>Similarity &gt; 0.6 → <strong>VALID</strong></li>
              <li>Similarity &lt; 0.6 → <strong>STRANGER</strong></li>
            </ul>
          </li>
        </ol>

        <h3>4. Database Schema (PostgreSQL)</h3>
        <pre className="bg-slate-950 p-4 rounded-lg text-sm text-green-300 overflow-x-auto">
{`
CREATE TABLE cameras (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    connection_string TEXT,
    type VARCHAR(50),
    config JSONB
);

CREATE TABLE users (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    role VARCHAR(50),
    created_at TIMESTAMP
);

CREATE TABLE face_embeddings (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    vector VECTOR(512) -- Using pgvector extension
);

CREATE TABLE events (
    id UUID PRIMARY KEY,
    camera_id UUID REFERENCES cameras(id),
    timestamp TIMESTAMP,
    event_type VARCHAR(20), -- 'VALID', 'STRANGER'
    confidence FLOAT,
    snapshot_path TEXT
);
`}
        </pre>

        <h3>5. Scalability Strategy</h3>
        <ul className="list-disc pl-5 space-y-2">
            <li><strong>Decoupled AI Workers:</strong> The AI service scales independently of the Web API using a Redis Queue. If lag increases, auto-scale AI containers (Kubernetes).</li>
            <li><strong>Edge Processing:</strong> For large deployments, run the AI Adapter on an Edge Device (Jetson Nano/Orin) and send only metadata/events to the cloud.</li>
            <li><strong>Video Storage:</strong> Use HLS for playback and S3 Lifecycle policies to archive old footage to cheaper storage classes (Glacier).</li>
        </ul>
      </Card>
    </div>
  );
};

export default ArchitectureDoc;