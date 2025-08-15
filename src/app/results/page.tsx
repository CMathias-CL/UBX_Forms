"use client";

import { Download } from "lucide-react";

import { mockSurvey, mockResponses } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Logo from "@/components/logo";
import Link from "next/link";
import { SatisfactionValue, YesNoValue } from "@/lib/types";

export default function ResultsPage() {
  
  const handleExport = () => {
    const headers = ["Respondent ID", "Submitted At", ...mockSurvey.questions.map(q => q.title)];
    
    const rows = mockResponses.map(response => {
      const row: (string | number)[] = [response.respondentId, response.submittedAt.toISOString()];
      mockSurvey.questions.forEach(question => {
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
    link.setAttribute("download", "survey_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-secondary/50">
       <header className="bg-background p-4 flex justify-between items-center border-b">
        <Logo />
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/editor">Editor</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/survey">View Survey</Link>
          </Button>
          <Button onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </nav>
      </header>
      <main className="p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">{mockSurvey.title} - Results</CardTitle>
            <CardDescription>
              Showing {mockResponses.length} responses. Export the full dataset for further analysis.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">Respondent</TableHead>
                    {mockSurvey.questions.map(q => (
                      <TableHead key={q.id}>{q.title}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockResponses.map(response => (
                    <TableRow key={response.id}>
                      <TableCell className="font-medium">{response.respondentId}</TableCell>
                      {mockSurvey.questions.map(question => {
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
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
