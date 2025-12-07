import React, { useEffect, useState, useRef } from 'react';

interface CountUpProps {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  separator?: string;
  decimals?: number;
  live?: boolean;
}

export const CountUp: React.FC<CountUpProps> = ({ 
  end, 
  duration = 2000, 
  suffix = '', 
  prefix = '',
  separator = ',',
  decimals = 0,
  live = false
}) => {
  const [count, setCount] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      // Easing: easeOutExpo
      const ease = percentage === 1 ? 1 : 1 - Math.pow(2, -10 * percentage);
      
      setCount(prev => {
        const nextVal = ease * end;
        return nextVal;
      });

      if (percentage < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        if (live) {
           startLiveFluctuation();
        }
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [end, duration, live]);

  const startLiveFluctuation = () => {
      // Fluctuate every few seconds
      intervalRef.current = window.setInterval(() => {
          const change = (Math.random() - 0.5) * (end * 0.05); // +/- 2.5% fluctuation
          setCount(prev => {
             const newVal = prev + change;
             // Don't drift too far from original end
             if (Math.abs(newVal - end) > end * 0.1) return prev; 
             return newVal;
          });
      }, 2500);
  };

  const format = (num: number) => {
    return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  };

  return <span>{prefix}{format(count)}{suffix}</span>;
};