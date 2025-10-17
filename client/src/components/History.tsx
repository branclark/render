import { useQuery } from "@tanstack/react-query";
import { getQuestionHistory } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import type { Question } from "@db/schema";

interface HistoryProps {
  onQuestionSelect: (question: Question) => void;
  selectedTopic: string | null;
}

export default function History({ onQuestionSelect, selectedTopic }: HistoryProps) {
  const { data: questions = [] } = useQuery({
    queryKey: ["questions"],
    queryFn: getQuestionHistory,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Previous Questions</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px] pr-4">
          <div className="space-y-4">
            {questions
              .filter((question) => {
                if (!selectedTopic) return true;
                try {
                  const topics = JSON.parse(question.topics as string);
                  return topics.includes(selectedTopic);
                } catch {
                  return false;
                }
              })
              .map((question) => (
              <Button
                key={question.id}
                variant="ghost"
                className="w-full justify-start text-left"
                onClick={() => onQuestionSelect(question)}
              >
                <div className="truncate">{question.question}</div>
              </Button>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
