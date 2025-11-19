import { GoogleGenAI, Type } from "@google/genai";
import { Opportunity, OpportunityType } from "../types";
import { calculateTrustScore } from "../utils/trustScore";

export const parseWhatsAppChat = async (text: string, baseLat: number, baseLng: number): Promise<Opportunity[]> => {
  
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.warn("No API Key found. Falling back to basic regex parsing.");
      return fallbackRegexParsing(text, baseLat, baseLng);
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // We will process the text to extract structured opportunities
    // Using schema validation for robust output
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Analyze the following exported WhatsApp chat log. 
        Identify messages that are advertising a JOB (hiring, vacancy) or a SERVICE (plumber, repair, etc).
        Ignore casual conversation, "good morning" messages, or memes.
        
        For each relevant message found:
        1. Extract a clear Title.
        2. Summarize the description.
        3. Determine if it is a JOB or SERVICE.
        4. Extract phone number if present.
        5. Extract salary or cost if present.
        6. Extract any specific location name mentioned (e.g., "Near Metro Station").
        
        Input Text:
        ${text.substring(0, 30000)} 
      `, 
      // Truncating to 30k chars to stay safe within context window for this demo, though flash handles much more
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["JOB", "SERVICE"] },
              phone: { type: Type.STRING, nullable: true },
              salary: { type: Type.STRING, nullable: true },
              locationName: { type: Type.STRING, nullable: true },
              originalText: { type: Type.STRING }
            },
            required: ["title", "description", "type", "originalText"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");

    return rawData.map((item: any, index: number) => {
      const trustScore = calculateTrustScore(item.originalText, item.phone, !!item.salary);
      
      // Randomized lat/lng jitter for demo visualization since we don't have a real geocoder
      const latJitter = (Math.random() - 0.5) * 0.02;
      const lngJitter = (Math.random() - 0.5) * 0.02;

      return {
        id: `parsed-${Date.now()}-${index}`,
        title: item.title,
        description: item.description,
        type: item.type === 'JOB' ? OpportunityType.JOB : OpportunityType.SERVICE,
        trustScore: trustScore,
        phone: item.phone || null,
        salary: item.salary,
        location: {
          lat: baseLat + latJitter,
          lng: baseLng + lngJitter,
          address: item.locationName || "Nearby"
        },
        timestamp: Date.now(),
        isVerified: trustScore > 3
      };
    });

  } catch (error) {
    console.error("Gemini parsing failed:", error);
    return fallbackRegexParsing(text, baseLat, baseLng);
  }
};

// Fallback if API key is missing or network fails
const fallbackRegexParsing = (text: string, baseLat: number, baseLng: number): Opportunity[] => {
  const lines = text.split('\n');
  const opportunities: Opportunity[] = [];
  
  lines.forEach((line, index) => {
    const lower = line.toLowerCase();
    const isJob = /hiring|vacancy|needed|required|job|work/.test(lower);
    const isService = /repair|service|available|clean|fix/.test(lower);

    if ((isJob || isService) && line.length > 20) {
      const phoneMatch = line.match(/(\+91[\-\s]?)?[6789]\d{9}/);
      const phone = phoneMatch ? phoneMatch[0] : null;
      const hasSalary = /₹|rs\.|salary/.test(lower);
      
      const trustScore = calculateTrustScore(line, phone, hasSalary);

      // Simple randomization for demo
      const latJitter = (Math.random() - 0.5) * 0.015;
      const lngJitter = (Math.random() - 0.5) * 0.015;

      opportunities.push({
        id: `local-${index}`,
        title: isJob ? 'Opportunity Detected' : 'Service Available',
        description: line.substring(0, 100) + '...',
        type: isJob ? OpportunityType.JOB : OpportunityType.SERVICE,
        trustScore,
        phone,
        location: {
          lat: baseLat + latJitter,
          lng: baseLng + lngJitter,
          address: 'Unknown Location'
        },
        timestamp: Date.now(),
        isVerified: trustScore >= 3
      });
    }
  });

  return opportunities;
};
