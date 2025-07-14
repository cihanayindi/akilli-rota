'use client';

import React from 'react';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

export function FadeIn({ children, delay = 0, duration = 500, className = '' }: FadeInProps) {
  return (
    <div 
      className={`animate-fade-in ${className}`}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: `${duration}ms`,
        animationFillMode: 'both'
      }}
    >
      {children}
    </div>
  );
}

interface SlideInProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
  duration?: number;
  className?: string;
}

export function SlideIn({ children, direction = 'up', delay = 0, duration = 500, className = '' }: SlideInProps) {
  const getAnimationClass = () => {
    switch (direction) {
      case 'up': return 'animate-slide-in-up';
      case 'down': return 'animate-slide-in-down';
      case 'left': return 'animate-slide-in-left';
      case 'right': return 'animate-slide-in-right';
      default: return 'animate-slide-in-up';
    }
  };

  return (
    <div 
      className={`${getAnimationClass()} ${className}`}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: `${duration}ms`,
        animationFillMode: 'both'
      }}
    >
      {children}
    </div>
  );
}

interface StaggerProps {
  children: React.ReactNode[];
  delay?: number;
  staggerDelay?: number;
  className?: string;
}

export function Stagger({ children, delay = 0, staggerDelay = 100, className = '' }: StaggerProps) {
  return (
    <div className={className}>
      {children.map((child, index) => (
        <FadeIn key={index} delay={delay + (index * staggerDelay)}>
          {child}
        </FadeIn>
      ))}
    </div>
  );
}

interface ScaleInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

export function ScaleIn({ children, delay = 0, duration = 300, className = '' }: ScaleInProps) {
  return (
    <div 
      className={`animate-scale-in ${className}`}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: `${duration}ms`,
        animationFillMode: 'both'
      }}
    >
      {children}
    </div>
  );
}

interface FloatingProps {
  children: React.ReactNode;
  duration?: number;
  className?: string;
}

export function Floating({ children, duration = 3000, className = '' }: FloatingProps) {
  return (
    <div 
      className={`animate-float ${className}`}
      style={{
        animationDuration: `${duration}ms`,
        animationIterationCount: 'infinite'
      }}
    >
      {children}
    </div>
  );
}

interface PulseProps {
  children: React.ReactNode;
  duration?: number;
  className?: string;
}

export function Pulse({ children, duration = 2000, className = '' }: PulseProps) {
  return (
    <div 
      className={`animate-pulse ${className}`}
      style={{
        animationDuration: `${duration}ms`,
        animationIterationCount: 'infinite'
      }}
    >
      {children}
    </div>
  );
}

// Micro-interaction components
interface HoverLiftProps {
  children: React.ReactNode;
  className?: string;
}

export function HoverLift({ children, className = '' }: HoverLiftProps) {
  return (
    <div className={`transition-transform duration-200 ease-out hover:-translate-y-1 hover:shadow-lg ${className}`}>
      {children}
    </div>
  );
}

interface HoverGlowProps {
  children: React.ReactNode;
  color?: 'blue' | 'green' | 'red' | 'yellow';
  className?: string;
}

export function HoverGlow({ children, color = 'blue', className = '' }: HoverGlowProps) {
  const glowClasses = {
    blue: 'hover:shadow-blue-500/25',
    green: 'hover:shadow-green-500/25',
    red: 'hover:shadow-red-500/25',
    yellow: 'hover:shadow-yellow-500/25'
  };

  return (
    <div className={`transition-all duration-300 ease-out hover:shadow-xl ${glowClasses[color]} ${className}`}>
      {children}
    </div>
  );
}

interface ButtonRippleProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

export function ButtonRipple({ children, onClick, className = '', disabled = false }: ButtonRippleProps) {
  const [ripples, setRipples] = React.useState<Array<{ x: number; y: number; id: number }>>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();

    setRipples(prev => [...prev, { x, y, id }]);
    
    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== id));
    }, 600);

    onClick?.();
  };

  return (
    <button 
      onClick={handleClick}
      disabled={disabled}
      className={`relative overflow-hidden ${className}`}
    >
      {children}
      {ripples.map(({ x, y, id }) => (
        <span
          key={id}
          className="absolute rounded-full bg-white/30 animate-ripple pointer-events-none"
          style={{
            left: x - 10,
            top: y - 10,
            width: 20,
            height: 20,
          }}
        />
      ))}
    </button>
  );
}