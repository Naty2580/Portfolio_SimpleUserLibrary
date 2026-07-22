import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import DynamicForm from '../components/DynamicForm';
import { LogOut, Database, Users, Activity } from 'lucide-react';

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const [schema, setSchema] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [profileData, setProfileData] = useState(user?.profile || {});
  const [newField, setNewField] = useState({ name: '', label: '', type: 'text', is_public: true });
  const [stats, setStats] = useState(null);

  

  const fetchData = async () => {
    const headers = { 'Authorization': `Bearer ${token}` };
    
    const [schRes, usrRes] = await Promise.all([
      fetch('http://localhost:3000/api/schema', { headers }),
      fetch('http://localhost:3000/api/users', { headers })
    ]);
    
    setSchema(await schRes.json());
    setAllUsers(await usrRes.json());

    if (user.role === 'ADMIN') {
      const statRes = await fetch('http://localhost:3000/api/analytics', { headers });
      setStats(await statRes.json());
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const saveProfile = async () => {
    await fetch('http://localhost:3000/api/users/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ profile_data: profileData })
    });
    alert('Matrix Updated.');
  };

  const addSchemaField = async () => {
    await fetch('http://localhost:3000/api/schema', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newField)
    });
    fetchData(); // Reload
  };

  return (
    <div className="min-h-screen bg-matrix-bg p-[1px]">
      
      {/* Top Navigation Grid */}
      <div className="perfect-grid grid-cols-12 mb-[1px]">
        <div className="col-span-12 md:col-span-3 perfect-panel flex items-center justify-between">
          <span className="font-bold tracking-widest">SYS.IDENTITY</span>
          <span className="text-xs border px-2 border-matrix-acid text-matrix-acid">{user.role}</span>
        </div>
        <div className="col-span-12 md:col-span-7 perfect-panel text-xs text-matrix-text/40 flex items-center">
          ID: {user.id} | AUTH: VERIFIED | SECURE CONNECTION
        </div>
        <div className="col-span-12 md:col-span-2 perfect-panel flex items-center justify-center cursor-pointer hover:bg-matrix-red hover:text-white transition-colors" onClick={logout}>
          <LogOut size={16} className="mr-2"/> TERMINATE
        </div>
      </div>

      <div className="perfect-grid grid-cols-1 lg:grid-cols-12 gap-[1px]">
        
        {/* Left Column: Own Profile Edit */}
        <div className="lg:col-span-8 flex flex-col gap-[1px] bg-matrix-line">
          <div className="perfect-panel">
            <h2 className="text-2xl font-bold uppercase mb-2">Self_Modification</h2>
            <p className="text-xs text-matrix-text/50">Edit your dynamic schema attributes below.</p>
          </div>
          
          {/* Inject Dynamic Form */}
          <DynamicForm schema={schema} data={profileData} onChange={setProfileData} />

          <div className="perfect-panel flex justify-end">
            <button onClick={saveProfile} className="perfect-btn bg-matrix-acid text-black border-matrix-acid">
              COMMIT CHANGES
            </button>
          </div>

          {/* Directory Viewer */}
          <div className="perfect-panel mt-[1px]">
            <h2 className="text-2xl font-bold uppercase mb-6 flex items-center"><Users className="mr-3"/> Global Directory</h2>
            <div className="perfect-grid grid-cols-1 md:grid-cols-2">
              {allUsers.map(u => (
                <div key={u.id} className="perfect-panel hover:border-matrix-acid border border-transparent transition-all">
                  <div className="text-xs text-matrix-text/50 mb-2 font-mono">UID: {u.id.substring(0,8)}</div>
                  <div className="text-lg font-bold mb-4">{u.profile_data.full_name || u.email}</div>
                  <div className="space-y-2">
                    {Object.keys(u.profile_data).filter(k => k !== 'full_name').map(key => (
                      <div key={key} className="flex justify-between text-xs border-b border-matrix-line pb-1">
                        <span className="uppercase text-matrix-text/60">{key.replace('_', ' ')}:</span>
                        <span className="text-matrix-acid">{u.profile_data[key].toString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Admin Panel (Only shows for admins) */}
        {user.role === 'ADMIN' && (
          <div className="lg:col-span-4 flex flex-col gap-[1px] bg-matrix-line">
            
            <div className="perfect-panel bg-matrix-acid text-black">
              <h2 className="text-xl font-bold uppercase flex items-center"><Activity className="mr-2"/> System Diagnostics</h2>
            </div>

            {stats && (
              <div className="perfect-grid grid-cols-2">
                <div className="perfect-panel text-center">
                  <div className="text-4xl font-bold text-matrix-text">{stats.total}</div>
                  <div className="text-[10px] text-matrix-text/50 mt-2 uppercase">Total Nodes</div>
                </div>
                <div className="perfect-panel text-center">
                  <div className="text-4xl font-bold text-matrix-red">{stats.filled_profiles}</div>
                  <div className="text-[10px] text-matrix-text/50 mt-2 uppercase">Active Profiles</div>
                </div>
              </div>
            )}

            <div className="perfect-panel mt-[1px]">
              <h2 className="text-lg font-bold uppercase mb-4 flex items-center"><Database className="mr-2"/> Schema Architect</h2>
              <p className="text-xs text-matrix-text/50 mb-6">Inject new dynamic columns into the global matrix.</p>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Field Label (e.g. Job Title)" 
                  className="perfect-input"
                  value={newField.label}
                  onChange={e => setNewField({...newField, label: e.target.value, name: e.target.value})}
                />
                <select 
                  className="perfect-input appearance-none"
                  value={newField.type}
                  onChange={e => setNewField({...newField, type: e.target.value})}
                >
                  <option value="text">STRING [TEXT]</option>
                  <option value="number">INT [NUMBER]</option>
                  <option value="boolean">BOOL [TOGGLE]</option>
                  <option value="url">URI [LINK]</option>
                </select>
                
                <button 
                  onClick={() => setNewField({...newField, is_public: !newField.is_public})}
                  className={`perfect-input text-left ${newField.is_public ? 'bg-matrix-bg text-white' : 'bg-matrix-red text-white border-matrix-red'}`}
                >
                  {newField.is_public ? 'VISIBILITY: PUBLIC' : 'VISIBILITY: PRIVATE (STEALTH)'}
                </button>

                <button onClick={addSchemaField} className="perfect-btn w-full !mt-8">
                  DEPLOY NEW FIELD
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}