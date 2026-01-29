
import React, { useState } from 'react';
import { MOCK_COMMUNITY_POSTS } from '../constants';
import { CheckCircle2, MapPin, Clock, ThumbsUp, Camera, AlertOctagon, TrendingUp, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', reports: 12 },
  { name: 'Tue', reports: 19 },
  { name: 'Wed', reports: 15 },
  { name: 'Thu', reports: 22 },
  { name: 'Fri', reports: 30 },
  { name: 'Sat', reports: 45 },
  { name: 'Sun', reports: 38 },
];

const Community: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const filters = ['All', 'Foam', 'Plastic Waste', 'Illegal Discharge', 'Sewage Leak'];

  const filteredPosts = activeFilter === 'All' 
    ? MOCK_COMMUNITY_POSTS 
    : MOCK_COMMUNITY_POSTS.filter(post => post.type === activeFilter);

  return (
    <div className="pb-20 space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Community Pulse</h2>
           <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">Verified citizen reporting & engagement</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-none transition-all flex items-center gap-2">
           <Camera size={18} /> Submit Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 overflow-hidden">
        
        {/* Left: Filters - 2 Cols */}
        <div className="lg:col-span-2 space-y-2">
           <h3 className="font-bold text-gray-400 text-xs uppercase tracking-wider mb-3">Filter Feed</h3>
           {filters.map(filter => (
             <button
               key={filter}
               onClick={() => setActiveFilter(filter)}
               className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                 activeFilter === filter 
                 ? 'bg-blue-600 text-white shadow-md' 
                 : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-100 dark:border-gray-700'
               }`}
             >
               {filter}
             </button>
           ))}

           <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-5 border border-blue-100 dark:border-blue-800">
              <h4 className="text-blue-800 dark:text-blue-300 font-bold mb-2 flex items-center gap-2">
                <Award size={16} /> Top Reporters
              </h4>
              <div className="space-y-3 mt-3">
                 {[
                   { name: 'Anita Desai', points: 1240 },
                   { name: 'Ravi Kumar', points: 980 },
                   { name: 'Vikram Singh', points: 850 }
                 ].map((user, i) => (
                   <div key={i} className="flex justify-between items-center text-sm">
                      <span className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2">
                        <span className="text-xs text-blue-400 font-bold">#{i+1}</span> {user.name}
                      </span>
                      <span className="text-blue-600 dark:text-blue-400 font-bold bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded-full text-xs">{user.points}</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Center: Feed - 7 Cols */}
        <div className="lg:col-span-7 overflow-y-auto custom-scrollbar pr-2 space-y-4">
           {filteredPosts.map((post) => (
             <div key={post.id} className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
                        {post.avatar}
                      </div>
                      <div>
                         <h4 className="font-bold text-gray-900 dark:text-white">{post.user}</h4>
                         <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                           <Clock size={12} /> {post.timestamp}
                         </p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                     <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide ${
                        post.severity === 'High' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                        post.severity === 'Medium' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' :
                        'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                     }`}>
                        {post.severity} Risk
                     </span>
                     {post.aiVerified && (
                       <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 flex items-center gap-1">
                         <CheckCircle2 size={12} /> AI Verified
                       </span>
                     )}
                   </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">{post.content}</p>

                {/* Placeholder Image Area */}
                <div className="w-full h-48 bg-gray-100 dark:bg-gray-700/50 rounded-2xl mb-4 flex items-center justify-center border border-gray-200 dark:border-gray-600 relative overflow-hidden group">
                    {/* Simulated Image content */}
                    <div className={`absolute inset-0 opacity-20 ${post.type === 'Foam' ? 'bg-blue-300 dark:bg-blue-700' : 'bg-gray-400 dark:bg-gray-600'}`}></div>
                    <Camera className="text-gray-300 dark:text-gray-500 group-hover:scale-110 transition-transform" size={32} />
                    <span className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                       Drone/Mobile Cam
                    </span>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-50 dark:border-gray-700">
                   <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg cursor-pointer">
                        <ThumbsUp size={16} /> {post.upvotes}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={16} /> {post.location}
                      </span>
                   </div>
                   <button className="text-sm text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors">
                      View Details
                   </button>
                </div>
             </div>
           ))}
        </div>

        {/* Right: Stats & Mini Map - 3 Cols */}
        <div className="lg:col-span-3 space-y-6">
           {/* Mini Map Placeholder */}
           <div className="bg-white dark:bg-gray-800 rounded-3xl p-1 shadow-sm border border-gray-100 dark:border-gray-700 h-64 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[url('https://mt1.google.com/vt/lyrs=m&x=23&y=13&z=5')] bg-cover opacity-50 grayscale-[50%] group-hover:grayscale-0 transition-all duration-500"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md px-4 py-2 rounded-xl shadow-sm text-xs font-bold text-gray-700 dark:text-white flex items-center gap-2">
                    <MapPin size={14} className="text-red-500" /> 12 Active Clusters
                 </div>
              </div>
              {/* Simulated Hotspots */}
              <div className="absolute top-1/3 left-1/4 w-4 h-4 bg-red-500 rounded-full animate-ping opacity-75"></div>
              <div className="absolute bottom-1/3 right-1/3 w-3 h-3 bg-orange-500 rounded-full animate-ping opacity-75 delay-150"></div>
           </div>

           {/* Trend Graph */}
           <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
              <h4 className="text-gray-900 dark:text-white font-bold mb-4 flex items-center gap-2">
                 <TrendingUp size={18} className="text-green-500" /> Weekly Reports
              </h4>
              <div className="h-40">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                       <XAxis dataKey="name" tick={{fontSize: 10, fill: '#9CA3AF'}} axisLine={false} tickLine={false} />
                       <Tooltip 
                         contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', backgroundColor: '#1F2937', color: 'white'}}
                         cursor={{fill: 'rgba(59, 130, 246, 0.1)'}}
                       />
                       <Bar dataKey="reports" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>

           <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-3xl p-5 border border-yellow-100 dark:border-yellow-800">
              <div className="flex gap-3">
                 <AlertOctagon className="text-yellow-600 dark:text-yellow-500 flex-shrink-0" size={24} />
                 <div>
                    <h4 className="font-bold text-yellow-800 dark:text-yellow-400 text-sm mb-1">Verification Required</h4>
                    <p className="text-xs text-yellow-700 dark:text-yellow-300 leading-tight">
                       3 new high-priority reports near Okhla Barrage require field validation.
                    </p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Community;