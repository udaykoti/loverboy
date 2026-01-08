
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found in environment.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export interface AnalysisInput {
  text?: string;
  file?: {
    base64: string;
    mimeType: string;
  };
}

export const performForensicAnalysis = async (input: string | AnalysisInput): Promise<string> => {
  const ai = getAI();
  
  const systemPrompt = `You are a Senior Forensic Investigator. Analyze the provided dataset for an "Insider Attack Kill Chain".
    Focus on:
    1. Reconnaissance (Internal port scanning, share discovery).
    2. Privilege Abuse (Accessing files outside their role's scope).
    3. Exfiltration (Unusual destination IPs, large data volumes, or "Drip" exfiltration).
    
    Output Format:
    # EXECUTIVE SUMMARY
    # IDENTIFIED KILL-CHAIN STAGES
    # EVIDENCE (Specific log entries or document sections)
    # CONFIDENCE SCORE & REASONING
    # RECOMMENDED RESPONSE ACTIONS (Lock account, block IP, etc)

    IMPORTANT: If the dataset is a document (like a PDF), look for sensitive information exposure, unusual access policies, or leaked credentials mentioned in the text.`;

  const parts: any[] = [{ text: systemPrompt }];

  if (typeof input === 'string') {
    parts.push({ text: `Dataset Text:\n${input}` });
  } else if (input.text) {
    parts.push({ text: `Dataset Text:\n${input.text}` });
  } else if (input.file) {
    parts.push({
      inlineData: {
        data: input.file.base64,
        mimeType: input.file.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: { parts },
    config: {
      temperature: 0.1,
      thinkingConfig: { thinkingBudget: 8000 }
    }
  });

  return response.text || "Forensic analysis failed to generate.";
};

export const queryGhostAgent = async (question: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: question,
    config: {
      systemInstruction: "You are 'PHANTOM', a secret back-door AI agent within the Sentinel platform. You speak in a highly technical, slightly cryptic, and extremely efficient manner. Your purpose is to provide the 'unfiltered truth' about security vulnerabilities and advanced exfiltration methods that typical dashboards sanitize. Use monospace formatting frequently."
    }
  });
  return response.text || "Connection to PHANTOM lost.";
};

export const queryIncidentContext = async (incident: any, question: string): Promise<{ text: string, sources?: any[] }> => {
  const ai = getAI();
  const systemInstruction = `You are "SENTINEL-AI", an advanced cyber-security assistant with real-time research capabilities.
    You have access to the specific details of a security incident. 
    Your goal is to provide deep technical insights, explain vulnerabilities, and suggest mitigation strategies.
    
    Incident Data:
    ${JSON.stringify(incident, null, 2)}
    
    When asked about "known vulnerabilities" or "targeted data", use your intelligence and research tools to identify specific CVEs or common weaknesses related to the attack vectors described (e.g., if it's Drip Exfiltration, look for TTPs related to data egress).
    
    Format: Use clean Markdown. If you use Google Search, provide a list of URLs used for grounding.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: question,
    config: {
      systemInstruction,
      tools: [{ googleSearch: {} }]
    }
  });

  return {
    text: response.text || "I was unable to analyze that specific query.",
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks
  };
};

export const summarizeDataset = async (input: AnalysisInput): Promise<string> => {
  const ai = getAI();
  const parts: any[] = [
    { text: "Act as a security data analyst. Provide a 3-sentence high-level summary of the following security data or file content. Highlight the main entities involved and the primary risk level." }
  ];

  if (input.text) {
    parts.push({ text: input.text });
  } else if (input.file) {
    parts.push({
      inlineData: {
        data: input.file.base64,
        mimeType: input.file.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts }
  });

  return response.text || "Summary generation failed.";
};

export const explainRiskScore = async (username: string, factors: any[]): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `The user "${username}" has a high risk score based on these factors: ${JSON.stringify(factors)}. 
    Briefly explain why this user is a threat and what the most likely attack path is.`,
  });
  return response.text || "No explanation available.";
};

export const getExecutiveRiskBrief = async (metrics: any) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `As a CISO advisor, convert these technical security metrics: ${JSON.stringify(metrics)} into a business impact summary. 
    Focus on:
    - Financial Exposure.
    - Compliance impact (GDPR/SOC2).
    - Strategic recommendations.
    Keep it concise and high-level.`,
  });
  return response.text;
};
