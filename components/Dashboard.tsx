
import React, { useState, useMemo } from 'react';
import { Activity, Droplet, AlertTriangle, Waves, CloudRain, Factory, Search, MapPin, Building2, ShieldAlert, Zap, Mic, MicOff, Loader2, MessageSquare } from 'lucide-react';
import MetricCard from './MetricCard';
import YamunaDigitalTwin from './YamunaDigitalTwin';
import { Region, VoiceCommandResponse } from '../types';
import { CRITICAL_LOCATIONS, GOV_PROJECTS } from '../constants';
import { processVoiceCommand } from '../services/geminiService';

const generateSparkline = () => Array.from({ length: 10 }, (_, i) => ({ value: Math.random() * 100 }));

interface DashboardProps {
  onNavigate?: (page: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isFloodMode, setIsFloodMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [satelliteMode, setSatelliteMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [lastVoiceResponse, setLastVoiceResponse] = useState<string | null>(null);

  // Filter logic for search and region
  const filteredLocations = useMemo(() => {
    let filtered = CRITICAL_LOCATIONS;
    
    if (selectedRegion !== 'All') {
      filtered = filtered.filter(l => l.region === selectedRegion);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(l => 
        l.name.toLowerCase().includes(q) || 
        l.type.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [selectedRegion, searchQuery]);

  // Get active sensor data from the first visible location for the metric cards
  const activeLocation = filteredLocations.length > 0 ? filteredLocations[0] : CRITICAL_LOCATIONS[0];

  const toggleFloodSim = () => setIsFloodMode(!isFloodMode);

  // Calculate risk based on active location or general data
  const floodRiskLevel = isFloodMode ? 'HIGH' : 'LOW';
  const foamRiskLevel = activeLocation.metrics.ammonia > 10 ? 'HIGH' : 'MEDIUM';

  // --- Speech Synthesis Helper ---
  const speakText = (text: string) => {
    window.speechSynthesis.cancel(); // Stop previous
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  // --- Voice Interaction Logic ---
  const handleVoiceInteraction = () => {
    // Cancel any active speech
    window.speechSynthesis.cancel();
    setLastVoiceResponse(null);

    if (isListening) {
      setIsListening(false);
      return;
    }

    // Browser Compatibility Check
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Voice command features are not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN'; // Better for Hinglish
    recognition.continuous = false; // Stop after one sentence
    recognition.interimResults = false;

    try {
      recognition.start();
      setIsListening(true);
    } catch (e) {
      console.error("Microphone start error", e);
      setIsListening(false);
      alert("Microphone access denied or error starting.");
    }

    recognition.onresult = async (event: any) => {
      setIsListening(false);
      
      if (event.results.length === 0) return;
      
      const command = event.results[0][0].transcript;
      console.log("HEARD COMMAND:", command); // Debug

      if (!command || command.trim() === '') return;

      setSearchQuery(command); 
      setIsProcessingVoice(true);

      try {
        const response: VoiceCommandResponse | null = await processVoiceCommand(command);
        setIsProcessingVoice(false);

        if (response) {
          setLastVoiceResponse(response.Spoken_Response);
          
          // Speak response
          speakText(response.Spoken_Response);

          // Handle Actions
          if (response.Page_To_Open && onNavigate) {
            const pageMap: {[key: string]: string} = {
              'SOS_Page': 'alerts',
              'Alerts_Page': 'alerts',
              'Discharge_Map': 'map',
              'SafeRoute_Map': 'map',
              'Shelters_List': 'map', 
              'Command_Center': 'dashboard'
            };
            const target = pageMap[response.Page_To_Open] || 'dashboard';
            // Small delay to let speech start before navigating
            setTimeout(() => onNavigate(target), 1500);
          }
          
          if (response.Action_Type === 'SOS') {
            alert(`FAST SOS ACTIVATED: ${response.Spoken_Response}`);
          }
        } else {
            const errMsg = "I'm sorry, I couldn't process that command.";
            setLastVoiceResponse(errMsg);
            speakText(errMsg);
        }
      } catch (err) {
        console.error(err);
        setIsProcessingVoice(false);
        const errorMsg = "Connection error. Please try again.";
        setLastVoiceResponse(errorMsg);
        speakText(errorMsg);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
      setIsProcessingVoice(false);
      if (event.error === 'not-allowed') {
        alert("Please allow microphone access to use voice commands.");
      }
    };
    
    recognition.onnomatch = () => {
      setIsListening(false);
      setIsProcessingVoice(false);
      alert("I didn't catch that. Please try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  return (
    <div className="space-y-8 pb-20">
      
      {/* Header & Search */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Yamuna Command Center</h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">Real-time water quality, pollution & flood prediction</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto items-center relative">
             
             {/* Search Bar */}
             <div className="relative group flex-1 md:w-72">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600" size={18} />
               <input 
                 type="text" 
                 placeholder="Search drains, ghats, areas..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all placeholder-gray-400"
               />
             </div>

             {/* Voice Assistant Button */}
             <div className="relative">
                <button 
                onClick={handleVoiceInteraction}
                className={`p-2.5 rounded-xl transition-all shadow-sm border flex-shrink-0 ${
                    isListening 
                    ? 'bg-red-500 text-white border-red-600 animate-pulse' 
                    : isProcessingVoice 
                        ? 'bg-blue-100 text-blue-600 border-blue-200'
                        : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
                title="Voice Assistant"
                >
                {isListening ? (
                    <MicOff size={20} />
                ) : isProcessingVoice ? (
                    <Loader2 size={20} className="animate-spin" />
                ) : (
                    <Mic size={20} />
                )}
                </button>
                
                {/* Visual Response Bubble */}
                {lastVoiceResponse && (
                    <div className="absolute top-full right-0 mt-3 w-64 bg-blue-600 text-white p-3 rounded-2xl rounded-tr-none shadow-xl z-50 text-sm animate-fade-in">
                        <div className="flex items-start gap-2">
                            <MessageSquare size={16} className="mt-1 flex-shrink-0 text-blue-200" />
                            <p>{lastVoiceResponse}</p>
                        </div>
                        <button 
                            onClick={() => setLastVoiceResponse(null)}
                            className="absolute -top-2 -right-2 bg-gray-900 text-white rounded-full p-1 w-5 h-5 flex items-center justify-center text-xs hover:bg-black"
                        >
                            ×
                        </button>
                    </div>
                )}
             </div>

             <button 
               onClick={toggleFloodSim}
               className={`px-4 py-2 rounded-xl font-medium text-sm transition-all flex items-center gap-2 whitespace-nowrap ${isFloodMode ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'}`}
             >
               <CloudRain size={16} />
               {isFloodMode ? 'Flood Active' : 'Flood Sim'}
             </button>
          </div>
        </div>

        {/* Voice Status Indicator */}
        {(isListening || isProcessingVoice) && (
           <div className="flex justify-center">
              <div className="bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg animate-fade-in">
                 {isListening ? (
                    <>
                       <span className="w-2 h-2 bg-white rounded-full animate-ping"></span> Listening...
                    </>
                 ) : (
                    <>
                       <Loader2 size={12} className="animate-spin" /> FAST AI Processing...
                    </>
                 )}
              </div>
           </div>
        )}

        {/* Scrolling Region Menu */}
        <div className="flex overflow-x-auto pb-2 gap-3 no-scrollbar mask-linear">
          <button 
            onClick={() => setSelectedRegion('All')}
            className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
              selectedRegion === 'All' 
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white' 
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            All Locations
          </button>
          {Object.values(Region).map((region) => (
             <button 
               key={region}
               onClick={() => setSelectedRegion(region)}
               className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
                 selectedRegion === region 
                   ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                   : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
               }`}
             >
               {region}
             </button>
          ))}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-[700px]">
        
        {/* Left Column: Location List (Scrollable) - Spans 3 columns */}
        <div className="xl:col-span-3 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden h-full transition-colors">
           <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 dark:text-white">Live Locations</h3>
              <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-md">{filteredLocations.length}</span>
           </div>
           <div className="overflow-y-auto flex-1 p-2 space-y-1 custom-scrollbar">
              {filteredLocations.map((loc) => (
                <div key={loc.id} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-2xl transition-colors cursor-pointer group border border-transparent hover:border-gray-100 dark:hover:border-gray-600">
                   <div className="flex justify-between items-start mb-1">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 line-clamp-1">{loc.name}</h4>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                        loc.status === 'critical' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' : 
                        loc.status === 'warning' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' : 
                        'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      }`}>
                        {loc.status.toUpperCase()}
                      </span>
                   </div>
                   <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 mb-2">
                      <MapPin size={12} /> {loc.region.replace(' Delhi', '')}
                   </div>
                   <div className="grid grid-cols-3 gap-1 bg-gray-100/50 dark:bg-gray-900/50 p-2 rounded-lg">
                      <div className="text-center">
                        <div className="text-[10px] text-gray-400 dark:text-gray-500">BOD</div>
                        <div className={`font-bold text-xs ${loc.metrics.bod > 30 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>{loc.metrics.bod}</div>
                      </div>
                      <div className="text-center border-l border-gray-200 dark:border-gray-700">
                        <div className="text-[10px] text-gray-400 dark:text-gray-500">DO</div>
                        <div className={`font-bold text-xs ${loc.metrics.do < 2 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>{loc.metrics.do}</div>
                      </div>
                      <div className="text-center border-l border-gray-200 dark:border-gray-700">
                        <div className="text-[10px] text-gray-400 dark:text-gray-500">Amm.</div>
                        <div className="font-bold text-xs text-gray-700 dark:text-gray-300">{loc.metrics.ammonia}</div>
                      </div>
                   </div>
                </div>
              ))}
              {filteredLocations.length === 0 && (
                <div className="text-center p-10 text-gray-400">
                   <p>No locations found matching "{searchQuery}"</p>
                </div>
              )}
           </div>
        </div>

        {/* Middle: Digital Twin Map - Spans 6 columns */}
        <div className="xl:col-span-6 h-full rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 relative">
           <YamunaDigitalTwin 
             selectedRegion={selectedRegion} 
             onRegionSelect={setSelectedRegion}
             isFloodMode={isFloodMode}
             locations={CRITICAL_LOCATIONS}
             satelliteMode={satelliteMode}
             setSatelliteMode={setSatelliteMode}
           />
        </div>

        {/* Right Column: Risk Prediction & Alerts - Spans 3 columns */}
        <div className="xl:col-span-3 flex flex-col gap-4 h-full">
            {/* Risk Cards */}
            <div className="bg-gray-900 dark:bg-black rounded-3xl p-5 text-white shadow-xl border border-gray-800">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <ShieldAlert className="text-yellow-400" /> Risk Prediction
                </h3>
                <div className="grid grid-cols-2 gap-3">
                   <div className={`rounded-2xl p-4 flex flex-col items-center justify-center gap-2 border ${isFloodMode ? 'bg-red-900/50 border-red-500' : 'bg-white/10 border-white/5'}`}>
                      <Droplet size={24} className={isFloodMode ? "text-red-400" : "text-green-400"} />
                      <div className="text-xs text-gray-400 uppercase font-bold">Flood Risk</div>
                      <div className={`text-xl font-bold ${isFloodMode ? "text-red-400" : "text-green-400"}`}>
                        {floodRiskLevel}
                      </div>
                   </div>
                   <div className={`rounded-2xl p-4 flex flex-col items-center justify-center gap-2 border ${foamRiskLevel === 'HIGH' ? 'bg-orange-900/50 border-orange-500' : 'bg-white/10 border-white/5'}`}>
                      <Waves size={24} className="text-yellow-400" />
                      <div className="text-xs text-gray-400 uppercase font-bold">Foam Risk</div>
                      <div className="text-xl font-bold text-yellow-400">
                        {foamRiskLevel}
                      </div>
                   </div>
                </div>
                <div className="mt-4 pt-4 border-t border-white/10">
                   <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Community Alerts</h4>
                   <p className="text-xs text-gray-300">No active evacuation orders. Moderate foam expected near Kalindi Kunj due to ammonia spike.</p>
                </div>
            </div>

             {/* AI Suggestions */}
             <div className="flex-1 bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col transition-colors">
                <h3 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <Zap size={18} className="text-blue-600 dark:text-blue-400" /> AI Suggestions
                </h3>
                <div className="space-y-3 overflow-y-auto custom-scrollbar pr-2">
                   <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl border border-blue-100 dark:border-blue-800">
                      <p className="text-xs text-blue-800 dark:text-blue-300 font-medium">Deploy drone team to {activeLocation.name} to check for illegal discharge.</p>
                   </div>
                   <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-xl border border-orange-100 dark:border-orange-800">
                      <p className="text-xs text-orange-800 dark:text-orange-300 font-medium">Ammonia levels high at Okhla. Increase aeration at treatment plant.</p>
                   </div>
                   <div className="bg-gray-50 dark:bg-gray-700/30 p-3 rounded-xl border border-gray-100 dark:border-gray-600">
                      <p className="text-xs text-gray-600 dark:text-gray-300 font-medium">Scheduled maintenance required for Sensor S-204 in East Delhi.</p>
                   </div>
                </div>
             </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div>
        <div className="flex justify-between items-center mb-4">
           <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
             <Activity size={20} className="text-blue-600 dark:text-blue-400" />
             Live Metrics: <span className="text-gray-500 dark:text-gray-400 font-normal">{activeLocation.name}</span>
           </h3>
           <span className="text-xs text-gray-400">Last updated: Just now</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard 
            title="BOD Level" 
            value={activeLocation.metrics.bod} 
            unit="mg/L" 
            status={activeLocation.metrics.bod > 30 ? 'critical' : activeLocation.metrics.bod > 10 ? 'warning' : 'optimal'} 
            data={generateSparkline()} 
            icon={<Activity size={20} className="text-gray-600 dark:text-gray-400"/>}
            description="Biological Oxygen Demand"
          />
          <MetricCard 
            title="Dissolved Oxygen" 
            value={activeLocation.metrics.do} 
            unit="mg/L" 
            status={activeLocation.metrics.do < 3 ? 'critical' : 'optimal'} 
            data={generateSparkline()} 
            icon={<Droplet size={20} className="text-gray-600 dark:text-gray-400"/>}
            description="Critical for aquatic life"
          />
          <MetricCard 
            title="Turbidity" 
            value={activeLocation.metrics.turbidity} 
            unit="NTU" 
            status={activeLocation.metrics.turbidity > 50 ? 'critical' : 'warning'} 
            data={generateSparkline()} 
            icon={<Waves size={20} className="text-gray-600 dark:text-gray-400"/>}
            description="Water clarity index"
          />
          <MetricCard 
            title="Ammonia" 
            value={activeLocation.metrics.ammonia} 
            unit="ppm" 
            status={activeLocation.metrics.ammonia > 1 ? 'critical' : 'warning'} 
            data={generateSparkline()} 
            icon={<Factory size={20} className="text-gray-600 dark:text-gray-400"/>}
            description="Industrial effluent indicator"
          />
        </div>
      </div>

      {/* Government Projects Section */}
      <div className="pt-4">
         <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Building2 className="text-blue-600 dark:text-blue-400" /> Government Initiatives & Action Plans
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {GOV_PROJECTS.map(project => (
               <div key={project.id} className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 dark:bg-blue-900/10 rounded-bl-[100px] -mr-6 -mt-6 z-0 transition-transform group-hover:scale-110"></div>
                  <div className="relative z-10">
                     <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide ${
                           project.status === 'Active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 
                           project.status === 'Completed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                        }`}>
                           {project.status}
                        </span>
                        <span className="text-xs font-bold text-gray-400 dark:text-gray-500">{project.agency}</span>
                     </div>
                     <h4 className="font-bold text-gray-900 dark:text-white leading-tight mb-2 h-10">{project.title}</h4>
                     <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">{project.impact}</p>
                     
                     {/* Progress Bar */}
                     <div className="mb-4">
                        <div className="flex justify-between text-[10px] text-gray-500 dark:text-gray-400 mb-1">
                           <span>Progress</span>
                           <span className="font-bold">{project.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                           <div className="h-full bg-blue-600 dark:bg-blue-500 rounded-full" style={{ width: `${project.progress}%` }}></div>
                        </div>
                     </div>
                     
                     <div className="flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 p-2 rounded-lg inline-block">
                        Budget: <span className="text-gray-500 dark:text-gray-400 font-normal">{project.budget}</span>
                     </div>
                  </div>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default Dashboard;