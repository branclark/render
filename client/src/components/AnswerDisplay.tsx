import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { Question } from "@db/schema";

interface AnswerDisplayProps {
  question: Question;
}

export default function AnswerDisplay({ question }: AnswerDisplayProps) {
  const sources = (() => {
    try {
      return JSON.parse(question.sources as string);
    } catch (error) {
      console.error('Failed to parse sources:', error);
      return Array.isArray(question.sources) ? question.sources : [question.sources];
    }
  })();

  const topics = (() => {
    try {
      return JSON.parse(question.topics as string);
    } catch (error) {
      console.error('Failed to parse topics:', error);
      return [];
    }
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Answer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="prose max-w-none">
          <p className="text-lg">{question.answer}</p>
        </div>
        {topics.length > 0 && (
          <div className="flex gap-2 mb-4">
            {topics.map((topic: string, index: number) => (
              <span key={index} className="px-2 py-1 bg-primary/10 rounded-full text-sm">
                {topic}
              </span>
            ))}
          </div>
        )}
        {sources.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Sources:</h3>
            <ul className="list-disc pl-5 space-y-1">
              {sources.map((source: string, index: number) => (
                <li key={index}>
                  <a href={source} className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                    {source}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
