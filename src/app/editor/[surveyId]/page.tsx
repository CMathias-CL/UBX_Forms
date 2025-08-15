
"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Trash2, GripVertical, Check, Eye, Save, Share2, Link2, ArrowLeft } from "lucide-react";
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
import { getSurveys, saveSurveys } from "@/lib/storage";

const QuestionEditor = ({ question, onUpdate, onDelete }: { question: Question; onUpdate: (q: Question) => void; onDelete: (id: string) => void; }) => {
  const [localQuestion, setLocalQuestion] = useState(question);

  useEffect(() => {
    setLocalQuestion(question);
  }, [question]);

  const handleFieldChange = (field: keyof Question, value: any) => {
    const updatedQuestion = { ...localQuestion, [field]: value };
    setLocalQuestion(updatedQuestion);
    onUpdate(updatedQuestion);
  };

  const handleOptionChange = (optionId: string, newLabel: string) => {
    const updatedOptions = localQuestion.options?.map(opt =>
      opt.id === optionId ? { ...opt, label: newLabel } : opt
    );
    handleFieldChange('options', updatedOptions);
  };

  const addOption = () => {
    const newOption = { id: `opt-${Date.now()}`, label: `Opción ${ (localQuestion.options?.length || 0) + 1 }` };
    const updatedOptions = [...(localQuestion.options || []), newOption];
    handleFieldChange('options', updatedOptions);
  };
  
  const removeOption = (optionId: string) => {
    const updatedOptions = localQuestion.options?.filter(opt => opt.id !== optionId);
    handleFieldChange('options', updatedOptions);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Propiedades de la Pregunta</CardTitle>
        <CardDescription>Edita los detalles de tu pregunta.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="q-title">Título de la Pregunta</Label>
          <Input id="q-title" value={localQuestion.title} onChange={e => handleFieldChange('title', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-desc">Descripción (opcional)</Label>
          <Textarea id="q-desc" value={localQuestion.description} onChange={e => handleFieldChange('description', e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="q-type">Tipo de Pregunta</Label>
             <Select value={localQuestion.type} onValueChange={v => handleFieldChange('type', v)}>
                <SelectTrigger id="q-type">
                    <SelectValue placeholder="Selecciona un tipo de pregunta" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="short-text">Texto Corto</SelectItem>
                    <SelectItem value="long-text">Texto Largo</SelectItem>
                    <SelectItem value="yes-no">Sí/No</SelectItem>
                    <SelectItem value="multiple-choice">Opción Múltiple</SelectItem>
                    <SelectItem value="dropdown">Menú Desplegable</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="file-upload">Subir Archivo</SelectItem>
                    <SelectItem value="star-rating">Calificación con Estrellas</SelectItem>
                    <SelectItem value="satisfaction-rating">Calificación de Satisfacción</SelectItem>
                </SelectContent>
            </Select>
        </div>
        
        {(localQuestion.type === 'multiple-choice' || localQuestion.type === 'dropdown') && (
            <div className="space-y-4">
                <Label>Opciones</Label>
                {localQuestion.options?.map(option => (
                    <div key={option.id} className="flex items-center gap-2">
                        <Input value={option.label} onChange={(e) => handleOptionChange(option.id, e.target.value)} />
                        <Button variant="ghost" size="icon" onClick={() => removeOption(option.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                ))}
                <Button variant="outline" size="sm" onClick={addOption}>Agregar Opción</Button>
            </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-2">
            <Switch id="q-required" checked={localQuestion.required} onCheckedChange={c => handleFieldChange('required', c)} />
            <Label htmlFor="q-required">Obligatoria</Label>
          </div>
          <Button variant="destructive" size="sm" onClick={() => onDelete(localQuestion.id)}>Eliminar Pregunta</Button>
        </div>
      </CardContent>
    </Card>
  );
};

function EditorClientView() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params.surveyId as string;
  
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [isShareOpen, setShareOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let allSurveys = getSurveys();
    let surveyToLoad = allSurveys.find(s => s.id === surveyId);

    if (!surveyToLoad) {
      // If survey doesn't exist, it's a new one. Create and save it.
      const newSurvey: Survey = {
        id: surveyId,
        title: "Encuesta Sin Título",
        description: "Una nueva encuesta lista para ser editada.",
        questions: [],
        uniqueResponse: true,
      };
      const updatedSurveys = [...allSurveys, newSurvey];
      saveSurveys(updatedSurveys);
      surveyToLoad = newSurvey;
    }
    
    setSurvey(surveyToLoad);
    if (surveyToLoad.questions.length > 0 && !selectedQuestionId) {
      setSelectedQuestionId(surveyToLoad.questions[0].id);
    } else {
      setSelectedQuestionId(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
      id: `q-${Date.now()}`,
      title: 'Nueva Pregunta',
      type: 'short-text',
      required: false,
    };
    setSurvey(prev => {
        if (!prev) return null;
        const updatedSurvey = { ...prev, questions: [...prev.questions, newQuestion] };
        return updatedSurvey;
    });
    setSelectedQuestionId(newQuestion.id);
  };

  const deleteQuestion = (id: string) => {
    setSurvey(prev => {
        if (!prev) return null;
        const newQuestions = prev.questions.filter(q => q.id !== id);
        if (selectedQuestionId === id) {
            setSelectedQuestionId(newQuestions[0]?.id || null);
        }
        return { ...prev, questions: newQuestions };
    });
  };

  const handleSurveyChange = (field: keyof Survey, value: any) => {
    setSurvey(prev => prev && ({ ...prev, [field]: value }));
  };

  const generateShortLink = () => {
    if (!survey) return;
    const newShortLink = `${window.location.origin}/s/${survey.id}`;
    setSurvey(prev => prev && ({ ...prev, shortLink: newShortLink }));
    setShareOpen(true);
  };

  const handleSave = () => {
     if (!survey) return;
     const allSurveys = getSurveys();
     const surveyIndex = allSurveys.findIndex(s => s.id === survey.id);
     if (surveyIndex > -1) {
         allSurveys[surveyIndex] = survey;
     } else {
         allSurveys.push(survey);
     }
     saveSurveys(allSurveys);

     toast({
        title: "¡Encuesta Guardada!",
        description: "Tus cambios han sido guardados exitosamente.",
     });
     router.push('/');
  };

  if (!survey) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">Cargando Editor...</h1>
        </div>
    );
  }

  const selectedQuestion = survey.questions.find(q => q.id === selectedQuestionId);

  return (
    <>
      <ShareLinkDialog 
        isOpen={isShareOpen} 
        setIsOpen={setShareOpen} 
        link={survey.shortLink || ''} 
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
              Guardar y Cerrar
            </Button>
          </nav>
        </header>
        <div className="flex-grow grid md:grid-cols-[1fr_2fr] lg:grid-cols-[1fr_3fr] gap-6 p-6">
          {/* Left Panel: Questions List & Settings */}
          <div className="bg-background rounded-lg border p-4 flex flex-col gap-6">
            <div className="flex flex-col h-1/2">
                <h2 className="text-lg font-headline font-semibold mb-4">Preguntas</h2>
                <div className="flex-grow space-y-2 overflow-y-auto">
                {survey.questions.map((q, index) => (
                    <Card 
                    key={q.id}
                    onClick={() => setSelectedQuestionId(q.id)}
                    className={cn(
                        "cursor-pointer hover:bg-secondary/80 transition-colors",
                        selectedQuestionId === q.id && "bg-secondary ring-2 ring-primary"
                    )}
                    >
                    <CardContent className="p-3 flex items-start gap-3">
                        <GripVertical className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                        <span className="flex-grow break-words min-w-0">{index + 1}. {q.title}</span>
                        {q.required && <span className="text-destructive text-xs font-bold">*</span>}
                    </CardContent>
                    </Card>
                ))}
                </div>
                <Button onClick={addQuestion} className="mt-4">
                <PlusCircle className="mr-2 h-4 w-4" />
                Agregar Pregunta
                </Button>
            </div>
            <div className="border-t pt-6">
                <h2 className="text-lg font-headline font-semibold mb-4">Configuración</h2>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-md border">
                        <Label htmlFor="unique-response">Una respuesta por persona</Label>
                        <Switch 
                            id="unique-response" 
                            checked={survey.uniqueResponse}
                            onCheckedChange={c => handleSurveyChange('uniqueResponse', c)}
                        />
                    </div>
                     <div className="flex items-center justify-between p-3 rounded-md border">
                        <Label htmlFor="short-link">Enlace Corto</Label>
                        <Button variant="ghost" size="sm" onClick={generateShortLink}>
                           <Link2 className="mr-2 h-4 w-4"/>
                           Generar
                        </Button>
                    </div>
                </div>
            </div>
          </div>

          {/* Right Panel: Question Editor */}
          <div className="flex items-start justify-center">
              {selectedQuestion ? (
                  <QuestionEditor 
                      question={selectedQuestion} 
                      onUpdate={updateQuestion}
                      onDelete={deleteQuestion}
                  />
              ) : (
                  <div className="text-center text-muted-foreground mt-20">
                      <p className="font-semibold">Ninguna pregunta seleccionada</p>
                      <p>Selecciona una pregunta del panel izquierdo para editar, o agrega una nueva.</p>
                  </div>
              )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function EditorPage() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
                <h1 className="text-2xl font-bold mb-4">Cargando Editor...</h1>
            </div>
        );
    }
    
    return <EditorClientView />;
}
