import { GoogleGenAI, Type, Schema } from "@google/genai";
import { fileToGenerativePart } from "../utils/fileUtils";
import { ProfileData } from "../types";

// Initialize Gemini Client
// NOTE: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to delay execution
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const extractTextFromPdf = async (file: File): Promise<ProfileData> => {
  // Optimized retries: We increased the App loop delay, so we can use a shorter backoff here
  // but more retries to catch transient glitches.
  const maxRetries = 5; 
  let attempt = 0;
  let backoffDelay = 1000; // Start with 1 second

  while (attempt <= maxRetries) {
    try {
      const filePart = await fileToGenerativePart(file);

      const schema: Schema = {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "The ID number of the person found in Personal Information." },
          nameBangla: { type: Type.STRING, description: "Name of the person in Bangla script found in Personal Information." },
          nameEnglish: { type: Type.STRING, description: "Name of the person in English script found in Personal Information." },
          mobile: { type: Type.STRING, description: "Mobile or phone number found in Personal Information." },
          llbUniversity: { 
            type: Type.STRING, 
            description: "Name of the university where the LLB degree was obtained. MUST BE IN ENGLISH. If original is Bangla, translate it. ONLY the university name, NO department." 
          },
        },
        required: ["id", "nameBangla", "nameEnglish", "mobile"],
      };

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            filePart,
            {
              text: `Analyze this document (which may contain Bengali and English) to extract specific profile data.

            Location Guidelines:
            1. **Personal Information Section**: Look here for ID, Name (Bangla), Name (English), and Mobile Number.
            2. **Education / Academic Information Section**: Look here for the LLB University Name. Find the row/entry for 'LLB' or 'Bachelor of Laws'.

            Extraction Rules:
            - **ID**: Extract the ID number.
            - **Name (Bangla)**: Extract the name in Bengali script.
            - **Name (English)**: Extract the name in English script.
            - **Mobile**: Extract the contact number.
            - **LLB University**: 
              - Extract ONLY the University/Institution name. 
              - **STRICTLY ENGLISH ONLY**. If the name is in Bangla, TRANSLATE it to English. 
              - **EXCLUDE** department names (e.g., do not include 'Department of Law').
              - **EXCLUDE** 'exception' or session years. 
              - Example: If text is 'Department of Law, University of Dhaka', output 'University of Dhaka'.`
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
        }
      });

      if (!response.text) {
        throw new Error("No data extracted from the document.");
      }

      const data = JSON.parse(response.text);
      return data as ProfileData;

    } catch (error: any) {
      // Robust error checking for various formats of 429/Quota errors
      const msg = (error?.message || error?.toString() || '').toLowerCase();
      const errBody = error?.error || {};
      const status = error?.status || errBody?.code;

      // Check for common rate limit indicators
      const isRateLimit = 
        status === 429 || 
        status === 503 || 
        msg.includes("429") || 
        msg.includes("resource_exhausted") || 
        msg.includes("quota") ||
        msg.includes("exceeded") ||
        msg.includes("limit") ||
        msg.includes("overloaded");
      
      if (isRateLimit && attempt < maxRetries) {
        attempt++;
        console.warn(`Quota limit hit for "${file.name}". Pausing for ${backoffDelay/1000}s... (Attempt ${attempt}/${maxRetries})`);
        
        // Wait for the backoff period
        await delay(backoffDelay);
        
        // Exponential backoff
        backoffDelay = Math.min(backoffDelay * 2, 10000);
        continue; // Retry the loop
      }

      console.error(`Error extracting text from ${file.name}:`, error);
      throw error; 
    }
  }
  
  throw new Error(`Failed to extract data after ${maxRetries} attempts due to rate limits.`);
};