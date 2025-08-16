
"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Trash2, GripVertical, Eye, Save, Share2, ArrowLeft } from "lucide-react";
import type { Question, Survey } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Logo from "@/components/logo";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ShareLinkDialog } from "@/components/survey/share-link-dialog";
import { useToast } from "@/hooks/use-toast";
import { useParams, useRouter } from "next/navigation";
import { getSurvey, updateSurvey } from "@/lib/firestore";
import { nanoid } from 'nanoid';

// Main page component
export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params.surveyId as string;
  
  // Single source of truth for the survey data
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [isShareOpen, setShareOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Effect to fetch survey data when the page loads or surveyId changes.
  useEffect(() => {
    if (!surveyId) {
        setLoading(false);
        return;
    };
    
    const fetchSurveyData = async () => {
        setLoading(true);
        try {
            const surveyData = await getSurvey(surveyId);
            if (surveyData) {
                setSurvey(surveyData);
                // If a question isn't selected, select the first one by default.
                if (!selectedQuestionId && surveyData.questions.length > 0) {
                    setSelectedQuestionId(surveyData.questions[0].id);
                }
            } else {
                toast({ title: "Error", description: "Encuesta no encontrada.", variant: "destructive" });
                router.push('/');
            }
        } catch (error) {
            console.error("Error fetching survey:", error);
            toast({ title: "Error", description: "No se pudo cargar la encuesta.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }
    fetchSurveyData();
  }, [surveyId]);


  const updateQuestion = (updatedQuestion: Question) => {
    setSurvey(prev => {
        if (!prev) return null;
        return {
            ...prev,
            questions: prev.questions.map(q => q.id === updatedQuestion.id ? updatedQuestion : q)
        };
    });
  };
  
  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q-${nanoid(8)}`,
      title: 'Nueva Pregunta',
      description: '',
      type: 'short-text',
      required: false,
    };
    setSurvey(prev => {
        if (!prev) return null;
        const updatedSurvey = { ...prev, questions: [...prev.questions, newQuestion] };
        setSelectedQuestionId(newQuestion.id);
        return updatedSurvey;
    });
  };

  const deleteQuestion = (id: string) => {
    setSurvey(prev => {
        if (!prev) return null;
        const newQuestions = prev.questions.filter(q => q.id !== id);
        if (selectedQuestionId === id) {
            setSelectedQuestionId(newQuestions.length > 0 ? newQuestions[0].id : null);
        }
        return { ...prev, questions: newQuestions };
    });
  };

  const handleSurveyChange = (field: keyof Survey, value: any) => {
    setSurvey(prev => prev && ({ ...prev, [field]: value }));
  };

  const generateShortLink = () => {
    setShareOpen(true);
  };

  const handleSave = async () => {
     if (!survey) return;
     try {
        // RADICAL DEBUGGING: ONLY SAVE TITLE AND DESCRIPTION
         await updateSurvey(survey.id, {
             title: survey.title,
             description: survey.description,
             questions: survey.questions, // Keep sending questions to avoid type errors, but we are testing if title/desc save
             uniqueResponse: survey.uniqueResponse,
         });
         toast({
            title: "¡Encuesta Guardada!",
            description: "Tus cambios han sido guardados exitosamente.",
         });
         // No redirect on purpose to check the save
     } catch (error) {
         console.error("Error saving survey:", error);
         toast({ title: "Error", description: `No se pudo guardar la encuesta: ${error}`, variant: "destructive" });
     }
  };

  if (loading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">Cargando Editor...</h1>
        </div>
    );
  }

  if (!survey) {
       return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">Encuesta no encontrada</h1>
             <Button onClick={() => router.push('/')}>Volver al Panel</Button>
        </div>
    );
  }

  const selectedQuestion = survey.questions.find(q => q.id === selectedQuestionId);
  const shareLink = typeof window !== 'undefined' ? `${window.location.origin}/s/${survey.id}` : '';

  return (
    <>
      <ShareLinkDialog 
        isOpen={isShareOpen} 
        setIsOpen={setShareOpen} 
        link={shareLink} 
      />
      <div className="min-h-screen bg-secondary/50 flex flex-col">
        <header className="bg-background p-4 flex justify-between items-center border-b sticky top-0 z-10">
          <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href="/"><ArrowLeft/></Link>
             </Button>
             <Logo />
          </div>
          <div className="flex-1 max-w-md px-4">
              <Input 
                value={survey.title} 
                onChange={e => handleSurveyChange('title', e.target.value)}
                className="text-center font-headline text-lg"
              />
          </div>
          <nav className="flex items-center gap-2">
            <Button variant="outline" asChild>
                <Link href={`/s/${survey.id}`} target="_blank">
                    <Eye className="mr-2 h-4 w-4" />
                    Vista Previa
                </Link>
            </Button>
            <Button variant="secondary" onClick={generateShortLink}>
              <Share2 className="mr-2 h-4 w-4" />
              Compartir
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Guardar
            </Button>
          </nav>
        </header>
        <div className="flex-grow grid md:grid-cols-[1fr_2fr] lg:grid-cols-[1fr_3fr] gap-6 p-6">
          <div className="bg-background rounded-lg border p-4 flex flex-col gap-6">
            <div className="flex flex-col h-full">
                <h2 className="text-lg font-headline font-semibold mb-4">Preguntas (Desactivado)</h2>
                <div className="flex-grow space-y-2 overflow-y-auto text-muted-foreground">
                    El editor de preguntas está desactivado para la depuración.
                </div>
            </div>
          </div>

          <div className="flex items-start justify-center">
              <Card className="w-full">
                <CardHeader>
                    <CardTitle>Prueba de Guardado Simple</CardTitle>
                    <CardDescription>Edita el título general de la encuesta (en la barra superior) y la descripción a continuación, luego haz clic en Guardar.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label htmlFor="survey-desc">Descripción de la Encuesta</Label>
                        <Textarea 
                            id="survey-desc" 
                            value={survey.description || ''} 
                            onChange={e => handleSurveyChange('description', e.target.value)}
                            className="min-h-[150px]"
                        />
                    </div>
                </CardContent>
              </Card>
          </div>
        </div>
      </div>
    </>
  );
}

    