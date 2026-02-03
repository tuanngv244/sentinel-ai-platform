import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Plus, User, Search, Upload, Save, X, UserX } from 'lucide-react';
import { FaceEnrollmentModal } from '../modals/FaceEnrollmentModal';
import { AuthorizedUser } from '../../types';

const UsersPage: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  
  // Registration Form State
  const [newUser, setNewUser] = useState<Partial<AuthorizedUser>>({
    name: '',
    role: '',
    employeeId: '',
    department: '',
    notes: ''
  });

  const [users, setUsers] = useState<AuthorizedUser[]>([
    { id: '1', name: 'Alice Chen', role: 'Sr. Engineer', department: 'Engineering', employeeId: 'E-102', lastSeen: new Date(), img: 'https://picsum.photos/id/64/100/100', faceEmbeddingsCount: 1, avatarUrl: 'https://picsum.photos/id/64/100/100', assignedCameras: [], genderEstimate: 'Female', ageRangeEstimate: '25-30' },
    { id: '2', name: 'Bob Smith', role: 'Head of Security', department: 'Security', employeeId: 'S-001', lastSeen: new Date(Date.now() - 3600000), img: 'https://picsum.photos/id/65/100/100', faceEmbeddingsCount: 1, avatarUrl: 'https://picsum.photos/id/65/100/100', assignedCameras: [], genderEstimate: 'Male', ageRangeEstimate: '40-50' },
  ] as any); 

  // Unified function to save user, whether via scan or manual entry
  const finalizeRegistration = (imgBase64: string, metadata: any = {}) => {
    const userToSave: AuthorizedUser = {
      id: `user-${Date.now()}`,
      name: newUser.name || 'Unknown',
      role: newUser.role || 'Staff',
      department: newUser.department || 'General',
      employeeId: newUser.employeeId,
      notes: newUser.notes ? (newUser.notes + (metadata.notes ? '\n' + metadata.notes : '')) : (metadata.notes || ''),
      faceEmbeddingsCount: metadata.faceQualityScore ? 1 : 0, // 0 implies no biometrics
      lastSeen: null,
      avatarUrl: imgBase64,
      assignedCameras: [],
      // Extended Metadata (Optional)
      genderEstimate: metadata.genderEstimate,
      ageRangeEstimate: metadata.ageRangeEstimate,
      faceQualityScore: metadata.faceQualityScore,
      identifyingFeatures: metadata.identifyingFeatures
    };
    
    setUsers([userToSave, ...users]);
    setIsScannerOpen(false);
    setIsFormOpen(false);
    setNewUser({ name: '', role: '', employeeId: '', department: '', notes: '' });
  };

  const handleScanComplete = (img: string, meta: any) => finalizeRegistration(img, meta);

  const handleSkipScan = () => {
    if (!newUser.name) return;
    // Generate a determinisic placeholder avatar
    const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(newUser.name)}&background=334155&color=ffffff&bold=true`;
    finalizeRegistration(placeholder, { notes: 'Biometric enrollment skipped manually.' });
  };

  const startRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name) return;
    setIsScannerOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Authorized Personnel</h2>
          <p className="text-slate-400 text-sm">Manage whitelist for facial recognition access.</p>
        </div>
        {!isFormOpen && (
          <Button icon={Plus} onClick={() => setIsFormOpen(true)}>Register New User</Button>
        )}
      </div>

      {/* Registration Form */}
      {isFormOpen && (
        <Card className="border-primary-500/50 relative overflow-visible">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">New User Registration</h3>
            <button onClick={() => setIsFormOpen(false)}><X className="text-slate-400 hover:text-white" /></button>
          </div>
          
          <form onSubmit={startRegistration} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name *</label>
                <input 
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-primary-500 transition-colors"
                  placeholder="e.g. John Doe"
                  value={newUser.name}
                  onChange={e => setNewUser({...newUser, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Employee ID</label>
                <input 
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-primary-500 transition-colors"
                  placeholder="e.g. EMP-1234"
                  value={newUser.employeeId}
                  onChange={e => setNewUser({...newUser, employeeId: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role / Title</label>
                  <input 
                    className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-primary-500 transition-colors"
                    placeholder="e.g. Manager"
                    value={newUser.role}
                    onChange={e => setNewUser({...newUser, role: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Department</label>
                  <input 
                    className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-primary-500 transition-colors"
                    placeholder="e.g. IT"
                    value={newUser.department}
                    onChange={e => setNewUser({...newUser, department: e.target.value})}
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-4 flex flex-col">
               <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Notes</label>
                <textarea 
                  className="w-full h-32 bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-primary-500 transition-colors resize-none"
                  placeholder="Access level, shift details, etc."
                  value={newUser.notes}
                  onChange={e => setNewUser({...newUser, notes: e.target.value})}
                />
               </div>
               <div className="flex-1 flex items-end justify-end space-x-3">
                 <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                 
                 {/* Skip Button */}
                 <Button 
                    type="button" 
                    variant="secondary" 
                    icon={UserX} 
                    onClick={handleSkipScan}
                    disabled={!newUser.name}
                    title={!newUser.name ? "Enter name first" : "Create user without face data"}
                 >
                   Skip Scan
                 </Button>

                 <Button type="submit" icon={User} disabled={!newUser.name}>Next: Scan Face</Button>
               </div>
            </div>
          </form>
        </Card>
      )}

      {/* Search & List */}
      <div className="flex space-x-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            placeholder="Search users..." 
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>
        <Button variant="secondary" icon={Upload}>Batch Upload</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {users.map(user => (
          <Card key={user.id} className="flex flex-col items-center text-center p-6 hover:border-primary-500/50 transition-colors relative group">
            <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-slate-700 group-hover:border-primary-500 transition-colors bg-slate-800">
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            </div>
            <h3 className="text-lg font-bold text-white">{user.name}</h3>
            <div className="text-xs font-semibold px-2 py-1 bg-slate-800 rounded-full text-primary-400 mb-2">{user.role}</div>
            <div className="text-sm text-slate-500 mb-1">{user.department}</div>
            
            {/* Extended Metadata Display */}
            {(user.genderEstimate || user.ageRangeEstimate) ? (
              <div className="flex gap-2 mb-2 text-[10px] text-slate-500 bg-slate-900/50 px-2 py-1 rounded">
                {user.genderEstimate && <span>{user.genderEstimate}</span>}
                {user.ageRangeEstimate && <span>• {user.ageRangeEstimate}</span>}
              </div>
            ) : (
                <div className="h-6 mb-2"></div> 
            )}

            {user.lastSeen ? (
                <div className="text-xs text-slate-600 mb-4">Last seen: {new Date(user.lastSeen).toLocaleTimeString()}</div>
            ) : (
                <div className="text-xs text-slate-700 mb-4 italic">Never seen</div>
            )}
            
            <div className="w-full flex space-x-2 mt-auto">
              <Button variant="secondary" size="sm" className="flex-1">Profile</Button>
              <Button variant="secondary" size="sm" className="flex-1">History</Button>
            </div>
          </Card>
        ))}
      </div>

      {isScannerOpen && (
        <FaceEnrollmentModal 
          userName={newUser.name}
          onClose={() => setIsScannerOpen(false)} 
          onSave={handleScanComplete} 
        />
      )}
    </div>
  );
};

export default UsersPage;