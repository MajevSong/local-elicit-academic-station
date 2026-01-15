
import { GoogleGenAI, Type } from "@google/genai";
import { cleanModelOutput } from "./utils";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzePaperCloud = async (abstract: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following academic abstract. Extract the Methodology and key Findings/Outcomes. 
      Return the response in a structured JSON format.
      Abstract: ${abstract}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            methodology: { type: Type.STRING, description: "Research methodology used." },
            findings: { type: Type.STRING, description: "Key results or outcomes." }
          },
          required: ["methodology", "findings"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;

    const json = JSON.parse(cleanModelOutput(text));
    return json;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};

export const generateDraftCloud = async (params: { topic: string; thesis: string; scope: string; tone: string }) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `YOU ARE A HIGHLY DISTINGUISHED ACADEMIC PROFESSOR writing for IJRES (International Journal of Reconfigurable and Embedded Systems).
      
      MANDATORY TASK: Write a MASSIVE, 3500-4000 word academic paper. 
      DO NOT BE CONCISE. PROVIDE EXHAUSTIVE TECHNICAL DETAIL. 
      
      Topic: ${params.topic}
      Thesis: ${params.thesis}
      Scope: ${params.scope}
      Tone: ${params.tone}

      IJRES FORMATTING (Referencing OAS_3.pdf):
      1. TITLE: Bold, centered, extremely professional.
      2. AUTHORS: List 3 fictional authors with full affiliations (University, Dept, Country).
      3. ARTICLE INFO: Dates for Received, Revised, Accepted.
      4. ABSTRACT: Detailed academic summary (min 300 words).
      5. KEYWORDS: 5 relevant technical terms.
      6. SECTIONS:
         1. INTRODUCTION (Extremely long background, 8+ paragraphs, citing literature).
         2. TECHNOLOGY OVERVIEW (Deep dive into PIR sensors, RFID 125kHz, PIC microcontrollers).
         3. PROPOSED ARCHITECTURE & DESIGN (Describe Server-Client logic, Java/JDBC stacks).
         4. IMPLEMENTATION & RESULTS (Performance analysis, office automation benefits).
         5. CONCLUSIONS (Final synthesis).
      7. REFERENCES (APA Style): Cite work in text. List ONLY cited references.
      8. BIOGRAPHIES: Professional bios for authors.

      Use professional, sophisticated language. Ensure total academic rigor.`,
      config: {
        thinkingConfig: { thinkingBudget: 16000 },
        maxOutputTokens: 8192
      }
    });
    return cleanModelOutput(response.text || '');
  } catch (error) {
    console.error("Gemini Drafting Error:", error);
    return "Draft generation failed.";
  }
};
