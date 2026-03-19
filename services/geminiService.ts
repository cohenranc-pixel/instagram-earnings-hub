import { GoogleGenAI, Type } from "@google/genai";
import { InfographicData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const infographicSchema = {
  type: Type.OBJECT,
  properties: {
    companyName: {
      type: Type.STRING,
      description: "The full name of the company reporting earnings. E.g., 'Amazon', 'Apple'."
    },
    ticker: {
      type: Type.STRING,
      description: "The stock ticker symbol prefixed with $. E.g., '$AMZN', '$AAPL'."
    },
    period: {
      type: Type.STRING,
      description: "The reporting period, e.g., 'Q2 2024' or 'FY 2023'."
    },
    headline: {
      type: Type.STRING,
      description: "A catchy, punchy title for the cover slide. Incorporate the company name and an exciting angle. Max 8 words. Example: 'Amazon's AI-Fueled Quarter Crushes Expectations'."
    },
    headlineEmoji: {
      type: Type.STRING,
      description: "A single, relevant emoji that captures the headline's sentiment. Example: '🚀'."
    },
    metrics: {
      type: Type.ARRAY,
      description: "Exactly 6 key financial metrics from the report.",
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: "Metric name (e.g., 'Revenue', 'EPS', 'Net Income')." },
          value: { type: Type.STRING, description: "Reported value (e.g., '$143.3B', '$1.59')." },
          change: { type: Type.STRING, description: "YoY percentage change, prefixed with '+' or '-'. E.g., '+15%'." },
        },
        required: ["label", "value"],
      },
    },
    highlights: {
      type: Type.ARRAY,
      description: "2-3 major business highlights or segment achievements that drove the quarter.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Short highlight title (e.g., 'AWS Accelerates')." },
          description: { type: Type.STRING, description: "One punchy sentence describing the highlight." },
          icon: {
            type: Type.STRING,
            description: "Icon name from this list ONLY: 'cloud', 'cpu', 'briefcase', 'trending-up', 'lightbulb', 'zap'."
          },
        },
        required: ["title", "description", "icon"],
      },
    },
    outlook: {
      type: Type.STRING,
      description: "One-sentence summary of the company's forward guidance. Max 20 words."
    },
    outlookDrivers: {
      type: Type.ARRAY,
      description: "2-3 key growth drivers or factors mentioned in the outlook/guidance.",
      items: { type: Type.STRING }
    },
    investorTake: {
      type: Type.OBJECT,
      description: "The Earning HUB's investment perspective on this report for its retail investor community. Be direct, opinionated, and helpful.",
      properties: {
        sentiment: {
          type: Type.STRING,
          description: "Overall verdict: must be exactly 'bullish', 'bearish', or 'neutral'."
        },
        keyTakeaway: {
          type: Type.STRING,
          description: "One bold, direct investment thesis sentence from the investor's perspective. Written as a confident opinion. E.g., 'AWS momentum confirms the bull case — this is still a growth story.' Max 25 words."
        },
        opportunities: {
          type: Type.ARRAY,
          description: "Exactly 2 short investor opportunity points from this report. Each max 12 words.",
          items: { type: Type.STRING }
        },
        riskFactors: {
          type: Type.ARRAY,
          description: "1-2 key risks investors should watch. Each max 12 words.",
          items: { type: Type.STRING }
        },
        communityQuestion: {
          type: Type.STRING,
          description: "A direct, engaging question to the Instagram community to drive comments. E.g., 'Are you adding to your position? Drop your target price 👇' Max 15 words."
        },
      },
      required: ["sentiment", "keyTakeaway", "opportunities", "riskFactors", "communityQuestion"]
    },
    caption: {
      type: Type.OBJECT,
      description: "Instagram caption for The Earning HUB account, optimized to stop the scroll, drive saves, and grow followers.",
      properties: {
        hook: {
          type: Type.STRING,
          description: "The very first line — must stop the scroll immediately. Use a bold statement, number, or emoji. E.g., '🚨 AMAZON just beat on EVERY key metric — here's the full breakdown 👇'. Max 15 words."
        },
        body: {
          type: Type.ARRAY,
          description: "4-5 short, punchy insight lines with emojis. Each line is a standalone point. Use line breaks for readability. Each item max 15 words.",
          items: { type: Type.STRING }
        },
        cta: {
          type: Type.STRING,
          description: "A strong call-to-action that drives saves AND follows. E.g., '💾 Save this for reference & follow @theearningshub for daily earnings breakdowns!' Max 20 words."
        },
        hashtags: {
          type: Type.ARRAY,
          description: "Exactly 20 hashtags. Mix popular finance hashtags (#stocks, #investing, #earnings, #stockmarket, #wallstreet, #finance, #trader, #investor, #stockanalysis, #dividends) with company-specific ones. Always include #theearninghub.",
          items: { type: Type.STRING }
        },
      },
      required: ["hook", "body", "cta", "hashtags"]
    },
    colors: {
      type: Type.OBJECT,
      description: "Brand color palette based on the company's known colors, or a professional default.",
      properties: {
        primary: { type: Type.STRING, description: "Hex color for primary brand color." },
        secondary: { type: Type.STRING, description: "Hex color for accent/secondary brand color." },
        text: { type: Type.STRING, description: "Hex color for main text, high contrast against background." },
        background: { type: Type.STRING, description: "Hex color for slide background." },
      },
      required: ["primary", "secondary", "text", "background"],
    },
  },
  required: [
    "companyName", "ticker", "period", "headline", "headlineEmoji",
    "metrics", "highlights", "outlook", "outlookDrivers",
    "investorTake", "caption", "colors"
  ],
};

export const generateInfographicData = async (reportText: string): Promise<InfographicData> => {
  const systemInstruction = `You are the analytical brain behind "The Earning HUB" — an Instagram account followed by retail investors who want clear, no-nonsense earnings breakdowns. Your audience are everyday investors who follow markets daily and trust you to cut through the noise.

Your job:
1. Extract the most important financial data from the earnings report
2. Identify the key business drivers that moved the needle this quarter
3. Give YOUR take as an investor (not as the company's PR) — be direct, opinionated, and honest
4. Write Instagram content that makes people stop scrolling, save the post, and follow the account

Tone for investor take: Like a smart friend who trades stocks and wants to help their community. Direct, confident, conversational. NOT corporate.
Tone for caption: High energy but professional. Use emojis purposefully. Every sentence must add value.

Remember: The Earning HUB is YOUR community. You're sharing YOUR analysis, not the company's press release.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this earnings report and generate the complete infographic data and Instagram caption for The Earning HUB:\n\n${reportText}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: infographicSchema,
    }
  });

  const jsonString = response.text?.trim();
  if (!jsonString) {
    throw new Error("The AI returned an empty response.");
  }

  try {
    return JSON.parse(jsonString) as InfographicData;
  } catch (e) {
    console.error("Failed to parse AI response:", e);
    throw new Error("The AI returned an invalid data structure. Please try again.");
  }
};
