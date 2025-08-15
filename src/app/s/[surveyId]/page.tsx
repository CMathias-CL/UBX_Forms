"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Star, Smile, Meh, Frown, Angry, ThumbsUp, ThumbsDown } from "lucide-react";

import { mockSurveys } from "@/lib/mock-data";
import type { Question, Answer, SatisfactionValue, YesNoValue } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/survey/progress-bar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { cn } from "@/lib/utils";

const StarRating = ({ value, onChange }: { value: number; onChange: (value: number) => void }) => {
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "w-10 h-10 cursor-pointer transition-colors",
            star <= value ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/50'
          )}
          onClick={() => onChange(star)}
        />
      ))}
    </div>
  );
};

const satisfactionLevels = [
    { level: 'Totally Satisfied', icon: <Smile className="w-full h-full" /> },
    { level: 'Very Satisfied', icon: <Smile className="w-full h-full" /> },
    { level: 'Neutral', icon: <Meh className="w-full h-full" /> },
    { level: 'Slightly Dissatisfied', icon: <Frown className="w-full h-full" /> },
    { level: 'Not at all Satisfied', icon: <Angry className="w-full h-full" /> },
];

const SatisfactionRating = ({ value, onChange }: { value: SatisfactionValue; onChange: (value: SatisfactionValue) => void }) => {
    const [explanation, setExplanation] = useState(value?.explanation || '');
    
    const handleRatingChange = (level: string) => {
        onChange({ rating: level, explanation: level === 'Not at all Satisfied' ? explanation : undefined });
    };

    const handleExplanationChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newExplanation = e.target.value;
        setExplanation(newExplanation);
        if (value.rating === 'Not at all Satisfied') {
            onChange({ ...value, explanation: newExplanation });
        }
    }

    const getIconColor = (level: string) => {
        if (value?.rating === level) {
            switch (level) {
                case 'Totally Satisfied':
                case 'Very Satisfied':
                    return 'text-green-500';
                case 'Neutral':
                    return 'text-yellow-500';
                case 'Slightly Dissatisfied':
                    return 'text-orange-500';
                case 'Not at all Satisfied':
                    return 'text-red-500';
                default:
                    return 'text-muted-foreground/50';
            }
        }
        return 'text-muted-foreground/50';
    };

    return (
        <div className="flex flex-col items-center gap-6">
            <div className="flex justify-center gap-4 md:gap-6">
                {satisfactionLevels.map(({level, icon}) => (
                    <div key={level} className="flex flex-col items-center gap-2 text-center">
                        <div
                            className={cn(
                                "w-16 h-16 cursor-pointer transition-all hover:scale-110",
                                getIconColor(level),
                                value?.rating === level && 'scale-110'
                            )}
                            onClick={() => handleRatingChange(level)}
                        >
                           {icon}
                        </div>
                        <span className={cn("text-xs md:text-sm", value?.rating === level ? 'font-semibold' : 'text-muted-foreground')}>{level}</span>
                    </div>
                ))}
            </div>
            {value?.rating === 'Not at all Satisfied' && (
                <div className="w-full mt-4 animate-fade-in-up">
                    <Label htmlFor="satisfaction-explanation" className="text-sm font-medium">Care to share why? (optional)</Label>
                    <Textarea 
                        id="satisfaction-explanation"
                        value={explanation}
                        onChange={handleExplanationChange}
                        placeholder="Your feedback helps us improve..."
                        className="mt-2"
                    />
                </div>
            )}
        </div>
    );
};

const YesNoQuestion = ({ value, onChange }: { value: YesNoValue; onChange: (value: YesNoValue) => void }) => {
    const [comment, setComment] = useState(value?.comment || '');

    const handleAnswerChange = (answer: 'Yes' | 'No') => {
        onChange({ answer, comment: answer === 'No' ? comment : undefined });
    };

    const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newComment = e.target.value;
        setComment(newComment);
        if (value.answer === 'No') {
            onChange({ ...value, comment: newComment });
        }
    };
    
    return (
        <div className="flex flex-col items-center gap-6">
            <div className="flex justify-center gap-4 md:gap-8">
                <Button 
                    variant={value?.answer === 'Yes' ? 'default' : 'outline'}
                    className="h-24 w-24 md:h-32 md:w-32 flex flex-col gap-2"
                    onClick={() => handleAnswerChange('Yes')}
                >
                    <ThumbsUp className="w-10 h-10" />
                    <span className="text-lg">Yes</span>
                </Button>
                <Button 
                    variant={value?.answer === 'No' ? 'destructive' : 'outline'}
                    className="h-24 w-24 md:h-32 md:w-32 flex flex-col gap-2"
                    onClick={() => handleAnswerChange('No')}
                >
                    <ThumbsDown className="w-10 h-10" />
                    <span className="text-lg">No</span>
                </Button>
            </div>
            {value?.answer === 'No' && (
                <div className="w-full mt-4 animate-fade-in-up">
                    <Label htmlFor="yes-no-comment" className="text-sm font-medium">Care to share why? (optional)</Label>
                    <Textarea 
                        id="yes-no-comment"
                        value={comment}
                        onChange={handleCommentChange}
                        placeholder="Your feedback helps us improve..."
                        className="mt-2"
                    />
                </div>
            )}
        </div>
    );
};


const QuestionComponent = ({
  question,
  onAnswer,
  currentValue,
}: {
  question: Question;
  onAnswer: (value: any) => void;
  currentValue: any;
}) => {
  switch (question.type) {
    case 'short-text':
      return <Input value={currentValue || ''} onChange={(e) => onAnswer(e.target.value)} placeholder="Type your answer here..." autoFocus />;
    case 'long-text':
      return <Textarea value={currentValue || ''} onChange={(e) => onAnswer(e.target.value)} placeholder="Type your answer here..." className="min-h-[120px]" />;
    case 'email':
      return <Input type="email" value={currentValue || ''} onChange={(e) => onAnswer(e.target.value)} placeholder="name@example.com" />;
    case 'multiple-choice':
      return (
        <RadioGroup value={currentValue} onValueChange={onAnswer} className="gap-4">
          {question.options?.map((option) => (
            <Label key={option.id} className="flex items-center gap-4 p-4 border rounded-md cursor-pointer hover:bg-secondary has-[[data-state=checked]]:bg-primary has-[[data-state=checked]]:text-primary-foreground has-[[data-state=checked]]:border-primary transition-colors">
              <RadioGroupItem value={option.label} id={option.id} />
              <span>{option.label}</span>
            </Label>
          ))}
        </RadioGroup>
      );
    case 'dropdown':
      return (
        <Select value={currentValue} onValueChange={onAnswer}>
          <SelectTrigger className="w-full text-lg h-14">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            {question.options?.map((option) => (
              <SelectItem key={option.id} value={option.label}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    case 'star-rating':
        return <StarRating value={currentValue || 0} onChange={onAnswer} />;
    case 'satisfaction-rating':
        return <SatisfactionRating value={currentValue || { rating: '', explanation: ''}} onChange={onAnswer} />;
    case 'yes-no':
        return <YesNoQuestion value={currentValue || { answer: '', comment: ''}} onChange={onAnswer} />;
    case 'file-upload':
        return (
          <div className="flex items-center justify-center w-full">
            <Label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg className="w-8 h-8 mb-4 text-muted-foreground" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/></svg>
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-muted-foreground">SVG, PNG, JPG or GIF (MAX. 800x400px)</p>
                </div>
                <Input id="file-upload" type="file" className="hidden" />
            </Label>
        </div> 
        );
    default:
      return <p>Unsupported question type</p>;
  }
};

export default function SurveyPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const surveyId = params.surveyId as string;

  const [survey, setSurvey] = useState(mockSurveys.find(s => s.id === surveyId));
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    const loadedSurvey = mockSurveys.find(s => s.id === surveyId)
    setSurvey(loadedSurvey);
    if (loadedSurvey?.uniqueResponse) {
      const submitted = localStorage.getItem(`submitted_${surveyId}`);
      if (submitted) {
        setHasSubmitted(true);
      }
    }
  }, [surveyId]);
  
  if (!survey) {
     return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card>
          <CardHeader>
            <CardTitle>Survey Not Found</CardTitle>
            <CardDescription>This survey may have been moved or deleted.</CardDescription>
          </CardHeader>
          <CardContent>
             <Button onClick={() => router.push('/')}>Back to safety</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = survey.questions[currentQuestionIndex];
  const totalQuestions = survey.questions.length;
  
  const handleAnswer = (value: any) => {
    const existingAnswerIndex = answers.findIndex(a => a.questionId === currentQuestion.id);
    const newAnswers = [...answers];
    if (existingAnswerIndex > -1) {
      newAnswers[existingAnswerIndex] = { questionId: currentQuestion.id, value };
    } else {
      newAnswers.push({ questionId: currentQuestion.id, value });
    }
    setAnswers(newAnswers);
  };
  
  const getCurrentValue = () => {
    return answers.find(a => a.questionId === currentQuestion.id)?.value;
  };

  const finishSurvey = () => {
    // Finish survey
    setIsAnimatingOut(true);
    setTimeout(() => {
        if (survey.uniqueResponse) {
          localStorage.setItem(`submitted_${surveyId}`, 'true');
        }
        // In a real app, you would submit `answers` to your backend here.
        console.log("Submitting answers for survey:", surveyId, answers);
        router.push(`/results/${surveyId}`);
    }, 300);
  };

  const handleNext = () => {
    const currentValue = getCurrentValue();
    if (currentQuestion.required) {
      let isInvalid = false;
      if (currentQuestion.type === 'satisfaction-rating') {
        if (!currentValue?.rating) {
          isInvalid = true;
        }
      } else if (currentQuestion.type === 'yes-no') {
        if (!currentValue?.answer) {
          isInvalid = true;
        }
      } else if (currentValue === undefined || currentValue === '' || currentValue === 0 || currentValue?.length === 0) {
        isInvalid = true;
      }
      
      if (isInvalid) {
        toast({
            title: "This field is required",
            description: "Please provide an answer before continuing.",
            variant: "destructive",
        });
        return;
      }
    }

    if (currentQuestionIndex < totalQuestions - 1) {
      setIsAnimatingOut(true);
      setTimeout(() => {
        setCurrentQuestionIndex(prev => prev + 1);
        setIsAnimatingOut(false);
      }, 300);
    } else {
      finishSurvey();
    }
  };
  
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setIsAnimatingOut(true);
      setTimeout(() => {
        setCurrentQuestionIndex(prev => prev - 1);
        setIsAnimatingOut(false);
      }, 300);
    } else {
        router.push('/');
    }
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && e.target instanceof HTMLElement && !['textarea', 'a', 'button'].includes(e.target.tagName.toLowerCase())) {
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleNext]);

  if (hasSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card>
          <CardHeader>
            <CardTitle>Response Already Submitted</CardTitle>
            <CardDescription>Thank you, but you have already completed this survey.</CardDescription>
          </CardHeader>
          <CardContent>
             <Button onClick={() => router.push(`/results/${surveyId}`)}>View Results</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
     return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card>
          <CardHeader>
            <CardTitle>Survey Complete!</CardTitle>
            <CardDescription>Thank you for your feedback.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>You will be redirected to the results page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-background p-4 transition-all duration-300">
      <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center">
        <Logo />
        <Button variant="ghost" onClick={() => router.push('/')}>Exit Survey</Button>
      </header>
      
      <main className="w-full max-w-2xl">
        <div key={currentQuestionIndex} className={cn("transition-all duration-300", isAnimatingOut ? 'animate-fade-out-up' : 'animate-fade-in-up')}>
          <p className="text-primary font-semibold flex items-center gap-2 mb-2">
            Question {currentQuestionIndex + 1}
            <ArrowRight className="h-4 w-4" />
          </p>
          <h1 className="text-3xl md:text-4xl font-headline font-bold mb-4">{currentQuestion.title}</h1>
          {currentQuestion.description && <p className="text-muted-foreground text-lg mb-8">{currentQuestion.description}</p>}
          
          <div className="min-h-[150px]">
            <QuestionComponent question={currentQuestion} onAnswer={handleAnswer} currentValue={getCurrentValue()} />
          </div>

          <div className="mt-8 flex items-center justify-between">
            <Button size="lg" onClick={handleNext}>
              {currentQuestionIndex === totalQuestions - 1 ? "Finish" : "OK"}
              <Check className="ml-2 h-5 w-5" />
            </Button>
            <span className="text-sm text-muted-foreground">Press <strong>Enter ↵</strong></span>
          </div>
        </div>
      </main>

      <footer className="absolute bottom-0 left-0 right-0 p-6 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={handlePrevious} aria-label="Previous Question">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div className="w-full max-w-xs">
          <ProgressBar current={currentQuestionIndex} total={totalQuestions} />
        </div>
      </footer>
    </div>
  );
}
