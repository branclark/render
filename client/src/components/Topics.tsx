import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import { getQuestionHistory } from "@/lib/api";

interface TopicsProps {
  selectedTopic: string | null;
  onTopicSelect: (topic: string | null) => void;
}

export default function Topics({ selectedTopic, onTopicSelect }: TopicsProps) {
  const { data: questions = [] } = useQuery({
    queryKey: ["questions"],
    queryFn: getQuestionHistory,
  });

  // Extract unique topics from all questions
  const allTopics = Array.from(
    new Set(
      questions.flatMap((q) => {
        try {
          return JSON.parse(q.topics as string);
        } catch {
          return [];
        }
      })
    )
  ).sort();

  return (
    <ScrollArea className="w-full" orientation="horizontal">
      <div className="flex gap-2 p-2">
        <Badge
          variant={selectedTopic === null ? "default" : "outline"}
          className="cursor-pointer"
          onClick={() => onTopicSelect(null)}
        >
          All Topics
        </Badge>
        {allTopics.map((topic) => (
          <Badge
            key={topic}
            variant={selectedTopic === topic ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => onTopicSelect(topic)}
          >
            {topic}
          </Badge>
        ))}
      </div>
    </ScrollArea>
  );
}
