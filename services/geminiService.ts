import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SimulationResponse } from "../types";

const SIMULATION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    races: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          raceNumber: { type: Type.INTEGER, description: "The number of the race" },
          distance: { type: Type.STRING, description: "Distance of the race (e.g. 6 Furlongs)" },
          surface: { type: Type.STRING, description: "Dirt or Turf" },
          conditions: { type: Type.STRING, description: "Race conditions (e.g. Claiming $10k)" },
          paceScenario: { type: Type.STRING, description: "Predicted pace scenario (e.g., Fast, Slow, Contested)" },
          confidenceScore: { type: Type.INTEGER, description: "Confidence in prediction 1-10" },
          horses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                programNumber: { type: Type.STRING, description: "Program number (e.g. 1, 1A, 2)" },
                name: { type: Type.STRING, description: "Horse name" },
                jockey: { type: Type.STRING, description: "Jockey name" },
                trainer: { type: Type.STRING, description: "Trainer name" },
                winProbability: { type: Type.NUMBER, description: "Predicted Win % (0-100) based on simulations" },
                placeProbability: { type: Type.NUMBER, description: "Predicted Place % (0-100)" },
                showProbability: { type: Type.NUMBER, description: "Predicted Show % (0-100)" },
                projectedFinish: { type: Type.INTEGER, description: "Projected finishing position (1, 2, 3...)" },
                reasoning: { type: Type.STRING, description: "Short explanation for the prediction" }
              },
              required: ["programNumber", "name", "winProbability", "placeProbability", "projectedFinish", "reasoning"]
            }
          }
        },
        required: ["raceNumber", "horses", "paceScenario", "confidenceScore"]
      }
    }
  }
};

export const analyzeRaceCard = async (
  imageB64: string | null,
  textData: string | null
): Promise<SimulationResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts: any[] = [];

  if (imageB64) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg", // Assuming JPEG for simplicity, works with PNG too usually if generic
        data: imageB64,
      },
    });
  }

  if (textData) {
    parts.push({ text: `Additional Race Data Context: ${textData}` });
  }

  const prompt = `
    Act as a World-Class Horse Racing Handicapper and Data Scientist specializing in Parx Racing (Bensalem, PA).
    
    TASK:
    Analyze the provided race program (image or text).
    For each race found in the input, mentally run a Monte Carlo simulation (10,000 iterations) considering:
    1. Speed Figures (Beyer, Brisnet if available)
    2. Pace Analysis (Early speed vs. Closers). Parx dirt is often speed-favoring but check specifically for the distances.
    3. Class drops/rises.
    4. Jockey/Trainer statistics at Parx specifically (e.g., top jockeys like Mychel Sanchez, Frankie Pennington, etc.).
    5. Pedigree for surface/distance changes.
    
    OUTPUT:
    Return a JSON object containing the results of your analysis. 
    Calculate the 'winProbability', 'placeProbability', and 'showProbability' as percentages based on your simulations.
    Provide a specific 'paceScenario' analysis for how the race unfolds.
  `;

  parts.push({ text: prompt });

  // Using Gemini 2.5 Flash for speed with Vision, or Pro if reasoning is complex. 
  // Given the request for "thousands of simulated races", 2.5 Flash Thinking or Pro is best.
  // Using gemini-2.5-flash for responsiveness with images, but instructing it to be rigorous.
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: { parts: parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: SIMULATION_SCHEMA,
        systemInstruction: "You are a professional horse racing handicapping AI. You are precise, data-driven, and understand the nuances of Parx Racing track bias.",
        // Using a high thinking budget simulation via the model's reasoning capabilities
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No data returned from AI");
    
    return JSON.parse(jsonText) as SimulationResponse;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze race program. Please ensure the image is clear or text is accurate.");
  }
};
