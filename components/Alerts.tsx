
import React from 'react';
import { MOCK_ALERTS } from '../constants';
import { AlertTriangle, TrendingUp, TrendingDown, Zap, Wind, Droplet, Activity, MapPin, ChevronRight, Megaphone } from 'lucide-react';

const RiskCard = ({ title, level, type, trend }: { title: string, level: 'LOW' | 'MEDIUM' | 'HIGH', type: 'flood' | 'foam' | 'sewage' | 'pollution', trend: 'up' | 'down' | 'stable' }) => {
  const colors = {
    flood: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-100 dark:border-blue-800', icon: 'text-blue-500' },
    foam: { bg: 'bg-white dark:bg-gray-800', text: 'text-gray-800 dark:text-white', border: 'border-gray-100 dark:border-gray-700', icon: 'text-yellow-500' },
    sewage: { bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-100 dark:border-orange-800', icon: 'text-orange-500' },
    pollution: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-300', border: 'border-red-100 dark:border-red-800', icon: 'text-red-500' }
  };

  const levelColors = {
    LOW: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
    MEDIUM: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300',
    HIGH: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
  };

  const theme = colors[type];

  return (
    <div className={`p-6 rounded-3xl border shadow-sm hover:shadow-md transition-all ${theme.bg} ${theme.border}`}>
       <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-2xl bg-white dark:bg-gray-700/50 shadow-sm ${theme.icon}`}>
             {type === 'flood' && <Wind size={24} />}
             {type === 'foam' && <Droplet size={24} />}
             {type === 'sewage' && <Activity size={24} />}
             {type === 'pollution' && <AlertTriangle size={24} />}
          </div>
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${levelColors[level]}`}>
            {level} RISK
          </span>
       </div>
       <h3 className={`text-lg font-bold mb-1 ${theme.text}`}>{title}</h3>
       <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          {trend === 'up' ? <TrendingUp size={16} className="text-red-500" /> : <TrendingDown size={16} className="text-green-500" />}
          <span>Trending {trend}</span>
       </div>
    </div>
  );
};

const Alerts: React.FC = () => {
  return (
    <div className="pb-20 space-y-8">
      <div>
         <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">System Alerts</h2>
         <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">Predictive warnings and active hazards</p>
      </div>

      {/* Risk Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
         <RiskCard title="Flood Risk" level="LOW" type="flood" trend="stable" />
         <RiskCard title="Foam Formation" level="HIGH" type="foam" trend="up" />
         <RiskCard title="Sewage Overflow" level="MEDIUM" type="sewage" trend="up" />
         <RiskCard title="Pollution Levels" level="HIGH" type="pollution" trend="down" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         {/* Left: Area Specific Alerts List */}
         <div className="xl:col-span-2 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
               <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                  <MapPin className="text-blue-600 dark:text-blue-400" size={20} /> Area-Specific Alerts
               </h3>
               <button className="text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline">View Map</button>
            </div>
            <div className="divide-y divide-gray-50 dark:divide-gray-700">
               {MOCK_ALERTS.map((alert) => (
                 <div key={alert.id} className="p-5 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-4">
                       <div className={`w-2 h-2 rounded-full ${alert.severity === 'HIGH' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                       <div>
                          <h4 className="font-bold text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{alert.title}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                            <span className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300 font-medium">{alert.location}</span>
                            <span>• {alert.timestamp}</span>
                          </p>
                       </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase ${
                          alert.type === 'Flood' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 
                          alert.type === 'Pollution' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' : 
                          'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                       }`}>
                          {alert.type}
                       </span>
                       <ChevronRight size={18} className="text-gray-300 dark:text-gray-600 group-hover:text-blue-500" />
                    </div>
                 </div>
               ))}
               {/* Additional Dummy Rows to fill space */}
               <div className="p-5 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-4">
                       <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                       <div>
                          <h4 className="font-bold text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Low Oxygen Levels</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                            <span className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300 font-medium">Nigambodh Ghat</span>
                            <span>• 2 hrs ago</span>
                          </p>
                       </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <span className="text-[10px] font-bold px-2 py-1 rounded uppercase bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300">
                          Quality
                       </span>
                       <ChevronRight size={18} className="text-gray-300 dark:text-gray-600 group-hover:text-blue-500" />
                    </div>
                 </div>
            </div>
         </div>

         {/* Right: AI Suggestions Panel */}
         <div className="bg-gradient-to-br from-blue-900 to-slate-900 dark:from-gray-900 dark:to-black rounded-3xl shadow-xl text-white p-6 flex flex-col border border-transparent dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
               <div className="bg-blue-500/20 p-2 rounded-full">
                  <Zap className="text-blue-400" size={24} />
               </div>
               <div>
                  <h3 className="font-bold text-lg">AI Recommendations</h3>
                  <p className="text-xs text-blue-200">Actionable insights for authorities</p>
               </div>
            </div>

            <div className="space-y-4 flex-1">
               {[
                 { text: "Open Okhla barrage gates (20%) to flush stagnant foam.", priority: "High" },
                 { text: "Deploy inspection team to Shahdara Drain sector 4.", priority: "Medium" },
                 { text: "Increase aeration at Najafgarh outfall treatment plant.", priority: "High" },
                 { text: "Check calibration of sensor S-305 (drift detected).", priority: "Low" }
               ].map((item, i) => (
                 <div key={i} className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/5 hover:bg-white/20 transition-colors cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                       <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          item.priority === 'High' ? 'bg-red-500/80 text-white' : 
                          item.priority === 'Medium' ? 'bg-yellow-500/80 text-white' : 
                          'bg-blue-500/80 text-white'
                       }`}>
                          {item.priority.toUpperCase()}
                       </span>
                    </div>
                    <p className="text-sm font-medium text-gray-100 leading-relaxed">{item.text}</p>
                 </div>
               ))}
            </div>

            <button className="mt-6 w-full bg-white text-blue-900 dark:text-black font-bold py-3 rounded-xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2">
               <Megaphone size={18} /> Broadcast Alerts
            </button>
         </div>
      </div>
    </div>
  );
};

export default Alerts;