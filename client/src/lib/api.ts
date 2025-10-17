import type { Question } from "@db/schema";
import { z } from "zod";

const questionSchema = z.object({
  question: z.string().min(10).max(500),
});

export async function askQuestion(question: string): Promise<Question> {
  // Validate question before sending
  questionSchema.parse({ question });

  const response = await fetch("/api/questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.details || "Failed to submit question");
  }

  return response.json();
}

export async function getQuestionHistory(): Promise<Question[]> {
  const response = await fetch("/api/questions");
  
  if (!response.ok) {
    throw new Error("Failed to fetch question history");
  }

  return response.json();
}
export async function getArticles() {
  const response = await fetch("/api/articles");
  
  if (!response.ok) {
    throw new Error("Failed to fetch articles");
  }

  return response.json();
}
