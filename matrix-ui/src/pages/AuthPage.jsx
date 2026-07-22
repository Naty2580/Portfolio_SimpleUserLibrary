import  { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Fingerprint, AlertTriangle, ArrowRight } from 'lucide-react';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const endpoint = isLogin ? '/api/login' : '/api/register';

    try {
      const response = await fetch(`http://localhost:3000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication Failed');
      }

      // If registration is successful, automatically log them in
      if (!isLogin) {
        const loginRes = await fetch('http://localhost:3000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const loginData = await loginRes.json();
        login(loginData.token, loginData.user);
      } else {
        login(data.token, data.user);
      }

      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-matrix-line p-[1px] flex flex-col md:flex-row">
      
      {/* LEFT COLUMN: System Architectural Art / Branding */}
      <div className="hidden md:flex flex-1 perfect-panel flex-col justify-between border-r border-matrix-line bg-matrix-bg relative">
        {/* Decorative background grid elements */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#1A1A1A 1px, transparent 1px), linear-gradient(90deg, #1A1A1A 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <div className="relative z-10">
          <div className="text-matrix-acid text-xs uppercase tracking-[0.3em] border-b border-matrix-line pb-4 mb-4 flex items-center">
            <Fingerprint size={16} className="mr-2" />
            SYS.AUTH_PROTOCOL // v2.0.26
          </div>
          <div className="text-[10px] text-matrix-text/40 tracking-widest uppercase space-y-1">
            <p>NODE_STATUS: ONLINE</p>
            <p>ENCRYPTION: AES-256-GCM</p>
            <p>AWAITING_HANDSHAKE...</p>
          </div>
        </div>

        <div className="relative z-10 text-[8vw] leading-[0.8] tracking-tighter font-black uppercase text-matrix-line break-words select-none">
          Identity <br /> Matrix.
        </div>

        <div className="relative z-10 flex justify-between items-end border-t border-matrix-line pt-4 text-xs text-matrix-text/30">
          <span>[ UNREGISTERED NODE DETECTED ]</span>
          <span>EST. 2026</span>
        </div>
      </div>

      {/* RIGHT COLUMN: The Perfected Form */}
      <div className="flex-1 perfect-grid grid-cols-1 place-items-center bg-matrix-line relative">
        <div className="w-full h-full perfect-panel flex flex-col justify-center max-w-2xl mx-auto py-20 lg:px-20">
          
          <div className="mb-12">
            <h1 className="text-4xl font-bold uppercase tracking-tight text-matrix-text mb-2">
              {isLogin ? 'Authenticate' : 'Initialize Node'}
            </h1>
            <p className="text-xs text-matrix-text/50 tracking-widest uppercase">
              {isLogin ? 'Provide credentials to access the matrix.' : 'First node registered will be granted ADMIN clearance.'}
            </p>
          </div>

          {error && (
            <div className="bg-matrix-red/10 border border-matrix-red text-matrix-red p-4 mb-8 text-xs font-bold uppercase flex items-center">
              <AlertTriangle size={16} className="mr-3 shrink-0" />
              ERR_CODE: {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] text-matrix-text/50 uppercase tracking-[0.2em] block">
                [ IDENTIFIER : EMAIL ]
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="perfect-input"
                placeholder="sys.op@matrix.net"
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-matrix-text/50 uppercase tracking-[0.2em] block flex justify-between">
                <span>[ SECURITY_KEY : PASSWORD ]</span>
                {isLogin && <span className="text-matrix-text/30 hover:text-matrix-acid cursor-pointer transition-colors text-[8px]">FORGOT?</span>}
              </label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="perfect-input"
                placeholder="••••••••••••"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="perfect-btn w-full mt-4 flex items-center justify-between group disabled:opacity-50"
            >
              <span>{loading ? 'PROCESSING...' : (isLogin ? 'EXECUTE LOGIN' : 'DEPLOY IDENTITY')}</span>
              {!loading && <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />}
            </button>
          </form>

          <div className="mt-12 border-t border-matrix-line pt-6 flex justify-between items-center">
            <span className="text-[10px] text-matrix-text/40 uppercase tracking-widest">
              {isLogin ? 'NO MATRIX ID DETECTED?' : 'ALREADY INITIALIZED?'}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setFormData({ email: '', password: '' });
              }}
              className="text-xs text-matrix-acid hover:text-white uppercase tracking-[0.2em] transition-colors bg-matrix-acid/10 px-4 py-2 border border-matrix-acid/20"
            >
               TOGGLE_{isLogin ? 'REGISTER' : 'LOGIN'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}