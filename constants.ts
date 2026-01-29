
import { Region, SensorData, Incident, LocationNode, GovProject, CommunityPost, Alert } from './types';

// Mock Sensor Data (Legacy for charts)
export const MOCK_SENSORS: SensorData[] = [
  {
    id: 'S-101',
    location: { lat: 28.7041, lng: 77.1025, region: Region.NORTH },
    timestamp: new Date().toISOString(),
    metrics: { bod: 3.2, cod: 15, do: 6.5, turbidity: 12, ph: 7.2, ammonia: 0.5 },
    status: 'optimal'
  },
  {
    id: 'S-204',
    location: { lat: 28.6139, lng: 77.2090, region: Region.EAST },
    timestamp: new Date().toISOString(),
    metrics: { bod: 12.5, cod: 80, do: 2.1, turbidity: 45, ph: 8.1, ammonia: 2.3 },
    status: 'warning'
  },
  {
    id: 'S-305',
    location: { lat: 28.5355, lng: 77.3910, region: Region.SOUTH },
    timestamp: new Date().toISOString(),
    metrics: { bod: 45.0, cod: 250, do: 0.2, turbidity: 110, ph: 9.0, ammonia: 12.5 },
    status: 'critical'
  }
];

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'INC-001',
    type: 'illegal_discharge',
    severity: 'high',
    location: 'Najafgarh Drain',
    coordinates: { lat: 28.6, lng: 77.1 },
    verified: true,
    timestamp: '2 hrs ago'
  },
  {
    id: 'INC-002',
    type: 'foam',
    severity: 'medium',
    location: 'Kalindi Kunj',
    coordinates: { lat: 28.5, lng: 77.3 },
    verified: true,
    timestamp: '30 mins ago'
  }
];

// --- EMERGENCY DATA ---
export const EMERGENCY_CONTACTS = {
  police: '100',
  fire: '101',
  ambulance: '102',
  floodControl: '1077',
  disasterManagement: '108'
};

// Expanded Shelter Database for Zone-Based Locator
export const SHELTERS = [
  // --- North Delhi ---
  { name: "Majnu Ka Tila Safe Point", region: "North Delhi", type: "Safe Point", lat: 28.7096, lng: 77.2210 },
  { name: "Vidhan Sabha Metro Station (Elevated)", region: "North Delhi", type: "Metro Station", lat: 28.6973, lng: 77.2249 },
  { name: "Civil Lines Govt School Shelter", region: "North Delhi", type: "School", lat: 28.6824, lng: 77.2273 },
  { name: "Kashmere Gate Metro (Upper Level)", region: "North Delhi", type: "Metro Station", lat: 28.6679, lng: 77.2274 },
  { name: "Nigambodh Ghat Shelter Camp", region: "North Delhi", type: "Shelter Camp", lat: 28.6636, lng: 77.2400 },

  // --- East Delhi ---
  { name: "Akshardham Metro Station (Elevated)", region: "East Delhi", type: "Metro Station", lat: 28.61298, lng: 77.27727 },
  { name: "Yamuna Sports Complex Shelter", region: "East Delhi", type: "Stadium", lat: 28.63985, lng: 77.30420 },
  { name: "Mayur Vihar Govt School Relief Camp", region: "East Delhi", type: "School", lat: 28.61200, lng: 77.29550 },
  { name: "Vivek Vihar Community Center", region: "East Delhi", type: "Community Center", lat: 28.6701, lng: 77.3116 },
  { name: "Shakarpur Community Shelter", region: "East Delhi", type: "Shelter", lat: 28.6286, lng: 77.2788 },

  // --- South Delhi ---
  { name: "Sarai Kale Khan Relief Camp", region: "South Delhi", type: "Relief Camp", lat: 28.58870, lng: 77.24320 },
  { name: "Nizamuddin Community Center", region: "South Delhi", type: "Community Center", lat: 28.58972, lng: 77.25041 },
  { name: "Lajpat Nagar Metro (Upper Level)", region: "South Delhi", type: "Metro Station", lat: 28.5673, lng: 77.2433 },
  { name: "Kalkaji Mandir Metro (High Level)", region: "South Delhi", type: "Metro Station", lat: 28.5495, lng: 77.2533 },
  { name: "JLN Stadium Gate 8 Shelter Area", region: "South Delhi", type: "Stadium", lat: 28.5817, lng: 77.2345 },

  // --- West Delhi ---
  { name: "Tilak Nagar Govt School Relief Camp", region: "West Delhi", type: "School", lat: 28.6360, lng: 77.0865 },
  { name: "Rajouri Garden Metro (Elevated)", region: "West Delhi", type: "Metro Station", lat: 28.6433, lng: 77.1212 },
  { name: "Moti Nagar Rain Shelter Point", region: "West Delhi", type: "Safe Point", lat: 28.6590, lng: 77.1464 },
  { name: "Paschim Vihar Community Hall", region: "West Delhi", type: "Community Hall", lat: 28.6774, lng: 77.0901 },
  { name: "Janakpuri District Center Shelter", region: "West Delhi", type: "Shelter", lat: 28.6210, lng: 77.0848 },

  // --- Central Delhi ---
  { name: "Supreme Court Metro (Upper Level Safe Spot)", region: "Central Delhi", type: "Metro Station", lat: 28.62580, lng: 77.24100 },
  { name: "ITO Skywalk Safe Point", region: "Central Delhi", type: "Safe Point", lat: 28.6279, lng: 77.2424 },
  { name: "Delhi Gate Relief Camp", region: "Central Delhi", type: "Relief Camp", lat: 28.6412, lng: 77.2406 },
  { name: "Pragati Maidan Gate 10 High Ground", region: "Central Delhi", type: "High Ground", lat: 28.6189, lng: 77.2437 },
  { name: "Bhairon Marg Shelter Point", region: "Central Delhi", type: "Shelter", lat: 28.6151, lng: 77.2414 }
];

// --- GOVERNMENT PROJECTS ---

export const GOV_PROJECTS: GovProject[] = [
  {
    id: 'GP-01',
    title: 'Interceptor Sewer Project (ISP)',
    agency: 'Delhi Jal Board',
    status: 'Active',
    progress: 92,
    impact: 'Traps sewage from Najafgarh & Shahdara drains before entering Yamuna.',
    budget: '₹2,454 Cr'
  },
  {
    id: 'GP-02',
    title: 'Yamuna Action Plan Phase III',
    agency: 'NMCG',
    status: 'Active',
    progress: 65,
    impact: 'Rehabilitating trunk sewers and rising mains in Kondli & Rithala.',
    budget: '₹1,656 Cr'
  },
  {
    id: 'GP-03',
    title: 'Eco-Task Force Afforestation',
    agency: 'Territorial Army',
    status: 'Active',
    progress: 78,
    impact: 'Planting native species along floodplains to reduce soil erosion.',
    budget: '₹45 Cr'
  },
  {
    id: 'GP-04',
    title: 'Coronation Pillar STP',
    agency: 'DJB',
    status: 'Completed',
    progress: 100,
    impact: 'Treats 70 MGD of wastewater from North Delhi. State-of-the-art technology.',
    budget: '₹515 Cr'
  },
  {
    id: 'GP-05',
    title: 'High-Resolution Monitoring',
    agency: 'DPCC',
    status: 'Planned',
    progress: 15,
    impact: 'Installation of real-time monitoring stations at 25 new locations.',
    budget: '₹12 Cr'
  }
];

// --- COMMUNITY POSTS ---
export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'P-1',
    user: 'Ravi Kumar',
    avatar: 'RK',
    type: 'Illegal Discharge',
    content: 'Dark black water entering from the small drain near Geeta Colony ghat. Smells like chemicals.',
    location: 'Geeta Colony',
    timestamp: '20 mins ago',
    severity: 'High',
    aiVerified: true,
    upvotes: 45
  },
  {
    id: 'P-2',
    user: 'Anita Desai',
    avatar: 'AD',
    type: 'Foam',
    content: 'Heavy foaming observed at Kalindi Kunj bridge this morning. Visibility is low.',
    location: 'Kalindi Kunj',
    timestamp: '1 hour ago',
    severity: 'Medium',
    aiVerified: true,
    upvotes: 120
  },
  {
    id: 'P-3',
    user: 'Vikram Singh',
    avatar: 'VS',
    type: 'Plastic Waste',
    content: 'Huge pile of plastic bottles accumulating near the barrage gates. Needs immediate cleanup.',
    location: 'Wazirabad Barrage',
    timestamp: '3 hours ago',
    severity: 'Low',
    aiVerified: false,
    upvotes: 12
  },
  {
    id: 'P-4',
    user: 'Priya Sharma',
    avatar: 'PS',
    type: 'Sewage Leak',
    content: 'Main sewer line seems to be overflowing into the storm drain.',
    location: 'Okhla Vihar',
    timestamp: '5 hours ago',
    severity: 'High',
    aiVerified: true,
    upvotes: 89
  }
];

// --- ALERTS ---
export const MOCK_ALERTS: Alert[] = [
  {
    id: 'A-1',
    title: 'Ammonia Spike Detected',
    location: 'Okhla Barrage',
    severity: 'HIGH',
    type: 'Pollution',
    timestamp: '10 mins ago'
  },
  {
    id: 'A-2',
    title: 'Water Level Rising',
    location: 'Old Iron Bridge',
    severity: 'MEDIUM',
    type: 'Flood',
    timestamp: '45 mins ago'
  },
  {
    id: 'A-3',
    title: 'Untreated Discharge',
    location: 'Shahdara Drain',
    severity: 'HIGH',
    type: 'Sewage',
    timestamp: '1 hr ago'
  }
];

// --- COMPREHENSIVE LOCATION LIST (30+ Items) ---

export const CRITICAL_LOCATIONS: LocationNode[] = [
  // --- NORTH DELHI ---
  {
    id: 'L-01',
    name: 'Palla Check Post',
    type: 'river_section',
    region: Region.NORTH,
    coordinates: { x: 40, y: 5 },
    metrics: { bod: 2.1, cod: 10, do: 8.5, turbidity: 5, ammonia: 0.2 },
    status: 'optimal',
    description: 'Enter point of Yamuna in Delhi. Baseline clean.'
  },
  {
    id: 'L-02',
    name: 'Wazirabad Barrage',
    type: 'barrage',
    region: Region.NORTH,
    coordinates: { x: 45, y: 12 },
    metrics: { bod: 6.5, cod: 30, do: 4.5, turbidity: 18, ammonia: 0.9 },
    status: 'warning',
    description: 'Pollution load begins increasing downstream.'
  },
  {
    id: 'L-03',
    name: 'Najafgarh Drain Outfall',
    type: 'drain',
    region: Region.NORTH,
    coordinates: { x: 30, y: 15 },
    metrics: { bod: 55, cod: 280, do: 0, turbidity: 120, ammonia: 18 },
    status: 'critical',
    description: 'Largest polluter. Discharges downstream of Wazirabad.'
  },
  {
    id: 'L-04',
    name: 'Jahangirpuri Drain',
    type: 'drain',
    region: Region.NORTH,
    coordinates: { x: 35, y: 14 },
    metrics: { bod: 40, cod: 180, do: 0.5, turbidity: 90, ammonia: 12 },
    status: 'critical',
    description: 'Untreated domestic sewage discharge.'
  },
  {
    id: 'L-05',
    name: 'Timarpur Drain',
    type: 'drain',
    region: Region.NORTH,
    coordinates: { x: 42, y: 18 },
    metrics: { bod: 35, cod: 160, do: 0.8, turbidity: 85, ammonia: 9 },
    status: 'critical',
    description: 'Urban runoff and sewage.'
  },
  {
    id: 'L-06',
    name: 'Magazine Road Drain',
    type: 'drain',
    region: Region.NORTH,
    coordinates: { x: 43, y: 20 },
    metrics: { bod: 32, cod: 150, do: 0.9, turbidity: 80, ammonia: 8 },
    status: 'critical',
    description: 'Near Majnu Ka Tila.'
  },
  {
    id: 'L-07',
    name: 'Nigambodh Ghat',
    type: 'ghat',
    region: Region.NORTH,
    coordinates: { x: 48, y: 22 },
    metrics: { bod: 25, cod: 120, do: 2.0, turbidity: 95, ammonia: 5 },
    status: 'warning',
    description: 'Cremation waste and sludge accumulation.'
  },
  {
    id: 'L-08',
    name: 'Kudesia Ghat',
    type: 'ghat',
    region: Region.NORTH,
    coordinates: { x: 47, y: 24 },
    metrics: { bod: 22, cod: 110, do: 2.2, turbidity: 70, ammonia: 4 },
    status: 'warning',
    description: 'Boat jetty – sludge accumulation.'
  },
  {
    id: 'L-09',
    name: 'Metcalf House Drain',
    type: 'drain',
    region: Region.NORTH,
    coordinates: { x: 44, y: 21 },
    metrics: { bod: 28, cod: 140, do: 1.2, turbidity: 70, ammonia: 7 },
    status: 'warning',
    description: 'Pollution input near Civil Lines.'
  },

  // --- CENTRAL / WEST (Old Delhi, ITO) ---
  {
    id: 'L-10',
    name: 'Sen Nursing Home Drain',
    type: 'drain',
    region: Region.WEST,
    coordinates: { x: 46, y: 28 },
    metrics: { bod: 42, cod: 210, do: 0.1, turbidity: 100, ammonia: 14 },
    status: 'critical',
    description: 'Near ISBT Kashmere Gate.'
  },
  {
    id: 'L-11',
    name: 'IDGAH Drain',
    type: 'drain',
    region: Region.WEST,
    coordinates: { x: 45, y: 29 },
    metrics: { bod: 38, cod: 190, do: 0.3, turbidity: 90, ammonia: 11 },
    status: 'critical',
    description: 'Near Qudsia Ghat.'
  },
  {
    id: 'L-12',
    name: 'WHO Building Drain',
    type: 'drain',
    region: Region.WEST,
    coordinates: { x: 49, y: 32 },
    metrics: { bod: 26, cod: 110, do: 1.5, turbidity: 65, ammonia: 5 },
    status: 'warning',
    description: 'Near Civil Lines.'
  },
  {
    id: 'L-13',
    name: 'Ishwar Saran Ghat',
    type: 'ghat',
    region: Region.CENTRAL,
    coordinates: { x: 48, y: 30 },
    metrics: { bod: 24, cod: 100, do: 2.1, turbidity: 60, ammonia: 4.5 },
    status: 'warning',
    description: 'Yamuna Bazar area.'
  },
  {
    id: 'L-14',
    name: 'ITO Chhat Ghat',
    type: 'ghat',
    region: Region.CENTRAL,
    coordinates: { x: 50, y: 35 },
    metrics: { bod: 22, cod: 90, do: 2.5, turbidity: 60, ammonia: 4 },
    status: 'warning',
    description: 'Popular spot for Chhath Puja.'
  },
  {
    id: 'L-15',
    name: 'Nizamuddin Bridge',
    type: 'river_section',
    region: Region.CENTRAL,
    coordinates: { x: 52, y: 40 },
    metrics: { bod: 32, cod: 145, do: 1.2, turbidity: 80, ammonia: 8 },
    status: 'critical',
    description: 'High traffic river stretch.'
  },

  // --- EAST DELHI ---
  {
    id: 'L-16',
    name: 'Shahdara Drain Outfall',
    type: 'drain',
    region: Region.EAST,
    coordinates: { x: 60, y: 30 },
    metrics: { bod: 50, cod: 240, do: 0, turbidity: 130, ammonia: 16 },
    status: 'critical',
    description: 'Near Geeta Colony. Major untreated waste.'
  },
  {
    id: 'L-17',
    name: 'Geeta Colony Ghat',
    type: 'ghat',
    region: Region.EAST,
    coordinates: { x: 58, y: 33 },
    metrics: { bod: 28, cod: 130, do: 1.8, turbidity: 75, ammonia: 6 },
    status: 'warning',
    description: 'Religious activities and domestic waste.'
  },
  {
    id: 'L-18',
    name: 'Laxmi Nagar - Akshardham',
    type: 'river_section',
    region: Region.EAST,
    coordinates: { x: 62, y: 38 },
    metrics: { bod: 30, cod: 140, do: 1.5, turbidity: 80, ammonia: 7 },
    status: 'warning',
    description: 'River stretch near Akshardham Temple.'
  },
  {
    id: 'L-19',
    name: 'Yamuna Bank Depot',
    type: 'industrial',
    region: Region.EAST,
    coordinates: { x: 60, y: 42 },
    metrics: { bod: 18, cod: 70, do: 3.0, turbidity: 40, ammonia: 3 },
    status: 'warning',
    description: 'Metro cleaning yard runoff zone.'
  },
  {
    id: 'L-20',
    name: 'Mayur Vihar Ph-1 Drain',
    type: 'drain',
    region: Region.EAST,
    coordinates: { x: 65, y: 45 },
    metrics: { bod: 35, cod: 170, do: 0.5, turbidity: 90, ammonia: 10 },
    status: 'critical',
    description: 'Junction drain entering main stream.'
  },
  {
    id: 'L-21',
    name: 'Patparganj Ind. Area',
    type: 'industrial',
    region: Region.EAST,
    coordinates: { x: 68, y: 40 },
    metrics: { bod: 45, cod: 220, do: 0.2, turbidity: 110, ammonia: 15 },
    status: 'critical',
    description: 'Industrial effluent spillover area.'
  },
  {
    id: 'L-22',
    name: 'Anand Vihar Outfall',
    type: 'drain',
    region: Region.EAST,
    coordinates: { x: 70, y: 35 },
    metrics: { bod: 48, cod: 230, do: 0.1, turbidity: 115, ammonia: 14 },
    status: 'critical',
    description: 'Karkardooma Sewage Outfall Belt.'
  },

  // --- SOUTH DELHI (Okhla / Kalindi Kunj) ---
  {
    id: 'L-23',
    name: 'Okhla Barrage',
    type: 'barrage',
    region: Region.SOUTH,
    coordinates: { x: 55, y: 60 },
    metrics: { bod: 45, cod: 200, do: 0.1, turbidity: 140, ammonia: 15 },
    status: 'critical',
    description: 'Heavy foam + sewage. Critical point.'
  },
  {
    id: 'L-24',
    name: 'Kalindi Kunj Bridge',
    type: 'river_section',
    region: Region.SOUTH,
    coordinates: { x: 52, y: 65 },
    metrics: { bod: 50, cod: 220, do: 0, turbidity: 150, ammonia: 18 },
    status: 'critical',
    description: 'Severe foaming visible in winters.'
  },
  {
    id: 'L-25',
    name: 'Kalindi Kunj Ghat',
    type: 'ghat',
    region: Region.SOUTH,
    coordinates: { x: 53, y: 63 },
    metrics: { bod: 48, cod: 210, do: 0.1, turbidity: 145, ammonia: 16 },
    status: 'critical',
    description: 'High toxic foam levels.'
  },
  {
    id: 'L-26',
    name: 'Okhla Vihar Ghat',
    type: 'ghat',
    region: Region.SOUTH,
    coordinates: { x: 54, y: 62 },
    metrics: { bod: 46, cod: 205, do: 0.1, turbidity: 142, ammonia: 15 },
    status: 'critical',
    description: 'Near Jamia Nagar.'
  },
  {
    id: 'L-27',
    name: 'Sarita Vihar Bank',
    type: 'river_section',
    region: Region.SOUTH,
    coordinates: { x: 50, y: 70 },
    metrics: { bod: 35, cod: 150, do: 1.0, turbidity: 90, ammonia: 10 },
    status: 'warning',
    description: 'Downstream of Okhla.'
  },
  {
    id: 'L-28',
    name: 'Badarpur-Jaitpur Belt',
    type: 'drain',
    region: Region.SOUTH,
    coordinates: { x: 55, y: 75 },
    metrics: { bod: 40, cod: 180, do: 0.5, turbidity: 100, ammonia: 12 },
    status: 'critical',
    description: 'Untreated drains joining downstream.'
  },
  {
    id: 'L-29',
    name: 'Asita Eco Park',
    type: 'river_section',
    region: Region.SOUTH,
    coordinates: { x: 58, y: 55 },
    metrics: { bod: 15, cod: 60, do: 4.0, turbidity: 30, ammonia: 2 },
    status: 'optimal',
    description: 'Restored Yamuna Floodplain area.'
  },
  {
    id: 'L-30',
    name: 'Wazirabad Drain',
    type: 'drain',
    region: Region.NORTH,
    coordinates: { x: 44, y: 16 },
    metrics: { bod: 48, cod: 220, do: 0.2, turbidity: 100, ammonia: 13 },
    status: 'critical',
    description: 'Major pollution source.'
  },
];