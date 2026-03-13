import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface PremiumDashboardCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  className?: string;
}

export default function PremiumDashboardCard({ title, value, icon: Icon, color, className }: PremiumDashboardCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className={cn(
        "relative overflow-hidden p-6 rounded-3xl shadow-sm transition-all border-2",
        color,
        className
      )}
    >
      {/* Decorative background element */}
      <div className="absolute -right-2 -top-2 w-24 h-24 bg-white/40 rounded-full blur-2xl" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm">
            <Icon className="h-7 w-7" />
          </div>
          <div className="opacity-40 text-[10px] font-black tracking-widest uppercase">สังกัด</div>
        </div>
        
        <h3 className="text-4xl font-black mb-1 tracking-tight">{value}</h3>
        <p className="font-bold text-sm leading-tight opacity-80">{title}</p>
      </div>
    </motion.div>
  );
}
