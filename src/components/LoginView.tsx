import React, { useState, useEffect } from 'react';
import { Lock, User, Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

interface LoginViewProps {
  onLogin: (attendant: string, password: string) => Promise<boolean>;
  showError: (msg: string) => void;
}

export default function LoginView({ onLogin, showError }: LoginViewProps) {
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [pin, setPin] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [currentBg, setCurrentBg] = useState<number>(0);
  const [currentLogo, setCurrentLogo] = useState<number>(0);

  const backgrounds = [
    '/assets/FONDO LOGIN/fondo (1).png',
    '/assets/FONDO LOGIN/fondo (2).png',
    '/assets/FONDO LOGIN/fondo (3).png'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBg(prev => (prev + 1) % backgrounds.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const logos = [
    '/assets/letras.png',
    '/assets/logo_chapa.png'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentLogo(prev => (prev + 1) % logos.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [logos.length]);

  // Registered attendants list removed — user types name manually

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser.trim()) {
      showError('Por favor ingresa tu nombre de usuario.');
      return;
    }
    if (!pin.trim()) {
      showError('Por favor ingresa tu contraseña.');
      return;
    }
    setIsLoading(true);
    const success = await onLogin(selectedUser.trim(), pin.trim());
    setIsLoading(false);
    if (!success) {
      showError('Usuario o contraseña incorrectos. Intenta de nuevo.');
      setPin('');
    } else {
      setShowSuccessModal(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 md:p-6 lg:p-10 font-sans select-none relative overflow-hidden">
      {/* Background slideshow layers */}
      {backgrounds.map((bg, index) => (
        <div
          key={bg}
          className="absolute inset-0 bg-cover"
          style={{
            backgroundImage: `url('${bg}')`,
            backgroundPosition: '15% center',
            opacity: index === currentBg ? 1 : 0,
            transition: 'opacity 1.5s ease-in-out',
            zIndex: 0
          }}
        />
      ))}

      {/* Logo slideshow at the top */}
      <div className="absolute top-6 md:top-10 lg:top-14 left-0 right-0 z-20 flex justify-center pointer-events-none">
        {logos.map((logo, index) => (
          <img
            key={logo}
            src={logo}
            alt="Delison"
            className="h-40 md:h-56 lg:h-64 w-auto"
            style={{
              opacity: index === currentLogo ? 1 : 0,
              transition: 'opacity 1.5s ease-in-out',
              position: index === currentLogo ? 'relative' : 'absolute'
            }}
          />
        ))}
      </div>

      {/* Main Row container — form pushed to the right so background bottle shows */}
      <div className="relative z-10 flex items-center justify-end w-full max-w-5xl pr-4 md:pr-8 lg:pr-16">

        {/* RIGHT PANEL: Organic floating Form Panel */}
        <div className="w-full max-w-[340px] flex flex-col space-y-6 bg-transparent">
          
          {/* Header text */}
          <div className="space-y-1">
            <h2 className="text-3xl font-extrabold text-[#1a253c] tracking-tight leading-none">
              Iniciar sesión
            </h2>
            <div className="w-12 h-[3px] bg-gradient-to-r from-brand-vino via-brand-dorado to-[#8c6f4f] rounded-full mt-2.5" />
            <p className="text-[11px] text-[#4b5563] font-medium pt-1">
              Accede con tu cuenta para continuar
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* User Dropdown Field */}
            {/* Username text field */}
            <div className="space-y-1">
              <label className="block text-[8px] font-black uppercase text-[#1a253c] tracking-widest pl-1">
                Usuario / Cajero
              </label>
              <div className="relative rounded-2xl bg-white border border-[#c5a880]/40 shadow-xs focus-within:ring-1 focus-within:ring-[#1a253c] focus-within:border-[#1a253c] transition-all">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#1b2a47]" />
                <input
                  required
                  type="text"
                  placeholder="Nombre de usuario"
                  value={selectedUser}
                  autoComplete="username"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-transparent border-none rounded-2xl text-xs font-medium text-[#1a253c] outline-none"
                />
              </div>
            </div>

            {/* Password PIN Field */}
            <div className="space-y-1">
              <label className="block text-[8px] font-black uppercase text-[#1a253c] tracking-widest pl-1">
                Contraseña
              </label>
              <div className="relative rounded-2xl bg-white border border-[#c5a880]/40 shadow-xs focus-within:ring-1 focus-within:ring-[#1a253c] focus-within:border-[#1a253c] transition-all">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#1b2a47]" />
                <input
                  required
                  type={showPin ? 'text' : 'password'}
                  placeholder="Ingresa tu contraseña"
                  value={pin}
                  autoComplete="current-password"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => setPin(e.target.value.slice(0, 32))}
                  className="w-full pl-11 pr-11 py-3 bg-transparent border-none rounded-2xl text-xs font-sans font-medium text-[#1a253c] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1a253c]/50 hover:text-[#1a253c] transition-colors cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2 text-[11px] text-[#4b5563] px-1 py-0.5">
              <label className="flex items-center gap-2 font-semibold cursor-pointer select-none">
                <input 
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 text-[#8c6f4f] border-[#c5a880]/60 rounded-xs focus:ring-[#8c6f4f] cursor-pointer"
                />
                <span>Recuérdame</span>
              </label>
            </div>

            {/* Gradient Action Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-[#8c6f4f] via-[#7a5c3e] to-[#5c4033] hover:from-[#7a5c3e] hover:to-[#4a3025] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-full font-bold text-xs shadow-md border border-[#c5a880]/30 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando...</span>
                </>
              ) : (
                <>
                  <span>Iniciar sesión</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

        </div>

      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-10 sm:p-14 flex flex-col items-center justify-center shadow-2xl animate-in zoom-in-95 duration-500 min-w-[320px] sm:min-w-[380px]">
            <div className="relative">
              {/* Animated circle */}
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-[#1ebd94] to-[#17a57d] flex items-center justify-center animate-bounce">
                <CheckCircle2 className="w-18 h-18 sm:w-20 sm:h-20 text-white stroke-[1.5]" />
              </div>
              {/* Pulse rings */}
              <div className="absolute inset-0 w-32 h-32 sm:w-36 sm:h-36 rounded-full border-4 border-[#1ebd94] animate-ping opacity-30" />
              <div className="absolute -inset-4 w-40 h-40 sm:w-44 sm:h-44 rounded-full border-2 border-[#1ebd94] animate-pulse opacity-20" />
            </div>
            <p className="mt-8 text-xl sm:text-2xl font-bold text-[#1a253c] tracking-wide">Sesión iniciada</p>
            <p className="mt-2 text-base sm:text-lg text-gray-500 font-medium">Bienvenido, {selectedUser}</p>
            <div className="mt-5 flex items-center gap-2 text-sm text-gray-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Cargando sistema...</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
