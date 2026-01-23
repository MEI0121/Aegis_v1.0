
import { GoogleGenAI } from "@google/genai";

// Initialize the Google GenAI client using the API key from environment variables directly.
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

export const getAgentDecisionStream = async () => {
  try {
    // Using gemini-3-pro-preview for complex reasoning tasks like investment strategy simulation.
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `You are an AI investment agent for 'Aegis Alts'. 
      Simulate a sophisticated multi-step decision process for rebalancing a Cronos fund.
      Break it down into:
      1. Market Observation (Cronos chain data, VVS/Tectonic liquidity)
      2. Sentiment/News Analysis
      3. Risk Assessment (x402 protocol checks)
      4. Proposed Action (e.g., 'Move 50k USDC from VVS to Fulcrom')
      
      Format as a list of logical steps. Keep it professional and technical.`,
      config: {
        temperature: 0.9,
      }
    });
    // response.text is a getter property, return an empty string if undefined.
    return response.text || "";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to fetch live agent data. Operating on local heuristics.";
  }
};

export const checkCompliance = async (address: string) => {
  try {
    // Using gemini-3-pro-preview for complex reasoning tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Analyze this Ethereum/Cronos address: ${address}. 
      Simulate a KYC/AML risk report. Check for mixer activity (mock), large dormant flows, and high-risk interactions.
      Provide a score from 0-100 where 100 is perfectly safe.`,
    });
    // response.text is a getter property.
    return response.text || "Compliance report could not be generated.";
  } catch (error) {
    console.error("Gemini Compliance Error:", error);
    return "Compliance analysis unavailable.";
  }
};
