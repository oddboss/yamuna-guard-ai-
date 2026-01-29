
import React, { useState } from 'react';
import YamunaDigitalTwin from './YamunaDigitalTwin';
import { CRITICAL_LOCATIONS } from '../constants';
import { LocationNode, AnalysisMode, SafeShelter, FastEmergencyResponse } from '../types';
import { generateDischargeAnalysis, getSafeShelters, generateFastEmergencySummary } from '../services/geminiService';
import { Search, AlertTriangle, HardHat, Waves, LifeBuoy, Navigation, X, ChevronRight, Loader2, MapPin, BrainCircuit, Home, ShieldCheck, Siren } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const DischargeMap: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<LocationNode>(CRITICAL_LOCATIONS[2]); // Default to Najafgarh
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('pollution');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [shelters, setShelters] = useState<SafeShelter[]>([]); // Store fetched shelters
  const [shelterLoading, setShelterLoading] = useState(false);
  const [fastEmergency, setFastEmergency] = useState<FastEmergencyResponse | null>(null);

  const filteredLocations = CRITICAL_LOCATIONS.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAnalyze = async (mode: AnalysisMode) => {
    setAnalysisMode(mode);
    setIsReportOpen(true);
    setLoading(true);
    setAnalysisResult(null);
    setShelters([]); 
    setFastEmergency(null);

    // FAST PATH: If Emergency mode, get the 2-second summary FIRST
    if (mode === 'emergency') {
      const fastSummary = await generateFastEmergencySummary(selectedLocation);
      setFastEmergency(fastSummary);
    }

    // Run full analysis (Parallel)
    const resultPromise = generateDischargeAnalysis(selectedLocation, mode);
    
    // If in Emergency or Route mode, fetch shelters for the map
    if (mode === 'emergency' || mode === 'route') {
       const safeShelters = await getSafeShelters(selectedLocation);
       setShelters(safeShelters);
    }

    const result = await resultPromise;
    setAnalysisResult(result);
    setLoading(false);
  };

  // New function to specifically find shelters for a location without full analysis
  const handleFindShelters = async (e: React.MouseEvent, location: LocationNode) => {
    e.stopPropagation(); // Prevent parent click
    setSelectedLocation(location);
    setShelterLoading(true);
    setShelters([]); // Clear previous
    setFastEmergency(null);
    
    // Fetch shelters
    const safeShelters = await getSafeShelters(location);
    setShelters(safeShelters);
    
    // Open panel to show list if closed, or update if open
    if (!isReportOpen) {
        setIsReportOpen(true);
        setAnalysisResult(null); // Clear text analysis to focus on list
        setAnalysisMode('emergency'); // Default to emergency context
    }
    
    setShelterLoading(false);
  };

  const renderMarkdown = (content: string) => (
    <ReactMarkdown 
      className="prose prose-sm dark:prose-invert max-w-none"
      components={{
        ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1" {...props} />,
        li: ({node, ...props}) => <li className="text-gray-700 dark:text-gray-300" {...props} />,
        strong: ({node, ...props}) => <span className="font-bold text-blue-700 dark:text-blue-400" {...props} />,
        h1: ({node, ...props}) => <h3 className="text-lg font-bold mt-4 mb-2" {...props} />,
        h2: ({node, ...props}) => <h4 className="text-md font-bold mt-3 mb-1" {...props} />,
      }}
    >
      {content}
    </ReactMarkdown>
  );

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6 relative">
      
      {/* Left Panel: Location Selector */}
      <div className="w-full lg:w-80 bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col overflow-hidden shrink-0 z-20">
         <div className="p-5 border-b border-gray-100 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Discharge Points</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search drains, ghats..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-2 pl-10 pr-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
         </div>
         <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
            {filteredLocations.map(loc => (
              <div key={loc.id} className="mb-1">
                <button
                    onClick={() => {
                    setSelectedLocation(loc);
                    setShelters([]); // Clear map shelters on location change
                    setFastEmergency(null);
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all border ${
                    selectedLocation.id === loc.id 
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 ring-1 ring-blue-500' 
                        : 'bg-transparent border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                >
                    <div className="flex justify-between items-start mb-1">
                        <span className={`font-semibold text-sm ${selectedLocation.id === loc.id ? 'text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>
                        {loc.name}
                        </span>
                        {loc.status === 'critical' && <span className="w-2 h-2 bg-red-500 rounded-full mt-1.5"></span>}
                    </div>
                    <div className="text-xs text-gray-400 flex items-center gap-1">
                        <MapPin size={10} /> {loc.region}
                    </div>
                </button>
                
                {/* Action Buttons when selected */}
                {selectedLocation.id === loc.id && (
                    <div className="px-2 pb-2 animate-fade-in">
                        <button 
                            onClick={(e) => handleFindShelters(e, loc)}
                            disabled={shelterLoading}
                            className="w-full mt-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                            {shelterLoading ? <Loader2 size={12} className="animate-spin"/> : <ShieldCheck size={12} />}
                            Find Safe Shelters
                        </button>
                    </div>
                )}
              </div>
            ))}
         </div>
      </div>

      {/* Center: Map Container */}
      <div className="flex-1 relative rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-xl bg-gray-900">
         
         {/* 3D Map Background */}
         <div className="absolute inset-0 z-0">
            <YamunaDigitalTwin 
               selectedRegion={'All'} 
               onRegionSelect={() => {}}
               isFloodMode={analysisMode === 'emergency'}
               locations={[selectedLocation]} // Focus only on selected
               satelliteMode={true}
               setSatelliteMode={() => {}}
               shelters={shelters} // Pass safe shelters to the map
            />
         </div>

         {/* Floating Toggle Button (Always visible on Map) */}
         {!isReportOpen && (
            <button 
              onClick={() => setIsReportOpen(true)}
              className="absolute bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-bold shadow-xl shadow-blue-900/50 flex items-center gap-2 z-10 animate-bounce-in"
            >
               <BrainCircuit size={20} /> AI Analysis Report
            </button>
         )}

         {/* AI Analysis Sliding Panel */}
         <div className={`absolute top-0 right-0 bottom-0 w-full md:w-[480px] bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-2xl border-l border-white/20 dark:border-gray-700 flex flex-col z-30 transition-transform duration-300 ease-out transform ${isReportOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-start">
               <div>
                  <div className="flex items-center gap-2 text-xs font-bold opacity-80 uppercase tracking-wider mb-1">
                      <BrainCircuit size={14} /> AI Discharge Analysis
                  </div>
                  <h2 className="text-xl font-bold leading-tight">{selectedLocation.name}</h2>
                  <div className="flex gap-3 mt-3 text-xs">
                      <div className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">BOD: {selectedLocation.metrics.bod}</div>
                      <div className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">AMM: {selectedLocation.metrics.ammonia}</div>
                  </div>
               </div>
               <button 
                 onClick={() => setIsReportOpen(false)}
                 className="p-1 hover:bg-white/20 rounded-full transition-colors"
               >
                 <X size={24} />
               </button>
            </div>

            {/* AI Mode Selectors */}
            <div className="grid grid-cols-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 shrink-0">
               {[
                 { mode: 'pollution', icon: <AlertTriangle size={18} />, label: 'Pollution', color: 'text-red-500' },
                 { mode: 'engineer', icon: <HardHat size={18} />, label: 'Engineer', color: 'text-yellow-500' },
                 { mode: 'flow', icon: <Waves size={18} />, label: 'Flow Map', color: 'text-blue-500' },
                 { mode: 'emergency', icon: <LifeBuoy size={18} />, label: 'Survival', color: 'text-orange-500' },
                 { mode: 'route', icon: <Navigation size={18} />, label: 'Safe Route', color: 'text-green-500' },
               ].map((item) => (
                 <button
                   key={item.mode}
                   onClick={() => handleAnalyze(item.mode as AnalysisMode)}
                   className={`flex flex-col items-center justify-center py-3 px-1 transition-all ${
                     analysisMode === item.mode 
                       ? 'bg-white dark:bg-gray-900 border-b-2 border-blue-500 shadow-sm' 
                       : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                   }`}
                 >
                    <div className={`mb-1 ${analysisMode === item.mode ? item.color : 'text-gray-400'}`}>
                      {item.icon}
                    </div>
                    <span className={`text-[9px] font-bold uppercase ${analysisMode === item.mode ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>
                      {item.label}
                    </span>
                 </button>
               ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-gray-900 custom-scrollbar relative">
               {loading && !fastEmergency ? (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-gray-900 z-20">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
                    <p className="text-sm text-gray-500 font-medium animate-pulse">Analyzing satellite & sensor data...</p>
                 </div>
               ) : (
                 <div className="animate-fade-in space-y-6">
                    {/* FAST EMERGENCY SUMMARY (Shows instantly if available) */}
                    {fastEmergency && (
                      <div className="bg-red-600 text-white p-4 rounded-2xl shadow-lg animate-pulse">
                        <div className="flex items-center gap-2 mb-2 font-bold text-lg">
                          <Siren className="text-white" size={20} /> FAST ALERT
                        </div>
                        <h3 className="font-bold text-md mb-1">{fastEmergency.Quick_Status}</h3>
                        <p className="text-sm bg-black/20 p-2 rounded-lg">👉 {fastEmergency.Immediate_Action}</p>
                      </div>
                    )}

                    {/* Header for current view */}
                    {(analysisResult || shelters.length > 0) && !fastEmergency && (
                        <div className="flex items-center gap-2 mb-2">
                            <div className={`w-2 h-6 rounded-full ${
                                analysisMode === 'emergency' ? 'bg-red-500' :
                                analysisMode === 'engineer' ? 'bg-yellow-500' : 'bg-blue-500'
                            }`}></div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg uppercase tracking-wide">
                                {analysisMode === 'engineer' ? 'Engineering Solution' : analysisMode} Report
                            </h3>
                        </div>
                    )}
                    
                    {/* Render Safe Shelters List if available */}
                    {shelters.length > 0 && (
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl">
                         <h4 className="text-sm font-bold text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
                           <Home size={14} /> Nearby Safe Zones ({shelters.length})
                         </h4>
                         <p className="text-xs text-green-600 dark:text-green-400 mb-3 italic">Green markers plotted on map</p>
                         <div className="space-y-2">
                           {shelters.map((s, i) => (
                             <div key={i} className="flex justify-between text-xs text-green-700 dark:text-green-200 border-b border-green-200 dark:border-green-800/50 pb-1 last:border-0">
                               <span className="font-medium">{s.name}</span>
                               <span className="font-bold">{s.distance_km}</span>
                             </div>
                           ))}
                         </div>
                      </div>
                    )}

                    {analysisResult ? (
                        <div className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            {renderMarkdown(analysisResult)}
                        </div>
                    ) : shelters.length === 0 && !loading && !fastEmergency && (
                        // Fallback State if nothing is shown
                        <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 mt-10">
                            <BrainCircuit size={48} className="mb-4 opacity-20" />
                            <p className="text-sm max-w-[200px]">Select an AI mode above or click "Find Safe Shelters" to see data.</p>
                        </div>
                    )}
                 </div>
               )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 flex gap-3 shrink-0">
               <button className="flex-1 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                 Share Report
               </button>
               <button className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 dark:shadow-none flex items-center justify-center gap-2">
                 Notify Authorities <ChevronRight size={16} />
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default DischargeMap;