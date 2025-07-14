'use client';

import { useEffect, useRef } from 'react';

export function usePerformance(componentName: string, enabled = process.env.NODE_ENV === 'development') {
  const renderCountRef = useRef(0);
  const lastRenderTimeRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    renderCountRef.current++;
    const currentTime = performance.now();
    
    if (lastRenderTimeRef.current > 0) {
      const timeDiff = currentTime - lastRenderTimeRef.current;
      if (timeDiff > 16) { // Flag renders slower than 60fps
        console.warn(`${componentName} render took ${timeDiff.toFixed(2)}ms (render #${renderCountRef.current})`);
      }
    }
    
    lastRenderTimeRef.current = currentTime;
  });

  return {
    renderCount: renderCountRef.current,
  };
}

export function measureFunction<T extends (...args: any[]) => any>(
  fn: T,
  functionName: string
): T {
  return ((...args: Parameters<T>) => {
    const start = performance.now();
    const result = fn(...args);
    const end = performance.now();
    
    if (end - start > 5) { // Flag functions slower than 5ms
      console.warn(`${functionName} took ${(end - start).toFixed(2)}ms`);
    }
    
    return result;
  }) as T;
}