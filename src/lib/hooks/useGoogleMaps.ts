'use client';

import { useState, useEffect, useCallback } from 'react';

// Global state to prevent multiple API loads
let googleMapsPromise: Promise<void> | null = null;
let isGoogleMapsLoaded = false;

interface UseGoogleMapsResult {
  isLoaded: boolean;
  loadError: string | null;
}

export function useGoogleMaps(): UseGoogleMapsResult {
  const [isLoaded, setIsLoaded] = useState(isGoogleMapsLoaded);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadGoogleMaps = useCallback(async () => {
    // If already loaded, return immediately
    if (window.google && window.google.maps) {
      isGoogleMapsLoaded = true;
      setIsLoaded(true);
      return;
    }

    // If loading is already in progress, wait for it
    if (googleMapsPromise) {
      try {
        await googleMapsPromise;
        setIsLoaded(true);
      } catch (error) {
        setLoadError('Failed to load Google Maps API');
      }
      return;
    }

    // Start loading
    googleMapsPromise = new Promise<void>((resolve, reject) => {
      // Check if script already exists
      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (existingScript) {
        // Script exists but may not be fully loaded
        if (window.google && window.google.maps) {
          isGoogleMapsLoaded = true;
          resolve();
          return;
        }
        
        // Wait for existing script to load
        existingScript.addEventListener('load', () => {
          isGoogleMapsLoaded = true;
          resolve();
        });
        existingScript.addEventListener('error', reject);
        return;
      }

      // Create new script
      const script = document.createElement('script');
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      
      if (!apiKey) {
        reject(new Error('Google Maps API key not found. Make sure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set.'));
        return;
      }

      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        isGoogleMapsLoaded = true;
        resolve();
      };
      
      script.onerror = () => {
        reject(new Error('Failed to load Google Maps API'));
      };

      document.head.appendChild(script);
    });

    try {
      await googleMapsPromise;
      setIsLoaded(true);
    } catch (error) {
      console.error('Google Maps loading error:', error);
      setLoadError(error instanceof Error ? error.message : 'Failed to load Google Maps API');
      googleMapsPromise = null; // Reset so it can be retried
    }
  }, []);

  useEffect(() => {
    loadGoogleMaps();
  }, [loadGoogleMaps]);

  return { isLoaded, loadError };
}