
"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Trash2, GripVertical, Eye, Save, Share2, ArrowLeft, Settings, Type, List, CheckSquare, ChevronDown, Hash, Mail, UploadCloud, Star, Smile, ThumbsUp, Trash, Palette } from "lucide-react";
import type { Question, Survey, SurveyUpdateData } from "@/lib/types";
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
import { getSurvey, updateSurvey } from "@/lib/actions";
import { nanoid } from 'nanoid';

// Question Type Icons
const questionTypeIcons: Record<Question['type'], React.ElementType> = {
  'short-text': Type,
  'long-text': List,
  'multiple-choice': CheckSquare,
  'dropdown': ChevronDown,
  'email': Mail,
  'file-upload': UploadCloud,
  'star-rating': Star,
  'satisfaction-rating': Smile,
  'yes-no': ThumbsUp,
};

// Spanish translations for question types
const questionTypeTranslations: Record<Question['type'], string> = {
  'short-text': 'Texto Corto',
  'long-text': 'Texto Largo',
  'multiple-choice': 'Selección Múltiple',
  'dropdown': 'Menú Desplegable',
  'email': 'Correo Electrónico',
  'file-upload': 'Subida de Archivos',
  'star-rating': 'Calificación con Estrellas',
  'satisfaction-rating': 'Calificación de Satisfacción',
  'yes-no': 'Sí/No',
};

const surveyThemes = {
    modern: { name: 'Moderno', className: 'theme-modern' },
    professional: { name: 'Profesional', className: 'theme-professional' },
    playful: { name: 'Jovial', className: 'theme-playful' },
    scenic: { name: 'Escénico', className: 'theme-scenic' },
};


// Question List Item
const QuestionListItem = ({ question, isSelected, onClick }: { question: Question; isSelected: boolean; onClick: () => void; }) => {
  const Icon = questionTypeIcons[question.type] || Type;
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 p-3 rounded-lg cursor-pointer transition-colors",
        isSelected ? "bg-primary/10 text-primary" : "hover:bg-secondary"
      )}
    >
      <GripVertical className="h-5 w-5 text-muted-foreground" />
      <Icon className="h-5 w-5" />
      <span className="flex-1 font-medium break-words">{question.title}</span>
    </div>
  );
};

// Question Editor
const QuestionEditor = ({ question, onUpdate }: { question: Question; onUpdate: (updatedQuestion: Question) => void }) => {
    if (!question) return <div>Selecciona una pregunta para editar.</div>;
    
    const handleFieldChange = (field: keyof Question, value: any) => {
        onUpdate({ ...question, [field]: value });
    };

    const handleOptionChange = (optionId: string, newLabel: string) => {
        const updatedOptions = question.options?.map(opt => 
            opt.id === optionId ? { ...opt, label: newLabel } : opt
        );
        handleFieldChange('options', updatedOptions);
    };

    const addOption = () => {
        const newOption = { id: `opt-${nanoid(4)}`, label: `Opción ${question.options?.length ? question.options.length + 1 : 1}` };
        const updatedOptions = [...(question.options || []), newOption];
        handleFieldChange('options', updatedOptions);
    };
    
    const removeOption = (optionId: string) => {
        const updatedOptions = question.options?.filter(opt => opt.id !== optionId);
        handleFieldChange('options', updatedOptions);
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Editor de Pregunta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="q-title">Título de la Pregunta</Label>
                    <Input id="q-title" value={question.title} onChange={e => handleFieldChange('title', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="q-desc">Descripción (opcional)</Label>
                    <Textarea id="q-desc" value={question.description || ''} onChange={e => handleFieldChange('description', e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="q-type">Tipo de Pregunta</Label>
                    <Select value={question.type} onValueChange={value => handleFieldChange('type', value)}>
                        <SelectTrigger id="q-type">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(questionTypeIcons).map(([key, Icon]) => (
                                <SelectItem key={key} value={key}>
                                    <div className="flex items-center gap-2">
                                        <Icon className="w-4 h-4" /> 
                                        {questionTypeTranslations[key as Question['type']]}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                 {(question.type === 'multiple-choice' || question.type === 'dropdown') && (
                    <div className="space-y-4">
                        <Label>Opciones</Label>
                        <div className="space-y-2">
                            {question.options?.map(option => (
                                <div key={option.id} className="flex items-center gap-2">
                                    <Input value={option.label} onChange={e => handleOptionChange(option.id, e.target.value)} />
                                    <Button variant="ghost" size="icon" onClick={() => removeOption(option.id)}>
                                        <Trash className="w-4 h-4 text-destructive" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <Button variant="outline" onClick={addOption}>Añadir Opción</Button>
                    </div>
                )}
                <div className="flex items-center space-x-2">
                    <Switch id="q-required" checked={question.required} onCheckedChange={checked => handleFieldChange('required', checked)} />
                    <Label htmlFor="q-required">Requerido</Label>
                </div>
            </CardContent>
        </Card>
    );
};


// Main page component
export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params.surveyId as string;
  
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [isShareOpen, setShareOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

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
                if (surveyData.questions.length > 0 && !selectedQuestionId) {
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
  }, [surveyId, router, toast]);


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

  const handleSurveyChange = (field: 'title' | 'description' | 'theme' | 'backgroundImage', value: any) => {
    setSurvey(prev => prev && ({ ...prev, [field]: value }));
  };
  
  const handleSettingsChange = (field: 'uniqueResponse', value: boolean) => {
     setSurvey(prev => prev && ({ ...prev, [field]: value }));
  }

  const handleSave = async () => {
     if (!survey) return;
     try {
         const surveyDataForUpdate: SurveyUpdateData = {
             title: survey.title,
             description: survey.description || '',
             uniqueResponse: survey.uniqueResponse || false,
             questions: JSON.parse(JSON.stringify(survey.questions)),
             theme: survey.theme || 'modern',
             backgroundImage: survey.backgroundImage,
         };
         await updateSurvey(survey.id, surveyDataForUpdate);
         toast({
            title: "¡Encuesta Guardada!",
            description: "Tus cambios han sido guardados exitosamente.",
         });
     } catch (error: any) {
         console.error("Error saving survey:", error);
         toast({ title: "Error", description: `No se pudo guardar la encuesta: ${error.message}`, variant: "destructive" });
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
  const shareLink = typeof window !== 'undefined' && survey.shortId ? `${window.location.origin}/l/${survey.shortId}` : '';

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
            <Button variant="secondary" onClick={() => setShareOpen(true)}>
              <Share2 className="mr-2 h-4 w-4" />
              Compartir
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Guardar
            </Button>
          </nav>
        </header>
        <div className="flex-grow grid md:grid-cols-[1fr_2fr] lg:grid-cols-[1fr_3fr_1fr] gap-6 p-6">
          
          {/* Questions Panel */}
          <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Preguntas</CardTitle>
                <Button variant="ghost" size="icon" onClick={addQuestion}><PlusCircle /></Button>
              </CardHeader>
              <CardContent className="flex-grow space-y-2 overflow-y-auto p-4">
                {survey.questions.map((q) => (
                    <QuestionListItem 
                        key={q.id}
                        question={q}
                        isSelected={selectedQuestionId === q.id}
                        onClick={() => setSelectedQuestionId(q.id)}
                    />
                ))}
                {survey.questions.length === 0 && (
                    <div className="text-center text-muted-foreground py-10">
                        <p>Añade tu primera pregunta.</p>
                    </div>
                )}
              </CardContent>
               <CardContent className="border-t pt-4">
                    <Button variant="destructive" className="w-full" onClick={() => selectedQuestionId && deleteQuestion(selectedQuestionId)} disabled={!selectedQuestionId}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar Pregunta
                    </Button>
               </CardContent>
          </Card>

          {/* Editor Panel */}
          <div className="flex items-start justify-center">
            {selectedQuestion ? (
                <QuestionEditor 
                    key={selectedQuestionId} 
                    question={selectedQuestion} 
                    onUpdate={updateQuestion} 
                />
            ) : (
                 <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 bg-background rounded-lg border border-dashed">
                    <p className="text-lg font-medium">Selecciona una pregunta para editar</p>
                    <p className="mt-2">O añade una nueva pregunta desde el panel de la izquierda.</p>
                </div>
            )}
          </div>
          
          {/* Settings Panel */}
          <Card className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">Ajustes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label>Descripción de la Encuesta</Label>
                    <Textarea 
                        value={survey.description || ''} 
                        onChange={e => handleSurveyChange('description', e.target.value)}
                        className="min-h-[100px]"
                        placeholder="Añade una descripción para tus encuestados..."
                    />
                 </div>
                 <div className="flex items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                        <Label>Respuesta Única</Label>
                        <p className="text-xs text-muted-foreground">Limita a una respuesta por usuario.</p>
                    </div>
                    <Switch
                        checked={!!survey.uniqueResponse}
                        onCheckedChange={(checked) => handleSettingsChange('uniqueResponse', checked)}
                    />
                 </div>
                 <div className="space-y-4">
                    <Label className="flex items-center gap-2"><Palette/> Tema Visual</Label>
                     <div className="grid grid-cols-1 gap-2">
                        {Object.entries(surveyThemes).map(([key, {name, className}]) => (
                            <button
                                key={key}
                                onClick={() => handleSurveyChange('theme', key)}
                                className={cn(
                                    "p-2 border rounded-lg text-left transition-all",
                                    (survey.theme || 'modern') === key ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'
                                )}
                            >
                                <div className="font-semibold">{name}</div>
                                <div className={cn("mt-2 p-4 rounded-md text-sm", className)}>
                                    <div className="font-bold text-lg">Título de ejemplo</div>
                                    <p className="opacity-80">Así se vería tu encuesta.</p>
                                    <div className="mt-4 flex gap-2">
                                        <div className="py-1 px-4 rounded-full bg-primary text-primary-foreground">Botón</div>
                                        <div className="py-1 px-4 rounded-full bg-background text-foreground border">Botón</div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                 </div>
                 {survey.theme === 'scenic' && (
                    <div className="space-y-2 pt-4 border-t">
                        <Label>Imagen de Fondo (URL)</Label>
                        <Input 
                            value={survey.backgroundImage || ''}
                            onChange={(e) => handleSurveyChange('backgroundImage', e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                        />
                    </div>
                  )}
              </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
