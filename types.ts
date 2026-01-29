
export enum Region {
  NORTH = 'North Delhi',
  EAST = 'East Delhi',
  WEST = 'West Delhi',
  SOUTH = 'South Delhi',
  CENTRAL = 'Central Delhi'
}

export type LocationType = 'drain' | 'barrage' | 'ghat' | 'industrial' | 'river_section';

export interface LocationNode {
  id: string;
  name: string;
  type: LocationType;
  region: Region;
  coordinates: { x: number; y: number }; // Percentage for the 3D map
  metrics: {
    bod: number;
    cod: number;
    do: number;
    turbidity: number;
    ammonia: number;
  };
  status: 'optimal' | 'warning' | 'critical';
  description: string;
}

export interface SensorData {
  id: string;
  location: { lat: number; lng: number; region: Region };
  timestamp: string;
  metrics: {
    bod: number; // Biological Oxygen Demand (mg/L)
    cod: number; // Chemical Oxygen Demand (mg/L)
    do: number;  // Dissolved Oxygen (mg/L)
    turbidity: number; // NTU
    ph: number;
    ammonia: number;
  };
  status: 'optimal' | 'warning' | 'critical';
}

export interface Incident {
  id: string;
  type: 'illegal_discharge' | 'foam' | 'trash' | 'flood_risk';
  severity: 'low' | 'medium' | 'high';
  location: string;
  coordinates: { lat: number; lng: number };
  verified: boolean;
  imageUrl?: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isTyping?: boolean;
}

export interface GovProject {
  id: string;
  title: string;
  agency: string;
  status: 'Active' | 'Planned' | 'Completed';
  progress: number;
  impact: string;
  budget: string;
}

export interface CommunityPost {
  id: string;
  user: string;
  avatar: string; // Initials or url
  type: 'Foam' | 'Plastic Waste' | 'Illegal Discharge' | 'Sewage Leak';
  content: string;
  location: string;
  timestamp: string;
  severity: 'Low' | 'Medium' | 'High';
  aiVerified: boolean;
  upvotes: number;
  imageUrl?: string;
}

export interface Alert {
  id: string;
  title: string;
  location: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  type: 'Flood' | 'Foam' | 'Pollution' | 'Sewage';
  timestamp: string;
}

export type AnalysisMode = 'pollution' | 'engineer' | 'flow' | 'emergency' | 'route';

export interface VoiceCommandResponse {
  Action_Type: 'SOS' | 'SafeRoute' | 'Data' | 'Navigation' | 'OpenPage' | 'Contact';
  Spoken_Response: string;
  Page_To_Open?: string;
  Emergency_Trigger: 'yes' | 'no';
  SafeRoute_Instructions?: string;
  Recommended_Shelters?: string;
  Emergency_Numbers?: string;
}

export interface SafeShelter {
  name: string;
  lat: number;
  lng: number;
  distance_km: string;
  zone: string;
  directions: string;
}

// --- FAST AI TYPES ---

export interface FastEmergencyResponse {
  Quick_Status: string;
  Immediate_Action: string;
}

export interface FastRouteResponse {
  Nearest_Shelter: string;
  Distance: string;
  Quick_Direction: string;
}

export interface FastVoiceResponse {
  Quick_Hinglish_Response: string;
  Action_Type: string;
  SOS_Trigger: string;
  Quick_Safe_Route?: string;
}