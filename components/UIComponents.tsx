
import React, { useMemo } from 'react';
import { LucideIcon } from 'lucide-react';

export const Button: React.FC<{
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'success';
  className?: string;
  disabled?: boolean;
  icon?: LucideIcon;
}> = ({ onClick, children, variant = 'primary', className = '', disabled, icon: Icon }) => {
  const baseStyle = "flex items-center justify-center px-4 py-2 rounded-md font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-xs uppercase tracking-wider shadow-lg";
  
  const variants = {
    primary: "bg-amber-600 hover:bg-amber-500 text-white border border-amber-700 shadow-amber-900/20",
    secondary: "bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600",
    danger: "bg-red-900/80 hover:bg-red-700 text-white border border-red-800",
    success: "bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-600",
    outline: "bg-transparent border border-amber-600 text-amber-500 hover:bg-amber-600/10"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {Icon && <Icon size={14} className="mr-2" />}
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; title?: string; action?: React.ReactNode; className?: string }> = ({ children, title, action, className = '' }) => (
  <div className={`bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden flex flex-col ${className}`}>
    {title && (
      <div className="px-4 py-3 border-b border-slate-700 bg-slate-900/50 flex justify-between items-center shrink-0">
        <h3 className="text-amber-500 font-bold font-oswald uppercase text-sm tracking-widest">{title}</h3>
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-4 flex-1 overflow-hidden flex flex-col">
      {children}
    </div>
  </div>
);

export const Badge: React.FC<{ children: React.ReactNode; color?: string; size?: 'sm' | 'md' }> = ({ children, color = 'bg-slate-600', size='sm' }) => (
    <span className={`inline-flex items-center ${size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'} rounded font-bold uppercase tracking-wide ${color} text-white`}>
        {children}
    </span>
);

export const StatBox: React.FC<{ label: string; value: string | number; subtext?: string; className?: string; highlight?: boolean }> = ({ label, value, subtext, className = '', highlight = false }) => (
    <div className={`flex flex-col p-3 rounded ${highlight ? 'bg-amber-900/20 border border-amber-800/50' : 'bg-slate-800/50 border border-slate-700/50'} ${className}`}>
        <span className="text-slate-400 text-[10px] uppercase tracking-wider mb-1">{label}</span>
        <span className={`text-xl font-bold font-oswald ${highlight ? 'text-amber-400' : 'text-white'}`}>{value}</span>
        {subtext && <span className="text-[10px] text-slate-500 mt-1">{subtext}</span>}
    </div>
);

export const ProgressBar: React.FC<{ value: number; max?: number; color?: string; label?: string }> = ({ value, max = 100, color = 'bg-amber-500', label }) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full">
      {label && <div className="flex justify-between text-xs mb-1"><span className="text-slate-400">{label}</span><span className="text-white font-bold">{value}</span></div>}
      <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
};

export const Tabs: React.FC<{ 
    tabs: { id: string; label: string }[]; 
    activeTab: string; 
    onChange: (id: string) => void 
}> = ({ tabs, activeTab, onChange }) => (
    <div className="flex border-b border-slate-700 mb-4 overflow-x-auto">
        {tabs.map(tab => (
            <button
                key={tab.id}
                onClick={() => onChange(tab.id)}
                className={`px-4 py-2 text-sm font-medium uppercase tracking-wider transition-colors border-b-2 ${
                    activeTab === tab.id 
                    ? 'border-amber-500 text-amber-500' 
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
            >
                {tab.label}
            </button>
        ))}
    </div>
);

// Procedural Face Generator based on seed
export const Avatar: React.FC<{ seed: string; className?: string; size?: 'sm' | 'lg' }> = ({ seed, className = '', size = 'lg' }) => {
    const s = size === 'lg' ? 64 : 32;
    
    const features = useMemo(() => {
        const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        
        const skinTones = ["#f8d9ce", "#eac0b6", "#d2a18e", "#9f725f", "#784836", "#492d21"];
        const hairColors = ["#090806", "#2c222b", "#71635a", "#b7a69e", "#d6c4c2", "#cabfb1", "#dcd0ba", "#fff5e1", "#a53900", "#f0c05a"];
        const shirtColors = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#6366f1"];
        
        return {
            skin: skinTones[hash % skinTones.length],
            hairColor: hairColors[(hash * 3) % hairColors.length],
            shirtColor: shirtColors[(hash * 7) % shirtColors.length],
            hairStyle: hash % 4, // 0: short, 1: side part, 2: messy, 3: buzz
            eyeType: (hash * 13) % 2, // 0: dots, 1: oval
            mouthType: (hash * 17) % 3 // 0: smile, 1: neutral, 2: serious
        };
    }, [seed]);

    return (
        <div className={`rounded-full overflow-hidden bg-slate-800 shadow-inner border-2 border-slate-700 ${className}`} style={{ width: s, height: s }}>
            <svg viewBox="0 0 100 100" width="100%" height="100%">
                {/* Background */}
                <rect width="100" height="100" fill="#cbd5e1" />
                
                {/* Shirt */}
                <path d="M10 100 Q50 80 90 100 L100 100 L100 85 Q50 60 0 85 L0 100 Z" fill={features.shirtColor} />

                {/* Neck */}
                <rect x="35" y="60" width="30" height="20" fill={features.skin} opacity="0.9"/>

                {/* Head */}
                <ellipse cx="50" cy="50" rx="28" ry="34" fill={features.skin} />

                {/* Eyes */}
                {features.eyeType === 0 ? (
                   <g fill="#1e293b">
                     <circle cx="38" cy="48" r="3" />
                     <circle cx="62" cy="48" r="3" />
                   </g>
                ) : (
                   <g fill="#1e293b">
                     <ellipse cx="38" cy="48" rx="3" ry="2" />
                     <ellipse cx="62" cy="48" rx="3" ry="2" />
                   </g>
                )}

                {/* Mouth */}
                {features.mouthType === 0 ? (
                    <path d="M40 65 Q50 72 60 65" stroke="#8b5a45" strokeWidth="2" fill="none" /> // Smile
                ) : features.mouthType === 1 ? (
                    <path d="M42 68 L58 68" stroke="#8b5a45" strokeWidth="2" fill="none" /> // Neutral
                ) : (
                    <path d="M42 70 Q50 65 58 70" stroke="#8b5a45" strokeWidth="2" fill="none" /> // Serious
                )}

                {/* Hair */}
                {features.hairStyle === 0 && <path d="M20 40 Q50 5 80 40 Q85 30 80 20 Q50 -10 20 20 Q15 30 20 40" fill={features.hairColor} />}
                {features.hairStyle === 1 && <path d="M18 45 Q50 0 82 45 Q85 30 70 15 Q50 5 30 15 Q15 30 18 45" fill={features.hairColor} />}
                {features.hairStyle === 2 && <path d="M20 50 Q30 20 50 20 Q70 20 80 50 L82 40 Q70 5 50 5 Q30 5 18 40 Z" fill={features.hairColor} />}
                {features.hairStyle === 3 && <path d="M22 40 Q50 15 78 40 Q78 30 50 20 Q22 30 22 40" fill={features.hairColor} />}
            </svg>
        </div>
    );
};

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-800">
           <h2 className="text-xl font-oswald font-bold text-white uppercase">{title}</h2>
           <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>
        <div className="p-6">
           {children}
        </div>
      </div>
    </div>
  );
};
