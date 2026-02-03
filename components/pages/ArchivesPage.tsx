import React from 'react';
import { Card } from '../ui/Card';
import { PlayCircle, Download } from 'lucide-react';

const ArchivesPage: React.FC = () => {
  const archives = [
    { id: 1, date: '2023-10-25 14:00', cam: 'Main Entrance', size: '1.2 GB', duration: '1h 00m' },
    { id: 2, date: '2023-10-25 13:00', cam: 'Main Entrance', size: '1.1 GB', duration: '1h 00m' },
    { id: 3, date: '2023-10-25 12:00', cam: 'Main Entrance', size: '1.2 GB', duration: '1h 00m' },
    { id: 4, date: '2023-10-25 14:00', cam: 'Parking Lot', size: '850 MB', duration: '1h 00m' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Video Archive</h2>
        <p className="text-slate-400 text-sm">Access recorded footage stored in S3/Local Storage.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {archives.map((vid) => (
          <Card key={vid.id} className="group cursor-pointer hover:border-primary-500/50 transition-all" noPadding>
            <div className="aspect-video bg-slate-900 relative overflow-hidden">
               <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                 <PlayCircle size={48} className="text-white drop-shadow-lg" />
               </div>
               <img src={`https://picsum.photos/seed/${vid.id}/400/225`} alt="Thumbnail" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
               <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1 rounded">
                 {vid.duration}
               </div>
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                   <h4 className="font-bold text-slate-200">{vid.cam}</h4>
                   <p className="text-xs text-slate-500">{vid.date}</p>
                </div>
                <button className="text-slate-500 hover:text-white">
                  <Download size={16} />
                </button>
              </div>
              <div className="text-xs text-slate-600 font-mono">{vid.size} • MP4</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ArchivesPage;