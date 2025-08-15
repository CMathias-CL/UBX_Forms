
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, BarChart2, Users, Trash2 } from "lucide-react";
import Logo from "@/components/logo";
import type { Survey } from "@/lib/types";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSurveys, createSurvey, deleteSurvey, getResponses } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

function DashboardClientView() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [responseCounts, setResponseCounts] = useState<{[key: string]: number}>({});
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    async function fetchSurveysAndCounts() {
      try {
        const surveysFromDb = await getSurveys();
        setSurveys(surveysFromDb);

        const counts: {[key: string]: number} = {};
        for (const survey of surveysFromDb) {
            const responses = await getResponses(survey.id);
            counts[survey.id] = responses.length;
        }
        setResponseCounts(counts);

      } catch (error) {
        console.error("Error fetching surveys:", error);
        toast({ title: "Error", description: "No se pudieron cargar las encuestas.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    }
    fetchSurveysAndCounts();
  }, [toast]);

  const handleCreateNew = async () => {
    try {
      const newSurveyId = await createSurvey("Encuesta Sin Título");
      toast({ title: "¡Encuesta Creada!", description: "Ahora puedes comenzar a editar tu nueva encuesta." });
      router.push(`/editor/${newSurveyId}`);
    } catch (error) {
      console.error("Error creating survey:", error);
      toast({ title: "Error", description: "No se pudo crear la encuesta.", variant: "destructive" });
    }
  };

  const handleDelete = async (surveyId: string, surveyTitle: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar la encuesta "${surveyTitle}"? Esta acción no se puede deshacer.`)) {
        try {
            await deleteSurvey(surveyId);
            setSurveys(prev => prev.filter(s => s.id !== surveyId));
            toast({ title: "Éxito", description: `La encuesta "${surveyTitle}" ha sido eliminada.` });
        } catch (error) {
            console.error("Error deleting survey:", error);
            toast({ title: "Error", description: "No se pudo eliminar la encuesta.", variant: "destructive" });
        }
    }
  }

  if (loading) {
     return (
        <div className="flex flex-col min-h-screen bg-secondary/50">
            <header className="p-4 flex justify-between items-center bg-background border-b">
                <Logo />
            </header>
             <main className="flex-grow p-4 md:p-8 text-center">
                <h1 className="text-3xl font-headline font-bold">Cargando...</h1>
            </main>
        </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-secondary/50">
      <header className="p-4 flex justify-between items-center bg-background border-b">
        <Logo />
        <Button onClick={handleCreateNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Crear Encuesta
        </Button>
      </header>

      <main className="flex-grow p-4 md:p-8">
        <div className="mb-8">
            <h1 className="text-3xl font-headline font-bold">Panel de Control</h1>
            <p className="text-muted-foreground">Gestiona tus encuestas y visualiza sus resultados.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {surveys.map((survey) => (
            <Card key={survey.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="font-headline">{survey.title}</CardTitle>
                <CardDescription className="line-clamp-2 h-10">{survey.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                 <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="mr-2 h-4 w-4" />
                    <span>{responseCounts[survey.id] || 0} Respuestas</span>
                </div>
                 <div className="flex items-center text-sm text-muted-foreground">
                    <span className="text-xs">Creada {formatDistanceToNow(new Date(survey.createdAt), { addSuffix: true, locale: es })}</span>
                </div>
              </CardContent>
              <CardContent className="flex-grow flex items-end">
                <div className="flex justify-end gap-2 w-full">
                    <Button variant="ghost" size="icon" title="Eliminar" onClick={(e) => { e.stopPropagation(); handleDelete(survey.id, survey.title); }}>
                        <Trash2 className="w-4 h-4 text-destructive"/>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={`/editor/${survey.id}`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={`/results/${survey.id}`}>
                           <BarChart2 className="mr-2 h-4 w-4" />
                           Resultados
                        </Link>
                    </Button>
                </div>
              </CardContent>
            </Card>
          ))}
           <Card className="flex items-center justify-center border-dashed hover:border-primary hover:text-primary transition-all">
                <CardContent className="p-6 text-center">
                    <button onClick={handleCreateNew} className="flex flex-col items-center gap-2">
                        <PlusCircle className="w-10 h-10" />
                        <span className="font-semibold">Crear Nueva Encuesta</span>
                    </button>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return (
             <div className="flex flex-col min-h-screen bg-secondary/50">
                <header className="p-4 flex justify-between items-center bg-background border-b">
                    <Logo />
                </header>
                 <main className="flex-grow p-4 md:p-8 text-center">
                    <h1 className="text-3xl font-headline font-bold">Cargando...</h1>
                </main>
            </div>
        );
    }
    
    return <DashboardClientView />;
}
