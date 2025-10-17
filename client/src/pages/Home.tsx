import Hero from "@/components/Hero";
import QuestionForm from "@/components/QuestionForm";
import AnswerDisplay from "@/components/AnswerDisplay";
import History from "@/components/History";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import type { Question } from "@db/schema";
import Topics from "@/components/Topics";

export default function Home() {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-end mb-4">
          <Link href="/articles">
            <Button variant="outline">Browse Source Articles</Button>
          </Link>
        </div>
        <div className="space-y-8">
          <Topics selectedTopic={selectedTopic} onTopicSelect={setSelectedTopic} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <QuestionForm onQuestionSubmit={setCurrentQuestion} />
              {currentQuestion && <AnswerDisplay question={currentQuestion} />}
            </div>
            <div className="lg:col-span-1">
              <History 
                onQuestionSelect={setCurrentQuestion}
                selectedTopic={selectedTopic}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
