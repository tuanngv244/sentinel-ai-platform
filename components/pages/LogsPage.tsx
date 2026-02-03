import React, { useState, useMemo } from 'react';
import { useEvents } from '../../context/EventContext';
import { Card } from '../ui/Card';
import { PersonType, DetectedEvent } from '../../types';
import { Filter, Download, Calendar, Search, Eye, X } from 'lucide-react';
import { Button } from '../ui/Button';

const LogsPage: React.FC = () => {
  const { recentEvents } = useEvents();
  const [filterType, setFilterType] = useState<'ALL' | 'STRANGER' | 'VALID'>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<DetectedEvent | null>(null);

  // Default Filter: Show events from today (or all if none today for demo purposes)
  const filteredEvents = useMemo(() => {
    let events = recentEvents;
    if (filterType !== 'ALL') {
      events = events.filter(e => e.type === filterType);
    }
    return events;
  }, [recentEvents, filterType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Security Event Logs</h2>
          <p className="text-slate-400 text-sm">Real-time audit trail of all detections.</p>
        </div>
        <div className="flex flex-wrap gap-2">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
             <input className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-sm text-white focus:ring-1 focus:ring-primary-500 outline-none" placeholder="Search logs..." />
           </div>
           <select 
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white outline-none"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
           >
             <option value="ALL">All Events</option>
             <option value="STRANGER">Strangers Only</option>
             <option value="VALID">Authorized Only</option>
           </select>
           <Button variant="secondary" size="sm" icon={Download}>Export</Button>
        </div>
      </div>

      <Card noPadding className="overflow-hidden">
        <div className="overflow-x-auto max-h-[calc(100vh-250px)]">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900 text-slate-200 uppercase font-bold text-xs sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 bg-slate-900">Time</th>
                <th className="px-6 py-4 bg-slate-900">Camera</th>
                <th className="px-6 py-4 bg-slate-900">Classification</th>
                <th className="px-6 py-4 bg-slate-900">Identity</th>
                <th className="px-6 py-4 bg-slate-900">Confidence</th>
                <th className="px-6 py-4 bg-slate-900">Snapshot</th>
                <th className="px-6 py-4 bg-slate-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredEvents.map((event) => (
                <tr key={event.id} className="hover:bg-slate-800/50 transition-colors group">
                  <td className="px-6 py-4 font-mono text-slate-300">
                    {new Date(event.timestamp).toLocaleTimeString()}
                    <div className="text-xs text-slate-600">{new Date(event.timestamp).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 font-medium text-white">{event.cameraName}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      event.type === PersonType.STRANGER 
                        ? 'bg-red-500/10 text-red-500 border-red-500/20' 
                        : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                    }`}>
                      {event.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-white">
                    {event.personName || <span className="text-slate-500 italic">Unidentified</span>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${event.confidence > 0.9 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                          style={{ width: `${event.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs">{(event.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <img src={event.snapshotUrl} alt="Snapshot" className="w-10 h-10 rounded object-cover border border-slate-700 group-hover:scale-150 transition-transform origin-left z-0 relative group-hover:z-10" />
                  </td>
                  <td className="px-6 py-4">
                    <Button variant="ghost" size="sm" icon={Eye} onClick={() => setSelectedEvent(event)}>View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredEvents.length === 0 && (
            <div className="p-12 text-center text-slate-500">
              <div className="mb-2">No logs found matching your criteria.</div>
              <Button variant="ghost" size="sm" onClick={() => setFilterType('ALL')}>Clear Filters</Button>
            </div>
          )}
        </div>
      </Card>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-2xl bg-slate-900 border-slate-700 shadow-2xl" noPadding>
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900 rounded-t-xl">
               <h3 className="font-bold text-white text-lg">Event Details</h3>
               <button onClick={() => setSelectedEvent(null)} className="p-1 hover:bg-slate-800 rounded"><X className="text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2">
               <div className="p-6 bg-black flex items-center justify-center">
                  <img src={selectedEvent.snapshotUrl} className="max-w-full max-h-[300px] object-contain rounded border border-slate-800" />
               </div>
               <div className="p-6 space-y-4">
                  <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Event ID</label>
                    <div className="font-mono text-sm text-slate-300">{selectedEvent.id}</div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Timestamp</label>
                    <div className="text-white">{new Date(selectedEvent.timestamp).toLocaleString()}</div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Location</label>
                    <div className="text-white">{selectedEvent.cameraName}</div>
                  </div>
                  <div className="pt-4 border-t border-slate-800">
                    <label className="text-xs text-slate-500 uppercase font-bold">Detected Person</label>
                    <div className="text-xl font-bold text-white mt-1">{selectedEvent.personName || 'Unknown Person'}</div>
                    <div className={`inline-block mt-2 px-3 py-1 rounded text-xs font-bold ${
                      selectedEvent.type === 'STRANGER' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
                    }`}>
                      {selectedEvent.type}
                    </div>
                  </div>
               </div>
            </div>
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end space-x-3 rounded-b-xl">
               <Button variant="secondary" onClick={() => setSelectedEvent(null)}>Close</Button>
               <Button variant="primary">Mark as Reviewed</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default LogsPage;