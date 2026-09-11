'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio } from 'lucide-react';

interface LiveIndicatorProps {
  /** Trigger a "new data" flash when this value changes */
  dataVersion?: number;
  className?: string;
}

/**
 * Shows a pulsing "Live" indicator. When dataVersion changes,
 * briefly flashes "Updated" before returning to "Live".
 */
export function LiveIndicator({ dataVersion = 0, className }: LiveIndicatorProps) {
  const [showUpdated, setShowUpdated] = useState(false);
  const [prevVersion, setPrevVersion] = useState(dataVersion);

  useEffect(() => {
    if (dataVersion !== prevVersion && prevVersion !== 0) {
      setShowUpdated(true);
      const timer = setTimeout(() => setShowUpdated(false), 2000);
      setPrevVersion(dataVersion);
      return () => clearTimeout(timer);
    }
    setPrevVersion(dataVersion);
  }, [dataVersion, prevVersion]);

  return (
    <div className={`flex items-center gap-1.5 ${className || ''}`} aria-live="polite">
      <AnimatePresence mode="wait">
        {showUpdated ? (
          <motion.span
            key="updated"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
          >
            <Radio className="w-3 h-3 animate-pulse" />
            Updated
          </motion.span>
        ) : (
          <motion.span
            key="live"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
