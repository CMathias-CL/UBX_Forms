"use client";

import { Download, ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { mockSurveys, mockResponses } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Logo from "@/components/logo";
import Link from "next/link";
import { SatisfactionValue, YesNoValue } from "@/lib/types";

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params.surveyId as string;
  
  const survey = mockSurveys.find(s => s.id === surveyId);
  const responses = mockResponses.filter(r => r.surveyId === surveyId);

  if (!survey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
        <h1 className="text-2xl font-bold mb-4">Survey Not Found</h1>
        <p className="text-muted-foreground mb-8">
          The survey you are looking for does not exist.
        </p>
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
    );
  }

  const handleExport = () => {
    const headers = ["Respondent ID", "Submitted At", ...survey.questions.map(q => q.title)];
    
    const rows = responses.map(response => {
      const row: (string | number)[] = [response.respondentId, response.submittedAt.toISOString()];
      survey.questions.forEach(question => {
        const answer = response.answers.find(a => a.questionId === question.id);
        let value = answer?.value ?? "N/A";

        if (question.type === 'satisfaction-rating' && typeof value === 'object' && value !== null) {
          const satisfactionValue = value as SatisfactionValue;
          value = satisfactionValue.rating;
          if (satisfactionValue.explanation) {
            value += ` (${satisfactionValue.explanation})`;
          }
        } else if (question.type === 'yes-no' && typeof value === 'object' && value !== null) {
          const yesNoValue = value as YesNoValue;
          value = yesNoValue.answer;
          if (yesNoValue.comment) {
            value += ` (${yesNoValue.comment})`;
          }
        }
        
        row.push(Array.isArray(value) ? value.join(', ') : String(value));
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
            <Link href={`/s/${survey.id}`} target="_blank">View Survey</Link>
          </Button>
          <Button onClick={handleExport} disabled={responses.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </nav>
      </header>
      <main className="p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">{survey.title} - Results</CardTitle>
            <CardDescription>
              Showing {responses.length} response(s). Export the full dataset for further analysis.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {responses.length > 0 ? (
                <div className="border rounded-md">
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead className="font-bold">Respondent</TableHead>
                        {survey.questions.map(q => (
                        <TableHead key={q.id}>{q.title}</TableHead>
                        ))}
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {responses.map(response => (
                        <TableRow key={response.id}>
                        <TableCell className="font-medium">{response.respondentId}</TableCell>
                        {survey.questions.map(question => {
                            const answer = response.answers.find(a => a.questionId === question.id);
                            let value;
                            if (answer) {
                                if (question.type === 'star-rating') {
                                    value = `${answer.value} ★`;
                                } else if (question.type === 'satisfaction-rating' && typeof answer.value === 'object' && answer.value !== null) {
                                    const satValue = answer.value as SatisfactionValue;
                                    value = satValue.explanation 
                                    ? `${satValue.rating} (${satValue.explanation})`
                                    : satValue.rating;
                                } else if (question.type === 'yes-no' && typeof answer.value === 'object' && answer.value !== null) {
                                    const yesNoValue = answer.value as YesNoValue;
                                    value = yesNoValue.comment 
                                    ? `${yesNoValue.answer} (${yesNoValue.comment})`
                                    : yesNoValue.answer;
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
                    <p className="font-semibold">No responses yet.</p>
                    <p>Share your survey link to start collecting responses.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
