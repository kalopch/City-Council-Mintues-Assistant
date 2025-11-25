import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, BudgetSeverity, TimeHorizon } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const decisionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise title of the decision or agenda item." },
    description: { type: Type.STRING, description: "A summary of what was decided." },
    importanceScore: { type: Type.NUMBER, description: "A score from 0 to 100 indicating the significance of this decision to the community." },
    timeHorizon: { type: Type.STRING, enum: [TimeHorizon.SHORT_TERM, TimeHorizon.LONG_TERM, TimeHorizon.BOTH], description: "Does this affect the immediate future or long-term strategic goals?" },
    budgetImpactDescription: { type: Type.STRING, description: "Brief explanation of the financial cost or gain." },
    budgetSeverity: { type: Type.STRING, enum: [BudgetSeverity.NONE, BudgetSeverity.LOW, BudgetSeverity.MEDIUM, BudgetSeverity.HIGH], description: "The scale of the financial impact." },
    affectedParties: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of groups, neighborhoods, or demographics impacted." },
    category: { type: Type.STRING, description: "E.g., Infrastructure, Zoning, Public Safety, Education, Administration." },
    votingOutcome: { type: Type.STRING, description: "The result of the vote if mentioned (e.g., 'Passed 5-0', 'Unanimous')." }
  },
  required: ["title", "description", "importanceScore", "timeHorizon", "budgetSeverity", "affectedParties", "category"]
};

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "An executive summary of the entire meeting." },
    meetingDate: { type: Type.STRING, description: "The date of the meeting if found." },
    decisions: {
      type: Type.ARRAY,
      items: decisionSchema,
      description: "List of all distinct decisions or agenda items discussed."
    }
  },
  required: ["summary", "decisions"]
};

export const analyzeMeetingNotes = async (text: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: text,
      config: {
        systemInstruction: `You are an expert civic data analyst. Your job is to read raw city council meeting notes, transcripts, or minutes and structure the data into a standardized reporting format. 
        
        Analyze the input text and extract every distinct decision, motion, or significant discussion point. 
        For each item, objectively score its importance (0-100) based on how many people it affects and the severity of the impact. 
        Determine if the impact is short-term or long-term.
        Analyze the budget implications carefully.
        Identify who is affected (e.g., 'Downtown Residents', 'Small Business Owners', 'School District').`,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI");
    }

    const parsedData = JSON.parse(resultText) as AnalysisResult;
    
    // Add client-side IDs for React keys
    parsedData.decisions = parsedData.decisions.map((d, index) => ({
      ...d,
      id: `decision-${index}-${Date.now()}`
    }));

    return parsedData;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};