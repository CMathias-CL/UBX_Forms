
"use client";

import { Download, ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Logo from "@/components/logo";
import Link from "next/link";
import { SatisfactionValue, YesNoValue, Survey, SurveyResponse } from "@/lib/types";
import { useEffect, useState, useCallback } from "react";
import { getSurvey, getResponses } from "@/lib/firestore";
import { format } from 'date-fns';

function ResultsClientView() {
  const params = useParams();
  const surveyId = params.surveyId as string;
  const router = useRouter();
  
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    if (!surveyId) return;
    setLoading(true);
    try {
      const surveyData = await getSurvey(surveyId);
      if (surveyData) {
        setSurvey(surveyData);
        const responsesData = await getResponses(surveyId);
        setResponses(responsesData);
      } else {
        setSurvey(null);
      }
    } catch (error) {
      console.error("Error fetching results:", error);
    } finally {
      setLoading(false);
    }
  }, [surveyId]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
        <h1 className="text-2xl font-bold mb-4">Cargando Resultados...</h1>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
        <h1 className="text-2xl font-bold mb-4">Encuesta No Encontrada</h1>
        <p className="text-muted-foreground mb-8">
          La encuesta que buscas no existe o ha sido eliminada.
        </p>
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al Panel
          </Link>
        </Button>
      </div>
    );
  }

  const handleExport = () => {
    const headers = ["ID del Encuestado", "Fecha de Envío", ...survey.questions.map(q => q.title)];
    
    const rows = responses.map(response => {
      const submittedAt = response.submittedAt instanceof Date ? response.submittedAt.toISOString() : new Date().toISOString();
      const row: (string | number)[] = [response.respondentId, submittedAt];
      
      survey.questions.forEach(question => {
        const answer = response.answers.find(a => a.questionId === question.id);
        let value = answer?.value ?? "N/A";

        if (question.type === 'satisfaction-rating' && typeof value === 'object' && value !== null) {
          const satisfactionValue = value as SatisfactionValue;
          value = satisfactionValue.rating;
          if (satisfactionValue.explanation) value += ` (${satisfactionValue.explanation})`;
        } else if (question.type === 'yes-no' && typeof value === 'object' && value !== null) {
          const yesNoValue = value as YesNoValue;
          value = yesNoValue.answer;
          if (yesNoValue.comment) value += ` (${yesNoValue.comment})`;
        }
        
        row.push(Array.isArray(value) ? `"${value.join(', ')}"` : `"${String(value)}"`);
      });
      return row;
    });

    let csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${survey.title.replace(/\s/g, '_')}_results.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatRespondentId = (id: string) => {
    return `...${id.slice(-6)}`;
  }

  return (
    <div className="min-h-screen bg-secondary/50">
       <header className="bg-background p-4 flex justify-between items-center border-b">
         <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href="/"><ArrowLeft/></Link>
             </Button>
            <Logo />
         </div>
        <nav className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/s/${survey.id}`} target="_blank">Ver Encuesta</Link>
          </Button>
          <Button onClick={handleExport} disabled={responses.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
        </nav>
      </header>
      <main className="p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">{survey.title} - Resultados</CardTitle>
            <CardDescription>
              Mostrando {responses.length} respuesta(s). Exporta el conjunto de datos completo para un análisis más detallado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {responses.length > 0 ? (
                <div className="border rounded-md">
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead className="font-bold">Encuestado</TableHead>
                        {survey.questions.map(q => (
                        <TableHead key={q.id}>{q.title}</TableHead>
                        ))}
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {responses.map(response => (
                        <TableRow key={response.id}>
                        <TableCell className="font-medium" title={response.respondentId}>{formatRespondentId(response.respondentId)}</TableCell>
                        {survey.questions.map(question => {
                            const answer = response.answers.find(a => a.questionId === question.id);
                            let value;
                            if (answer) {
                                if (question.type === 'star-rating') {
                                    value = `${answer.value} ★`;
                                } else if (question.type === 'satisfaction-rating' && typeof answer.value === 'object' && answer.value !== null) {
                                    const satValue = answer.value as SatisfactionValue;
                                    value = satValue.explanation ? `${satValue.rating} (${satValue.explanation})` : satValue.rating;
                                } else if (question.type === 'yes-no' && typeof answer.value === 'object' && answer.value !== null) {
                                    const yesNoValue = answer.value as YesNoValue;
                                    value = yesNoValue.comment ? `${yesNoValue.answer} (${yesNoValue.comment})` : yesNoValue.answer;
                                }
                                else {
                                    value = answer.value;
                                }
                            } else {
                                value = <span className="text-muted-foreground">N/A</span>;
                            }
                            return (
                            <TableCell key={question.id}>{Array.isArray(value) ? value.join(', ') : String(value)}</TableCell>
                            );
                        })}
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
                </div>
            ) : (
                <div className="text-center text-muted-foreground py-12">
                    <p className="font-semibold">Aún no hay respuestas.</p>
                    <p>Comparte el enlace de tu encuesta para comenzar a recopilar respuestas.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function ResultsPage() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
                <h1 className="text-2xl font-bold mb-4">Cargando Resultados...</h1>
            </div>
        );
    }
    
    return <ResultsClientView />;
}
