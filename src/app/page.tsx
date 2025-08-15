
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, BarChart2, Link2, Users } from "lucide-react";
import Logo from "@/components/logo";
import { mockResponses } from "@/lib/mock-data";
import { getSurveys, saveSurveys } from "@/lib/storage";
import type { Survey } from "@/lib/types";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function DashboardClientView() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const router = useRouter();
  
  useEffect(() => {
    setSurveys(getSurveys());
  }, []);

  const getResponseCount = (surveyId: string) => {
    return mockResponses.filter(r => r.surveyId === surveyId).length;
  };

  const handleCreateNew = () => {
    const newSurveyId = `survey-${Date.now()}`;
    const newSurvey: Survey = {
        id: newSurveyId,
        title: "Encuesta Sin Título",
        description: "Una nueva encuesta lista para ser editada.",
        questions: [],
        uniqueResponse: true,
    };
    
    const currentSurveys = getSurveys();
    const updatedSurveys = [...currentSurveys, newSurvey];
    saveSurveys(updatedSurveys);
    setSurveys(updatedSurveys);

    router.push(`/editor/${newSurveyId}`);
  };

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
                <CardDescription className="truncate h-10">{survey.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                 <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="mr-2 h-4 w-4" />
                    <span>{getResponseCount(survey.id)} Respuestas</span>
                </div>
                 <div className="flex items-center text-sm text-muted-foreground">
                    <Link2 className="mr-2 h-4 w-4" />
                    <Link href={`/s/${survey.id}`} className="hover:underline text-primary" target="_blank" onClick={(e) => e.stopPropagation()}>
                        /s/{survey.id}
                    </Link>
                </div>
              </CardContent>
              <CardContent>
                <div className="flex justify-end gap-2">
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
