
import React from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit: string;
  status: 'optimal' | 'warning' | 'critical';
  data: { value: number }[];
  icon: React.ReactNode;
  description?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, status, data, icon, description }) => {
  const statusColors = {
    optimal: 'text-green-600 dark:text-green-400',
    warning: 'text-orange-500 dark:text-orange-400',
    critical: 'text-red-600 dark:text-red-400'
  };
  
  const chartColors = {
    optimal: '#16a34a', // green-600
    warning: '#f97316', // orange-500
    critical: '#dc2626' // red-600
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between h-64 border border-gray-100 dark:border-gray-700 relative overflow-hidden">
      <div className="flex justify-between items-start z-10">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-full ${status === 'optimal' ? 'bg-green-100 dark:bg-green-900/30' : status === 'warning' ? 'bg-orange-100 dark:bg-orange-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
            {icon}
          </div>
          <span className="font-semibold text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wide">{title}</span>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
          status === 'optimal' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 
          status === 'warning' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400' : 
          'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
        }`}>
          {status.toUpperCase()}
        </span>
      </div>

      <div className="z-10 mt-2">
        <div className="flex items-baseline gap-1">
          <h3 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight">{value}</h3>
          <span className="text-gray-500 dark:text-gray-400 font-medium">{unit}</span>
        </div>
        {description && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{description}</p>}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 opacity-30 pointer-events-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`color-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColors[status]} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={chartColors[status]} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={chartColors[status]} 
              strokeWidth={3}
              fillOpacity={1} 
              fill={`url(#color-${title})`} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MetricCard;