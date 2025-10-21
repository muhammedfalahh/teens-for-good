import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div 
      className={`bg-[var(--glass-bg)] backdrop-blur-lg border border-[var(--glass-border)] rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;