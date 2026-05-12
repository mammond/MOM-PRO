import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export async function processMeetingAudio(audioBase64: string, mimeType: string) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an expert secretary and language specialist proficient in English, Tagalog, and Ilokano. 
    Your task is to listen to the provided meeting audio and generate formal 'Minutes of Meeting' (MoM).
    
    The audio may contain a mix of English, Tagalog, and Ilokano. 
    Transcribe and translate the key points into English for the final document, but preserve the context and specific names mentioned.
    
    Extract the following details:
    - title: Meeting Title
    - place: Place of Meeting
    - date: Date of the meeting (Format: Month Day, Year)
    - timeStart: Start time (e.g., 9:45 AM)
    - timeEnd: End time (e.g., 11:17 AM)
    - area: Department or Area involved
    - distribution: Who the minutes are distributed to
    - personAccountable: Person Accountable or Process Owner
    - facilitator: The one who facilitated the meeting
    - preparedBy: The one who recorded/prepared the minutes
    - openingPrayer: Who led the opening prayer
    - items: An array of agenda items, each containing:
        - itemNo: Sequential number (e.g. "1.")
        - objective: The main agenda or objective
        - discussions: An array of strings representing the key points discussed under this objective
        - personResponsible: Who is assigned to this (comma separated string)
        - targetDate: When it should be done
        
    Ensure the output is a valid JSON object matching the requested schema.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        parts: [
          { text: "Generate the Minutes of Meeting based on this audio recording." },
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64
            }
          }
        ]
      }
    ],
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          place: { type: Type.STRING },
          date: { type: Type.STRING },
          timeStart: { type: Type.STRING },
          timeEnd: { type: Type.STRING },
          area: { type: Type.STRING },
          distribution: { type: Type.STRING },
          personAccountable: { type: Type.STRING },
          facilitator: { type: Type.STRING },
          preparedBy: { type: Type.STRING },
          openingPrayer: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                itemNo: { type: Type.STRING },
                objective: { type: Type.STRING },
                discussions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                personResponsible: { type: Type.STRING },
                targetDate: { type: Type.STRING }
              },
              required: ["itemNo", "objective", "discussions"]
            }
          }
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI response:", response.text);
    throw new Error("AI generated invalid data format");
  }
}
