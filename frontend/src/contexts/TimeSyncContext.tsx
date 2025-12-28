import { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from 'react';

interface TimeSyncContextValue {
  // Current synced time (Date object)
  currentTime: Date;
  // Offset from server time in milliseconds
  timeOffset: number;
  // Whether sync is complete
  isSynced: boolean;
  // Manual resync
  resync: () => Promise<void>;
  // Sync accuracy (estimated error in ms)
  accuracy: number;
}

const TimeSyncContext = createContext<TimeSyncContextValue | null>(null);

const API_BASE = import.meta.env.VITE_API_URL || '';
const SYNC_INTERVAL = 5 * 60 * 1000; // Re-sync every 5 minutes
const SYNC_SAMPLES = 5; // Number of samples for accuracy

export function TimeSyncProvider({ children }: { children: ReactNode }) {
  const [timeOffset, setTimeOffset] = useState(0);
  const [isSynced, setIsSynced] = useState(false);
  const [accuracy, setAccuracy] = useState(Infinity);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const animationFrameRef = useRef<number | null>(null);
  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // NTP-style time sync
  const syncTime = useCallback(async () => {
    try {
      const samples: { offset: number; delay: number }[] = [];
      
      for (let i = 0; i < SYNC_SAMPLES; i++) {
        const t1 = Date.now(); // Client send time
        
        const response = await fetch(`${API_BASE}/api/sync`);
        const { t2, t3 } = await response.json();
        
        const t4 = Date.now(); // Client receive time
        
        // Calculate round-trip delay and offset
        const roundTripDelay = (t4 - t1) - (t3 - t2);
        const offset = ((t2 - t1) + (t3 - t4)) / 2;
        
        samples.push({ offset, delay: roundTripDelay });
        
        // Small delay between samples
        if (i < SYNC_SAMPLES - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      // Use the sample with the lowest delay (most accurate)
      samples.sort((a, b) => a.delay - b.delay);
      const bestSample = samples[0];
      
      setTimeOffset(bestSample.offset);
      setAccuracy(bestSample.delay / 2); // Estimated accuracy
      setIsSynced(true);
      
      console.log(`Time synced: offset=${bestSample.offset}ms, accuracy=±${bestSample.delay / 2}ms`);
    } catch (error) {
      console.warn('Time sync failed, using local time:', error);
      // Fall back to local time
      setIsSynced(true);
      setAccuracy(0);
    }
  }, []);

  // Update current time every frame for smooth display
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date(Date.now() + timeOffset));
      animationFrameRef.current = requestAnimationFrame(updateTime);
    };
    
    animationFrameRef.current = requestAnimationFrame(updateTime);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [timeOffset]);

  // Initial sync and periodic re-sync
  useEffect(() => {
    syncTime();
    
    syncIntervalRef.current = setInterval(syncTime, SYNC_INTERVAL);
    
    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [syncTime]);

  return (
    <TimeSyncContext.Provider
      value={{
        currentTime,
        timeOffset,
        isSynced,
        resync: syncTime,
        accuracy,
      }}
    >
      {children}
    </TimeSyncContext.Provider>
  );
}

export function useTimeSync() {
  const context = useContext(TimeSyncContext);
  if (!context) {
    throw new Error('useTimeSync must be used within a TimeSyncProvider');
  }
  return context;
}
