import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { askQuestion } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Question } from "@db/schema";
import { z } from "zod";

interface QuestionFormProps {
  onQuestionSubmit: (question: Question) => void;
}

const questionSchema = z.object({
  question: z.string()
    .min(10, "Question must be at least 10 characters")
    .max(500, "Question must not exceed 500 characters"),
});

export default function QuestionForm({ onQuestionSubmit }: QuestionFormProps) {
  const [question, setQuestion] = useState("");
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: askQuestion,
    onSuccess: (data) => {
      onQuestionSubmit(data);
      setQuestion("");
      toast({
        title: "Success",
        description: "Your question has been submitted successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit question. Please try again.",
        variant: "destructive",
      });
    },
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });

  const handleSubmit = () => {
    try {
      questionSchema.parse({ question });
      mutation.mutate(question);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Invalid Question",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Ask a Question</h2>
      <Textarea
        placeholder="What's your health or fitness question? (10-500 characters)"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="min-h-[100px]"
      />
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">
          {question.length}/500 characters
        </span>
        <Button
          onClick={handleSubmit}
          disabled={!question.trim() || mutation.isPending}
          className="min-w-[120px]"
        >
          {mutation.isPending ? "Processing..." : "Submit Question"}
        </Button>
      </div>
    </div>
  );
}
