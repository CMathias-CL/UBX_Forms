
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Star, Smile, Meh, Frown, Angry, ThumbsUp, ThumbsDown } from "lucide-react";

import type { Question, Answer, SatisfactionValue, YesNoValue, Survey } from "@/lib/types";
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
import { getSurvey, addResponse, hasUserSubmitted } from "@/lib/actions";
import { nanoid } from 'nanoid';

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
    { level: 'Totalmente Satisfecho', icon: <Smile className="w-full h-full" /> },
    { level: 'Muy Satisfecho', icon: <Smile className="w-full h-full" /> },
    { level: 'Neutral', icon: <Meh className="w-full h-full" /> },
    { level: 'Poco Satisfecho', icon: <Frown className="w-full h-full" /> },
    { level: 'Nada Satisfecho', icon: <Angry className="w-full h-full" /> },
];

const SatisfactionRating = ({ value, onChange }: { value: SatisfactionValue; onChange: (value: SatisfactionValue) => void }) => {
    const [explanation, setExplanation] = useState(value?.explanation || '');
    
    const handleRatingChange = (level: string) => {
        onChange({ rating: level, explanation: level === 'Nada Satisfecho' ? explanation : undefined });
    };

    const handleExplanationChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newExplanation = e.target.value;
        setExplanation(newExplanation);
        if (value.rating === 'Nada Satisfecho') {
            onChange({ ...value, explanation: newExplanation });
        }
    }

    const getIconColor = (level: string) => {
        if (value?.rating === level) {
            switch (level) {
                case 'Totalmente Satisfecho':
                case 'Muy Satisfecho':
                    return 'text-green-500';
                case 'Neutral':
                    return 'text-yellow-500';
                case 'Poco Satisfecho':
                    return 'text-orange-500';
                case 'Nada Satisfecho':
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
            {value?.rating === 'Nada Satisfecho' && (
                <div className="w-full mt-4 animate-fade-in-up">
                    <Label htmlFor="satisfaction-explanation" className="text-sm font-medium">¿Te gustaría contarnos por qué? (opcional)</Label>
                    <Textarea 
                        id="satisfaction-explanation"
                        value={explanation}
                        onChange={handleExplanationChange}
                        placeholder="Tus comentarios nos ayudan a mejorar..."
                        className="mt-2"
                    />
                </div>
            )}
        </div>
    );
};

const YesNoQuestion = ({ value, onChange }: { value: YesNoValue; onChange: (value: YesNoValue) => void }) => {
    const [comment, setComment] = useState(value?.comment || '');

    const handleAnswerChange = (answer: 'Sí' | 'No') => {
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
                    variant={value?.answer === 'Sí' ? 'default' : 'outline'}
                    className="h-24 w-24 md:h-32 md:w-32 flex flex-col gap-2"
                    onClick={() => handleAnswerChange('Sí')}
                >
                    <ThumbsUp className="w-10 h-10" />
                    <span className="text-lg">Sí</span>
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
                    <Label htmlFor="yes-no-comment" className="text-sm font-medium">¿Te gustaría contarnos por qué? (opcional)</Label>
                    <Textarea 
                        id="yes-no-comment"
                        value={comment}
                        onChange={handleCommentChange}
                        placeholder="Tus comentarios nos ayudan a mejorar..."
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
      return <Input value={currentValue || ''} onChange={(e) => onAnswer(e.target.value)} placeholder="Escribe tu respuesta aquí..." autoFocus />;
    case 'long-text':
      return <Textarea value={currentValue || ''} onChange={(e) => onAnswer(e.target.value)} placeholder="Escribe tu respuesta aquí..." className="min-h-[120px]" />;
    case 'email':
      return <Input type="email" value={currentValue || ''} onChange={(e) => onAnswer(e.target.value)} placeholder="nombre@ejemplo.com" />;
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
            <SelectValue placeholder="Selecciona una opción" />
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
        // Note: File upload requires a backend to handle the file.
        // This is a placeholder UI.
        return (
          <div className="flex items-center justify-center w-full">
            <Label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg className="w-8 h-8 mb-4 text-muted-foreground" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/></svg>
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Haz clic para subir</span> o arrastra y suelta</p>
                    <p className="text-xs text-muted-foreground">Funcionalidad no implementada en este prototipo.</p>
                </div>
                <Input id="file-upload" type="file" className="hidden" disabled />
            </Label>
        </div> 
        );
    default:
      return <p>Tipo de pregunta no soportado</p>;
  }
};

export default function SurveyPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const surveyId = params.surveyId as string;

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [respondentId, setRespondentId] = useState('');

  useEffect(() => {
    let currentRespondentId = localStorage.getItem('respondentId');
    if (!currentRespondentId) {
      currentRespondentId = nanoid();
      localStorage.setItem('respondentId', currentRespondentId);
    }
    setRespondentId(currentRespondentId);
  }, []);

  const fetchSurvey = useCallback(async () => {
    if (!surveyId || !respondentId) return;

    setLoading(true);
    try {
      const surveyData = await getSurvey(surveyId);
      if (surveyData) {
        setSurvey(surveyData);
        if (surveyData.uniqueResponse) {
          const alreadySubmitted = await hasUserSubmitted(surveyId, respondentId);
          if (alreadySubmitted) {
            setHasSubmitted(true);
          }
        }
      } else {
        setSurvey(null); // Explicitly set to null if not found
      }
    } catch (error) {
      console.error("Error fetching survey:", error);
      toast({ title: "Error", description: "No se pudo cargar la encuesta.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [surveyId, respondentId, toast]);

  useEffect(() => {
    fetchSurvey();
  }, [fetchSurvey]);

  const currentQuestion = survey?.questions[currentQuestionIndex];
  const totalQuestions = survey?.questions.length ?? 0;
  
  const handleNext = () => {
    if (!currentQuestion) return;

    const currentValue = getCurrentValue();
    if (currentQuestion.required) {
      let isInvalid = false;
      if (currentQuestion.type === 'satisfaction-rating') {
        if (!currentValue?.rating) isInvalid = true;
      } else if (currentQuestion.type === 'yes-no') {
        if (!currentValue?.answer) isInvalid = true;
      } else if (currentValue === undefined || currentValue === '' || currentValue === 0 || currentValue?.length === 0) {
        isInvalid = true;
      }
      
      if (isInvalid) {
        toast({
            title: "Este campo es obligatorio",
            description: "Por favor, proporciona una respuesta antes de continuar.",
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

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
      if (e.key === 'Enter' && e.target instanceof HTMLElement && !['textarea', 'a', 'button'].includes(e.target.tagName.toLowerCase())) {
        e.preventDefault();
        handleNext();
      }
    }, [handleNext]);

  useEffect(() => {
    if (currentQuestion && totalQuestions > 0) {
      window.addEventListener('keydown', handleKeyPress);
    }
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentQuestion, totalQuestions, handleKeyPress]);

  
  const handleAnswer = (value: any) => {
    if (!currentQuestion) return;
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
    if (!currentQuestion) return undefined;
    return answers.find(a => a.questionId === currentQuestion.id)?.value;
  };

  const finishSurvey = async () => {
    if (!survey || !respondentId) return;
    setIsAnimatingOut(true);

    try {
        await addResponse(surveyId, respondentId, answers);
        if (survey.uniqueResponse) {
          localStorage.setItem(`submitted_${surveyId}`, 'true');
        }
        setHasSubmitted(true);
    } catch (error) {
        console.error("Error submitting response:", error);
        toast({ title: "Error", description: "No se pudo enviar tu respuesta.", variant: "destructive" });
        setIsAnimatingOut(false);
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
  
  if (loading) {
     return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        Cargando...
      </div>
    );
  }
  
  if (hasSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
        <Card>
          <CardHeader>
             <div className="mx-auto bg-green-100 rounded-full p-3 w-fit">
                <Check className="text-green-600 w-8 h-8" />
            </div>
            <CardTitle>¡Respuesta Enviada!</CardTitle>
            <CardDescription>Gracias, has completado esta encuesta.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (survey === null) {
     return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card>
          <CardHeader>
            <CardTitle>Encuesta no encontrada</CardTitle>
            <CardDescription>Esta encuesta puede haber sido movida o eliminada.</CardDescription>
          </CardHeader>
          <CardContent>
             <Button onClick={() => router.push('/')}>Volver a un lugar seguro</Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (!survey.questions || survey.questions.length === 0) {
     return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
        <Card>
          <CardHeader>
            <CardTitle>Esta encuesta no tiene preguntas</CardTitle>
            <CardDescription>No hay nada que responder aquí. ¡Vuelve más tarde!</CardDescription>
          </CardHeader>
           <CardContent>
             <Button onClick={() => router.push('/')}>Volver al Panel</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
     return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
        <Card>
          <CardHeader>
             <div className="mx-auto bg-green-100 rounded-full p-3 w-fit">
                <Check className="text-green-600 w-8 h-8" />
            </div>
            <CardTitle>¡Encuesta Completa!</CardTitle>
            <CardDescription>Gracias por tus comentarios.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }
  
  const themeClass = `theme-${survey.theme || 'modern'}`;
  const isScenic = survey.theme === 'scenic';
  
  return (
    <div 
        className={cn(
            "relative min-h-screen flex flex-col items-center justify-center p-4 transition-all duration-300", 
            themeClass,
            isScenic && "bg-cover bg-center"
        )}
        style={{ 
            fontFamily: `var(--font-body)`,
            '--radius': `var(--radius)`,
            backgroundImage: isScenic ? `url(${survey.backgroundImage || 'https://placehold.co/1920x1080.png'})` : 'none',
        } as React.CSSProperties}
    >
        <div className={cn(isScenic && "absolute inset-0 bg-black/30 backdrop-blur-sm")}></div>
        <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
            <Logo />
            <Button variant="ghost" onClick={() => router.push('/')}>Salir de la Encuesta</Button>
        </header>

        <main className={cn(
            "w-full max-w-2xl z-10",
            isScenic && "bg-background/80 p-8 rounded-lg shadow-2xl"
        )}>
            <div key={currentQuestionIndex} className={cn("transition-all duration-300", isAnimatingOut ? 'animate-fade-out-up' : 'animate-fade-in-up')}>
                <p className="text-primary font-semibold flex items-center gap-2 mb-2">
                    Pregunta {currentQuestionIndex + 1}
                    <ArrowRight className="h-4 w-4" />
                </p>
                <h1 className="text-3xl md:text-4xl font-headline font-bold mb-4" style={{fontFamily: `var(--font-headline)`}}>{currentQuestion.title}</h1>
                {currentQuestion.description && <p className="text-muted-foreground text-lg mb-8">{currentQuestion.description}</p>}
                
                <div className="min-h-[150px]">
                    <QuestionComponent question={currentQuestion} onAnswer={handleAnswer} currentValue={getCurrentValue()} />
                </div>

                <div className="mt-8 flex items-center justify-between">
                    <Button size="lg" onClick={handleNext}>
                        {currentQuestionIndex === totalQuestions - 1 ? "Finalizar" : "OK"}
                        <Check className="ml-2 h-5 w-5" />
                    </Button>
                    <span className="text-sm text-muted-foreground">Presiona <strong>Enter ↵</strong></span>
                </div>
            </div>
        </main>

        <footer className="absolute bottom-0 left-0 right-0 p-6 flex items-center justify-between z-10">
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
