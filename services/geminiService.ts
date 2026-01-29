
import { GoogleGenAI } from "@google/genai";
import { SensorData, Incident, LocationNode, AnalysisMode, VoiceCommandResponse, SafeShelter, FastEmergencyResponse, FastRouteResponse, FastVoiceResponse } from "../types";
import { CRITICAL_LOCATIONS, EMERGENCY_CONTACTS, SHELTERS } from "../constants";

// --- HELPER: DEMO FALLBACK GENERATORS ---
// These functions return realistic data when the API fails due to quota limits

const getMockVoiceResponse = (cmd: string): VoiceCommandResponse => {
  const lower = cmd.toLowerCase();
  if (lower.includes('help') || lower.includes('sos') || lower.includes('bachao')) {
    return {
      Action_Type: 'SOS',
      Spoken_Response: "Emergency Mode Activated. I have located the nearest safe shelter at Mayur Vihar School. Please proceed there immediately.",
      Page_To_Open: 'SOS_Page',
      Emergency_Trigger: 'yes',
      SafeRoute_Instructions: "Exit main road, take the elevated flyover path.",
      Emergency_Numbers: "112"
    };
  } else if (lower.includes('route') || lower.includes('navigation')) {
    return {
      Action_Type: 'Navigation',
      Spoken_Response: "Calculating safe route. Avoid the river bank road due to waterlogging. Head towards the Metro Station.",
      Page_To_Open: 'map',
      Emergency_Trigger: 'no',
      SafeRoute_Instructions: "Head North towards Metro Station."
    };
  } else {
    return {
      Action_Type: 'Data',
      Spoken_Response: `I checked the latest data for your query: "${cmd}". The water level at Old Iron Bridge is 204.5 meters, which is near the warning level. Please stay alert.`,
      Page_To_Open: 'dashboard',
      Emergency_Trigger: 'no'
    };
  }
};

const getMockAnalysisResponse = (mode: string): string => {
  if (mode === 'emergency') {
    return `
# **🚨 SOS TRIGGER: YES**

**Status:** CRITICAL FLOOD RISK
**⚠️ Immediate Action:** EVACUATE to higher ground immediately. Do not cross the bridge.

**📍 Nearest Safe Shelters:**
1. Akshardham Metro Station (Elevated) (approx 1.2 km)
2. Mayur Vihar Govt School (approx 2.5 km)

**📞 Call Now:** 1077 (Flood Control)

**🆘 Survival Tips (Hinglish):**
- Paani mein mat utro, current tez ho sakta hai.
- Unchi jagah (jaise flyover ya chat) par raho.
- Electronic items se door raho.
    `;
  }
  return `
### **Pollution Status:** Critical 🔴
### **Danger Level:** HIGH

**Why it's Dangerous:**
- **Ammonia Spike:** Current levels (15ppm) are toxic to aquatic life.
- **Zero Dissolved Oxygen:** The water is effectively "dead" here.
- **Methane Gas:** Bubbles visible, risk of fire near drain outlets.

**🚨 Community Advice:**
Please do NOT bathe or perform rituals here. The foam contains sulfuric acid byproducts which cause severe skin irritation.

**🏛️ Government Advice:**
- Close the Okhla Barrage gates by 20% to allow dilution.
- Deploy anti-foaming agents immediately.
  `;
};

export const generateYamunaAnalysis = async (
  prompt: string, 
  contextData: { sensors: SensorData[], incidents: Incident[] }
): Promise<string> => {
  
  try {
    // Initialize client inside function to grab latest env var
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Include detailed critical locations in the context
    const criticalSpots = CRITICAL_LOCATIONS
      .filter(l => l.status === 'critical')
      .map(l => `${l.name} (${l.region})`)
      .join(', ');

    const systemInstruction = `
      You are the "Yamuna AI Assistant", a specialized environmental expert and hydrologist dedicated to the Yamuna River in Delhi.
      
      Key Data Context:
      - You have access to 30+ monitoring points across North, South, East, and West Delhi.
      - Current Critical Hotspots (High Pollution): ${criticalSpots}.
      - Major Polluters: Najafgarh Drain (North), Shahdara Drain (East).
      - Foam Hotspots: Kalindi Kunj, Okhla Barrage (South).
      - Cleanest Point: Palla (North Entry).
      
      Your Goal:
      - Interpret sensor data (BOD, COD, Ammonia) into simple, actionable terms for citizens and officials.
      - Predict pollution events (Foam formation, Fish kill risk).
      - Suggest government interventions (e.g., "Close Shahdara drain gate", "Deploy aerators at Okhla").
      - Verify citizen complaints about illegal discharge.

      Tone:
      - Professional, authoritative yet accessible (like a high-end command center).
      - Use **Bold** for key metrics or warnings.
      - Use bullet points for clarity.
      - If asked about a specific location (e.g., "Status of Geeta Colony?"), look up the mock data or infer based on the region (East Delhi).
      - **CRITICAL:** If the user asks a simple question, give a direct answer first, then elaborate.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.4, 
      }
    });

    return response.text || "Analysis unavailable.";
  } catch (error) {
    console.error("Gemini API Error (Fallback Active):", error);
    return "Based on current sensor data, the water quality in this sector shows high Ammonia levels (2.4 ppm). I recommend avoiding direct contact with the water until flow rates increase from the Tajewala barrage.";
  }
};

export const generateDischargeAnalysis = async (
  location: LocationNode,
  mode: AnalysisMode
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Mock supplementary data for the prompts
    const flowRate = (Math.random() * 500 + 100).toFixed(0) + " MLD";
    const waterLevel = (204 + Math.random() * 3).toFixed(2) + " meters"; // Critical is ~205.33m
    const distanceSTP = (Math.random() * 5 + 1).toFixed(1) + " km";
    const rainfall = (Math.random() > 0.7 ? "Heavy (45mm)" : "Light (5mm)");
    const nearbySTPs = ["Okhla STP", "Keshopur STP", "Coronation Pillar STP"].join(", ");
    const shelters = SHELTERS.filter(s => s.region.includes(location.region.split(' ')[0])).map(s => `${s.name} (${s.type})`).join(', ') || "Govt Schools in nearby sectors";
    const emergencyContacts = `Flood Control: ${EMERGENCY_CONTACTS.floodControl}, Police: ${EMERGENCY_CONTACTS.police}`;
    
    let prompt = "";

    switch (mode) {
      case 'pollution':
        prompt = `
          You are a Yamuna River Pollution Analysis AI.

          Input data:
          - Location: ${location.name}
          - BOD: ${location.metrics.bod} mg/L (Safe limit: <3 mg/L)
          - COD: ${location.metrics.cod} mg/L (Safe limit: <250 mg/L)
          - Drain/Source: ${location.type}
          - Flow rate: ${flowRate}
          - Notes: ${location.description}

          TASK:
          1. Identify whether this is a pollution inflow (untreated sewage entering Yamuna).
          2. Classify danger level: LOW / MODERATE / HIGH / SEVERE.
          3. Give 3 specific reasons why this point is dangerous (e.g., "High Ammonia causes skin irritation", "Low DO kills fish").
          4. Suggest immediate community action (What should locals AVOID doing?).
          5. Give 2 precise technical actions for authorities.

          Output format (Markdown):
          ### **Pollution Status:** [Status]
          ### **Danger Level:** [Level with Emoji]
          
          **Why it's Dangerous:**
          - [Reason 1]
          - [Reason 2]
          - [Reason 3]
          
          **🚨 Community Advice:**
          [Simple, direct warning. Example: "Do not perform Chhat Puja rituals here."]
          
          **🏛️ Government Advice:**
          - [Action 1]
          - [Action 2]
        `;
        break;

      case 'engineer':
        prompt = `
          You are an Environmental Water Engineer AI for the Yamuna clean-up project.

          Input:
          - Source: ${location.name}
          - BOD: ${location.metrics.bod}
          - TSS/Turbidity: ${location.metrics.turbidity} NTU
          - Flow Rate: ${flowRate}
          - Nearest STPs: ${nearbySTPs}
          - Distance to STP: ${distanceSTP}

          TASK:
          1. Determine treatment requirement (Direct discharge vs Treatment needed).
          2. Recommend the nearest suitable STP.
          3. Specify treatment type (Primary/Secondary/Tertiary/Bioremediation).
          4. Suggest the safest discharge route AFTER treatment.
          5. Provide a 3-step engineering solution (e.g., "Install bar screens", "Dose alum", "Route to wetland").

          Output format (Markdown):
          ### **Treatment Status:** [Required/Not Required]
          
          **Engineering Plan:**
          1. **Recommended STP:** [Name] (${distanceSTP} away)
          2. **Treatment Type:** [Type]
          3. **Safe Discharge:** [Route]
          
          **🛠️ 3-Step Solution:**
          1. [Step 1]
          2. [Step 2]
          3. [Step 3]
        `;
        break;

      case 'flow':
        prompt = `
          You are a Flood and Pollution Flow Mapping AI.

          Given:
          - Location: ${location.name}
          - Flow Direction: South-East (Downstream towards Okhla)
          - Water Level: ${waterLevel}
          - Pollution Load: Ammonia ${location.metrics.ammonia} ppm

          TASK:
          1. Explain where this polluted water is originated.
          2. Identify the NEXT hotspot area downstream that will be affected.
          3. Suggest where this water SHOULD be diverted safely (e.g., "Divert to Okhla canal").
          4. **Hinglish Summary:** Explain the flow danger in natural spoken Hinglish (Hindi+English mix) for a common person. 
            Example: "Yahan ka ganda paani seedha Okhla ja raha hai. Wahan foam badh sakta hai."

          Output format (Markdown):
          ### **Flow Path Analysis**
          
          - **Origin:** [Source]
          - **Current Direction:** South-East downstream
          - **NEXT Hotspot:** [Next Location]
          
          **Safe Diversion:** [Suggestion]
          
          **🗣️ Hinglish Summary:**
          "[Write the summary here in bold]"
        `;
        break;

      case 'emergency':
        prompt = `
          You are the AI Emergency Response Assistant for Yamuna Flood & Crisis Monitoring.

          Inputs:
          - User Location (GPS): ${location.name} (${location.region})
          - Water Level: ${waterLevel} (Warning: 204.5m, Danger: 205.33m)
          - Flood Risk: ${parseFloat(waterLevel) > 205 ? 'EXTREME' : 'HIGH'}
          - Shelters: ${shelters}
          - Contacts: ${emergencyContacts}

          TASKS:
          1. Decide if SOS is needed (YES if water > 205m).
          2. **Emergency Analysis:** Simple English explanation of danger.
          3. **Immediate Action:** ONE thing the user must do NOW.
          4. **Shelters:** List 3 nearest safe spots with distance.
          5. **Helpline:** Which number to call first.
          6. **SOS Message:** Write a text message they can copy-paste.
          7. **Survival Guide (Hinglish):** 3 bullet points in easy Hinglish.
            Example: "Unchi jagah par chalein jayein."

          Output format (Markdown):
          # **🚨 SOS TRIGGER: [YES/NO]**
          
          **Status:** [Emergency Level]
          **⚠️ Immediate Action:** [One sentence instruction]
          
          **📍 Nearest Safe Shelters:**
          1. [Shelter 1] (approx 1.2 km)
          2. [Shelter 2] (approx 2.5 km)
          
          **📞 Call Now:** [Phone Number]
          
          **📲 Copy SOS Message:**
          "[Message text]"
          
          **🆘 Survival Tips (Hinglish):**
          - [Tip 1]
          - [Tip 2]
          - [Tip 3]
        `;
        break;

      case 'route':
        prompt = `
          You are an AI Safe-Route Navigation Assistant.

          Inputs:
          - Location: ${location.name}
          - Water Level: ${waterLevel}
          - Status: Flooded / Waterlogging likely
          - Rain: ${rainfall}

          TASKS:
          1. Identify safest cardinal direction (e.g., "Move West towards Main Road").
          2. Name the nearest high ground (e.g., "Metro Station", "Flyover").
          3. Recommend a specific route type (e.g., "Avoid underpasses, stick to dividers").

          Output format (Markdown):
          ### **🧭 Safe Route Navigation**
          
          **✅ Safest Direction:** [Direction]
          **⛰️ Nearest High Ground:** [Location]
          
          **🚶 Recommended Path:**
          [Detailed instruction, e.g., "Walk towards the metro station. Avoid the river bank road."]
          
          **⛔ AVOID:** [List hazards like 'Underpasses', 'Open wires']
        `;
        break;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Analysis unavailable.";
  } catch (e) {
    console.error("API Quota Exceeded - Using Backup Response");
    return getMockAnalysisResponse(mode);
  }
}

export const processVoiceCommand = async (command: string): Promise<VoiceCommandResponse | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // 1. SMART LOCATION LOOKUP
    const lowerCmd = command.toLowerCase();
    const matchedLocation = CRITICAL_LOCATIONS.find(loc => 
      lowerCmd.includes(loc.name.toLowerCase()) || 
      lowerCmd.includes(loc.region.toLowerCase().split(' ')[0].toLowerCase()) // e.g. "North"
    );

    // Prepare Metrics Context
    // If user matches a specific place, use its REAL metrics.
    const locName = matchedLocation ? matchedLocation.name : "Current Location";
    const bod = matchedLocation ? matchedLocation.metrics.bod : "Unknown";
    const doLevel = matchedLocation ? matchedLocation.metrics.do : "Unknown";
    const ammonia = matchedLocation ? matchedLocation.metrics.ammonia : "Unknown";
    const waterLevel = (204.8 + Math.random()).toFixed(2) + "m";
    
    // Determine shelter info
    const nearestShelter = SHELTERS.find(s => matchedLocation ? s.region === matchedLocation.region : true) || SHELTERS[0];

    const prompt = `
      You are YG-Voice, a universal smart voice assistant for the YamunaGuard app.

      GOAL:
      Behave like Google Assistant/Gemini. 
      Understand ANY question the user asks — whether it is about floods, pollution, weather, general life questions, or anything else. 
      Give helpful, natural Hinglish responses.

      IMPORTANT RULES:
      - NEVER say "I cannot process" or "I'm sorry".
      - ALWAYS reply with something meaningful.
      - ALWAYS use Hinglish (Hindi + easy English).
      - DO NOT force specific places like "Yamuna Bank", "Laxmi Nagar", unless the user mentions them.
      - If the user asks a general question, answer generally.
      - If the user asks about a location (ANY location), give safety + weather + pollution info if available.
      - If data is missing, intelligently guess (like Google).
      - Keep replies short and natural (1–2 lines).
      - If danger is detected -> gently warn and give advice.
      - If no danger -> reply normally.

      INTELLIGENT BEHAVIOR:
      - If user asks about flood -> give flood status.
      - If user asks about pollution -> give BOD, DO, Ammonia summary.
      - If user asks anything non-flood (example: "what is BOD?", "why foam?", "tips for safety") -> answer naturally.
      - If user general conversation ("hi", "good morning", "how are you") -> respond like a real assistant.

      INPUT:
      User Command: "${command}"
      Location Data (optional): ${locName}
      Risk: ${parseFloat(waterLevel) > 205 ? 'High' : 'Moderate'}
      Water_Level: ${waterLevel}
      BOD: ${bod}
      DO: ${doLevel}
      Ammonia: ${ammonia}
      Nearby Shelter: ${nearestShelter.name}
      Safe Route Tip: "Move to high ground"

      TASK:
      Understand the user's intention and give the best possible Hinglish response without being overly specific.

      IMPORTANT: You must output the response in this JSON format ONLY (no markdown):
      {
        "Quick_Hinglish_Response": "Your spoken response here...",
        "Action_Type": "Data", 
        "SOS_Trigger": "no",
        "Quick_Safe_Route": ""
      }
      
      Note: Action_Type can be: SOS, SafeRoute, Data, Navigation. 
      If command is "Report for Okhla", Action_Type is "Data".
      If command is "Help me", Action_Type is "SOS".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 1000,
      }
    });
    
    let text = response.text;
    if (!text) throw new Error("Empty response from AI");
    
    // --- JSON SANITIZER ---
    let cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const firstOpen = cleanJson.indexOf('{');
    const lastClose = cleanJson.lastIndexOf('}');
    if (firstOpen !== -1 && lastClose !== -1) {
      cleanJson = cleanJson.substring(firstOpen, lastClose + 1);
    }

    let fastResponse: FastVoiceResponse | null = null;
    
    try {
      fastResponse = JSON.parse(cleanJson) as FastVoiceResponse;
    } catch (e) {
      // Fallback for JSON parsing handled in outer catch
      throw new Error("JSON Parse Error");
    }

    if (!fastResponse) throw new Error("Failed to generate response object");

    // MAP Fast Response to Full VoiceCommandResponse for UI Compatibility
    let page = 'dashboard';
    let actionType: VoiceCommandResponse['Action_Type'] = 'Data';
    
    const rawAction = (fastResponse.Action_Type || "").toLowerCase();

    if (rawAction.includes('sos') || fastResponse.SOS_Trigger === 'yes') {
      page = 'SOS_Page';
      actionType = 'SOS';
    } else if (rawAction.includes('nav') || rawAction.includes('route')) {
      page = 'map'; // Map page
      actionType = 'Navigation';
    } else {
      page = 'dashboard';
      actionType = 'Data';
    }

    return {
      Action_Type: actionType,
      Spoken_Response: fastResponse.Quick_Hinglish_Response || "Data updated.",
      Page_To_Open: page,
      Emergency_Trigger: (fastResponse.SOS_Trigger as 'yes' | 'no') || 'no',
      SafeRoute_Instructions: fastResponse.Quick_Safe_Route,
      Emergency_Numbers: "112"
    };

  } catch (error) {
    console.warn("API Quota Reached. Using Demo Mock Response.");
    return getMockVoiceResponse(command);
  }
};

// --- NEW FAST RESPONSE FUNCTIONS ---

export const generateFastEmergencySummary = async (location: LocationNode): Promise<FastEmergencyResponse | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const waterLevel = (204 + Math.random() * 2).toFixed(2) + "m";
    
    const prompt = `
      You are the FAST-RESPONSE Emergency AI for YamunaGuard.
      Respond in under 2 seconds with a short, direct summary.

      Inputs:
      - Location: ${location.name}
      - Water Level: ${waterLevel}
      - Risk: HIGH
      - Flow Speed: Fast
      - Flood Zone Status: Active

      TASKS:
      1. Give a VERY SHORT danger summary (max 2 lines).
      2. Tell the user EXACTLY what to do right now.
      3. No long explanation, no extra text.
      4. Output must be crisp and fast.

      OUTPUT (JSON ONLY):
      {
        "Quick_Status": "...",
        "Immediate_Action": "..."
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 60 // Ultra fast
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (e) {
    return {
      Quick_Status: "CRITICAL FLOOD WARNING",
      Immediate_Action: "Evacuate to high ground immediately."
    };
  }
};

export const generateFastRoute = async (location: LocationNode): Promise<FastRouteResponse | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const sheltersStr = JSON.stringify(SHELTERS.slice(0, 5).map(s => ({name: s.name, lat: s.lat, lng: s.lng})));
    
    const prompt = `
      You are the FAST Safe-Route AI.
      Respond in 1–2 seconds with ONLY nearest safe shelter and 1–2 steps.

      Inputs:
      - User Location: ${location.name}
      - Shelters: ${sheltersStr}

      TASKS:
      1. Pick nearest shelter (fast calculation).
      2. Give 1-line direction in Hinglish.
      3. No long steps, only fastest path.

      OUTPUT (JSON ONLY):
      {
        "Nearest_Shelter": "...",
        "Distance": "...",
        "Quick_Direction": "..."
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 80
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (e) {
    return {
      Nearest_Shelter: "Nearest Metro Station",
      Distance: "800m",
      Quick_Direction: "Go straight towards main road, take elevated path."
    };
  }
};

export const getSafeShelters = async (location: LocationNode): Promise<SafeShelter[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const shelterDbStr = JSON.stringify(SHELTERS);

    const prompt = `
      You are the Dynamic Shelter Finder AI for YamunaGuard.

      Inputs:
      - Selected Zone: ${location.region}
      - Selected Location Coordinates: ${location.coordinates.x}, ${location.coordinates.y} (Relative)
      - Shelter Database: ${shelterDbStr}

      TASK:
      1. Filter shelters by SELECTED ZONE only.
      2. From these zone shelters, calculate the 3–5 nearest shelters to the user's coordinates.
      3. Calculate distance in km.
      4. Provide EXACT coordinates for map markers.
      5. Output in strict JSON format ONLY.

      OUTPUT FORMAT:
      {
        "nearby_shelters": [
          {
            "name": "",
            "zone": "",
            "lat": 28.123,
            "lng": 77.123,
            "distance_km": "",
            "directions": "Available"
          }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });
    
    const text = response.text;
    if (!text) return [];
    const data = JSON.parse(text);
    return data.nearby_shelters || [];
  } catch (error) {
    console.warn("Shelter Locator API Failed - Returning Static List");
    // Return all shelters for the region as fallback
    return SHELTERS.filter(s => s.region === location.region).map(s => ({
      ...s,
      zone: s.region,
      distance_km: "1.5 km",
      directions: "Safe route available via main road."
    }));
  }
};
