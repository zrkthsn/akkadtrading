import React from 'react';

interface LoadingLogoProps {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  className?: string;
  light?: boolean;
}

const LoadingLogo: React.FC<LoadingLogoProps> = ({ 
  size = 'medium', 
  text, 
  className = '',
  light = false
}) => {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32'
  };

  return (
    <div className={`flex flex-col items-center justify-center p-8 ${className}`}>
      <div className={`relative ${sizeClasses[size]} animate-pulse-branded`}>
        <div className="absolute inset-0 animate-shimmer-glint rounded-full">
          <img 
            src="/logo.jpg" 
            alt="Loading..." 
            className="w-full h-full object-contain mix-blend-multiply"
          />
        </div>
      </div>
      {text && (
        <p className={`mt-4 text-lg font-display font-bold uppercase tracking-widest animate-fade-in ${light ? 'text-white' : 'text-gray-900'}`}>
          {text}
        </p>
      )}
    </div>
  );
};

export default LoadingLogo;
