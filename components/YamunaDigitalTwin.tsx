
import React, { useMemo } from 'react';
import { Region, LocationNode, SafeShelter } from '../types';
import { Map, Navigation, AlertTriangle, Droplet, Wind, Zap, Layers, MapPin, Home } from 'lucide-react';

interface DigitalTwinProps {
  selectedRegion: Region | 'All';
  onRegionSelect: (region: Region | 'All') => void;
  isFloodMode: boolean;
  locations: LocationNode[];
  satelliteMode: boolean;
  setSatelliteMode: (mode: boolean) => void;
  shelters?: SafeShelter[]; // New prop for plotting safe zones
}

// Helper to map real Lat/Lng to 3D Map Coordinates (Approximation for Delhi Yamuna Stretch)
const projectCoordinates = (lat: number, lng: number) => {
  // Delhi Yamuna Stretch Approximate Bounding Box
  // Top (North): 28.88, Bottom (South): 28.43
  // Left (West): 76.85, Right (East): 77.35
  
  const MAX_LAT = 28.88;
  const MIN_LAT = 28.43;
  const MIN_LNG = 76.85;
  const MAX_LNG = 77.35;

  // Invert Lat for Y because Screen Y grows downwards
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * 100;
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 100;

  // Clamp values to 5-95% to keep inside map
  return {
    x: Math.max(5, Math.min(95, x)),
    y: Math.max(5, Math.min(95, y))
  };
};

const YamunaDigitalTwin: React.FC<DigitalTwinProps> = ({ 
  selectedRegion, 
  onRegionSelect, 
  isFloodMode, 
  locations,
  satelliteMode,
  setSatelliteMode,
  shelters = []
}) => {
  
  const filteredLocations = useMemo(() => {
    if (selectedRegion === 'All') return locations;
    return locations.filter(l => l.region === selectedRegion);
  }, [selectedRegion, locations]);

  return (
    <div className="h-full w-full bg-gray-900 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col group">
      {/* Overlay UI - Search & Controls */}
      <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 pointer-events-auto shadow-lg">
          <h3 className="text-white font-bold text-lg flex items-center gap-2">
            <Map className="w-5 h-5 text-blue-400" /> 
            {satelliteMode ? 'Satellite View' : 'Digital Twin 3D'}
          </h3>
          <div className="mt-2 flex gap-2 items-center">
             <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Active Filter:</span>
             <span className="text-xs font-bold text-white bg-blue-600 px-2 py-0.5 rounded-md">{selectedRegion}</span>
          </div>
          <div className="mt-4 space-y-2">
             <div className="flex items-center gap-2 text-xs text-gray-300">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Optimal ({locations.filter(l => l.status === 'optimal').length})
             </div>
             <div className="flex items-center gap-2 text-xs text-gray-300">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                Critical ({locations.filter(l => l.status === 'critical').length})
             </div>
             {shelters.length > 0 && (
               <div className="flex items-center gap-2 text-xs text-white font-bold bg-green-900/50 px-2 py-1 rounded border border-green-500/30 animate-fade-in">
                  <Home size={10} className="text-green-400" /> Safe Shelters ({shelters.length})
               </div>
             )}
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col gap-2">
          <button 
            onClick={() => setSatelliteMode(!satelliteMode)}
            className="bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10 hover:bg-white/10 transition-colors shadow-lg"
            title="Toggle Satellite Mode"
          >
            <Layers size={20} className={satelliteMode ? "text-blue-400" : "text-white"} />
          </button>
        </div>
      </div>

      {/* Map Viewport */}
      <div className="flex-1 relative overflow-hidden bg-slate-900 perspective-container cursor-grab active:cursor-grabbing">
        {/* Background Texture */}
        {satelliteMode ? (
           <div className="absolute inset-0 bg-[url('https://mt1.google.com/vt/lyrs=s&x=23&y=13&z=5')] bg-cover opacity-60 grayscale-[30%] transition-all duration-500"></div>
        ) : (
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 transition-all duration-500"></div>
        )}
        
        {/* River Path Animation (Abstract Representation) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: 'scale(1.4) rotateX(40deg) translateY(-50px)' }}>
           <defs>
              <linearGradient id="riverGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                 <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.2" />
                 <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.8" />
                 <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.4" />
              </linearGradient>
           </defs>
           {/* River Body */}
           <path 
             d="M 200,-50 C 300,100 100,300 400,500 S 300,900 350,1000" 
             fill="none" 
             stroke={isFloodMode ? "#ef4444" : "url(#riverGradient)"} 
             strokeWidth={isFloodMode ? "80" : "40"} 
             strokeLinecap="round"
             className={`transition-all duration-1000 ${isFloodMode ? 'opacity-70 blur-md' : 'opacity-80'}`}
           />
           {/* Flow Lines */}
           <path 
             d="M 200,-50 C 300,100 100,300 400,500 S 300,900 350,1000" 
             fill="none" 
             stroke="white" 
             strokeWidth="2" 
             strokeDasharray="10,10"
             className="opacity-40 animate-flow"
           />
        </svg>

        {/* Nodes / Markers */}
        <div className="absolute inset-0 pointer-events-none" style={{ transform: 'rotateX(0deg)' }}>
           
           {/* Standard Location Nodes */}
           {filteredLocations.map((loc) => (
             <div 
               key={loc.id}
               className="absolute transition-all duration-500 pointer-events-auto hover:z-50 group/marker"
               style={{ 
                 left: `${loc.coordinates.x}%`, 
                 top: `${loc.coordinates.y}%` 
               }}
             >
               <div className="relative -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform cursor-pointer">
                  {loc.status === 'critical' && (
                    <div className="absolute -inset-3 bg-red-500/40 rounded-full animate-ping"></div>
                  )}
                  
                  {/* Marker Icon */}
                  <div className={`
                    p-1.5 rounded-lg shadow-lg flex items-center justify-center border backdrop-blur-sm transition-colors
                    ${loc.status === 'critical' ? 'bg-red-900/90 border-red-500' : loc.status === 'warning' ? 'bg-orange-900/90 border-orange-500' : 'bg-slate-900/80 border-blue-400'}
                  `}>
                     {loc.type === 'drain' && <Droplet size={10} className={loc.status === 'critical' ? 'text-red-400' : 'text-blue-400'} />}
                     {loc.type === 'barrage' && <Zap size={10} className="text-yellow-400" />}
                     {loc.type === 'ghat' && <Navigation size={10} className="text-purple-400" />}
                     {loc.type === 'river_section' && <Wind size={10} className="text-cyan-400" />}
                     {loc.type === 'industrial' && <AlertTriangle size={10} className="text-orange-400" />}
                  </div>

                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-black/90 backdrop-blur-md border border-white/10 rounded-xl p-3 opacity-0 group-hover/marker:opacity-100 transition-opacity pointer-events-none z-50 scale-95 group-hover/marker:scale-100 origin-bottom">
                     <h4 className="text-white font-bold text-xs flex justify-between">
                        {loc.name}
                        <span className={`ml-2 text-[10px] px-1.5 rounded ${loc.status === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>{loc.status.toUpperCase()}</span>
                     </h4>
                     <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] text-gray-300">
                        <div className="bg-white/5 p-1 rounded">BOD: <span className="text-white">{loc.metrics.bod}</span></div>
                        <div className="bg-white/5 p-1 rounded">Amm: <span className="text-white">{loc.metrics.ammonia}</span></div>
                     </div>
                     <p className="text-[10px] text-gray-400 mt-2 line-clamp-2 leading-tight">{loc.description}</p>
                  </div>
               </div>
             </div>
           ))}

           {/* Safe Shelter Markers (Green) */}
           {shelters.map((shelter, idx) => {
             const pos = projectCoordinates(shelter.lat, shelter.lng);
             return (
               <div 
                 key={`shelter-${idx}`}
                 className="absolute transition-all duration-500 pointer-events-auto hover:z-50 group/shelter"
                 style={{ 
                   left: `${pos.x}%`, 
                   top: `${pos.y}%` 
                 }}
               >
                 <div className="relative -translate-x-1/2 -translate-y-1/2 hover:scale-125 transition-transform cursor-pointer z-30">
                    <div className="absolute -inset-2 bg-green-500/30 rounded-full animate-pulse"></div>
                    <div className="p-2 rounded-full shadow-lg bg-green-600 border-2 border-white flex items-center justify-center">
                       <Home size={12} className="text-white" />
                    </div>
                    
                    {/* Shelter Tooltip */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-green-900/90 backdrop-blur-md border border-green-500/30 rounded-xl p-3 opacity-0 group-hover/shelter:opacity-100 transition-opacity pointer-events-none z-50 scale-95 group-hover/shelter:scale-100 origin-top">
                       <h4 className="text-white font-bold text-xs">{shelter.name}</h4>
                       <p className="text-[10px] text-green-200 mt-1">{shelter.distance_km} away</p>
                       <p className="text-[10px] text-white/70 mt-0.5">{shelter.directions}</p>
                    </div>
                 </div>
               </div>
             );
           })}
        </div>

        {isFloodMode && (
             <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-red-600/90 px-6 py-2 rounded-full shadow-xl shadow-red-900/50 text-white text-sm font-bold animate-pulse flex items-center gap-2 backdrop-blur-sm z-10">
                <AlertTriangle size={16} /> FLOOD SIMULATION ACTIVE
             </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="h-14 bg-black/50 backdrop-blur border-t border-white/10 flex items-center justify-between px-6">
          <div className="text-[10px] text-gray-400 font-mono flex gap-4">
             <span className="hidden md:inline">LAT: 28.6139 N</span>
             <span className="hidden md:inline">LNG: 77.2090 E</span>
             <span className="text-blue-400 font-bold flex items-center gap-1">
               <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></span> LIVE SATELLITE FEED
             </span>
          </div>
          <div className="flex gap-4">
             <div className="flex items-center gap-1 text-white/70 text-xs">
               <div className="w-2 h-2 bg-blue-500 rounded-full"></div> River
             </div>
             <div className="flex items-center gap-1 text-white/70 text-xs">
               <div className="w-2 h-2 bg-red-500 rounded-full"></div> Drain
             </div>
             {shelters.length > 0 && (
               <div className="flex items-center gap-1 text-white/70 text-xs animate-fade-in">
                 <div className="w-2 h-2 bg-green-500 rounded-full"></div> Safe Zone
               </div>
             )}
          </div>
      </div>
      
      <style>{`
        .animate-flow {
           animation: dash 30s linear infinite;
        }
        @keyframes dash {
          to {
            stroke-dashoffset: -1000;
          }
        }
      `}</style>
    </div>
  );
};

export default YamunaDigitalTwin;