import type { Express } from "express";
import { db } from "db";
import { questions, articles } from "@db/schema";
import { desc, eq } from "drizzle-orm";
import { generateAnswer } from "./services/openai";
import { findSimilarArticles } from "./services/pinecone";
import { z } from "zod";
import { setupAuth } from "./auth";

const questionSchema = z.object({
  question: z.string().min(10).max(500),
});

function isAuthenticated(req: Express.Request, res: Express.Response, next: Express.NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).send("Not authenticated");
}

export function setupRoutes(app: Express) {
  // Set up authentication routes
  setupAuth(app);

  app.post("/api/questions", async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const question = req.body.question;
      if (!question || typeof question !== "string") {
        return res.status(400).json({ error: "Question is required" });
      }

      // Find similar articles using Pinecone
      const similarArticles = await findSimilarArticles(question);
      if (!similarArticles || similarArticles.length === 0) {
        return res.status(404).json({ error: "No relevant articles found" });
      }

      // Generate answer using OpenAI
      const answer = await generateAnswer(question, similarArticles);
      if (!answer) {
        return res.status(404).json({ error: "Could not generate answer from available sources" });
      }

      // Save question and answer to database
      const [savedQuestion] = await db.insert(questions)
        .values({
          userId: req.user.id,
          question: question,
          answer: answer.answer,
          sources: answer.sources,
          topics: answer.topics
        })
        .returning();

      res.json(savedQuestion);
    } catch (error) {
      console.error("Error processing question:", error);
      res.status(500).json({ error: "Failed to process question" });
    }
  });

  app.get("/api/questions", async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const userQuestions = await db.query.questions.findMany({
        where: eq(questions.userId, req.user.id),
        orderBy: [desc(questions.createdAt)],
      });

      res.json(userQuestions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  // Get all articles
  app.get("/api/articles", async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const allArticles = await db.query.articles.findMany({
        orderBy: [desc(articles.createdAt)],
      });
      res.json(allArticles);
    } catch (error) {
      console.error("Error fetching articles:", error);
      res.status(500).json({ error: "Failed to fetch articles" });
    }
  });
}