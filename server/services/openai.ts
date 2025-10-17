import OpenAI from "openai";
import type { Article } from "@db/schema";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface AnswerResponse {
  answer: string;
  sources: string[];
  topics: string[];
}

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
export async function generateAnswer(question: string, articles: Article[]): Promise<AnswerResponse | null> {
  const context = articles.map(a => `Title: ${a.title}\nContent: ${a.content}`).join("\n\n");
  
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: "You are a health and fitness expert. Only answer based on the provided research articles. If you cannot answer the question using these sources alone, return { \"answer\": null, \"sources\": [], \"topics\": [] }. Your answer must explicitly reference the provided sources and stay within their scope. Include relevant source URLs in your response. Also categorize the question into relevant topics (e.g., 'nutrition', 'strength-training', 'cardio', 'recovery', 'weight-loss', etc)."
      },
      {
        role: "user",
        content: `Question: ${question}\n\nReference Articles:\n${context}\n\nPlease provide a comprehensive answer with citations in JSON format: { "answer": "your detailed answer or null if insufficient information", "sources": ["array of source URLs"], "topics": ["array of relevant topics"] }`
      }
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response content from OpenAI");
  }

  try {
    const parsed = JSON.parse(content) as AnswerResponse;
    if (!Array.isArray(parsed.sources)) {
      throw new Error("Invalid response format from OpenAI");
    }
    // If the answer is null, it means we couldn't generate an answer from the sources
    if (!parsed.answer) {
      return null;
    }
    return parsed;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to parse OpenAI response: ${errorMessage}`);
  }
}
