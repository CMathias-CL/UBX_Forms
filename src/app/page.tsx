"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, BarChart2, Link2, Users } from "lucide-react";
import Logo from "@/components/logo";
import { mockSurveys, mockResponses } from "@/lib/mock-data";

export default function DashboardPage() {
  const getResponseCount = (surveyId: string) => {
    return mockResponses.filter(r => r.surveyId === surveyId).length;
  };

  const handleCreateNew = () => {
    // In a real app, this would create a new survey in the database
    // and navigate to /editor/[new_survey_id]
    const newSurveyId = `survey-${Date.now()}`;
    // For this mock, we can't add to mockSurveys, so we'll just go to a new editor page
    // This will result in a 404-like experience with the current mock setup,
    // but it demonstrates the routing. A real implementation would save the new survey.
    window.location.href = `/editor/${newSurveyId}`;
  };

  return (
    <div className="flex flex-col min-h-screen bg-secondary/50">
      <header className="p-4 flex justify-between items-center bg-background border-b">
        <Logo />
        <Button onClick={handleCreateNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Survey
        </Button>
      </header>

      <main className="flex-grow p-4 md:p-8">
        <div className="mb-8">
            <h1 className="text-3xl font-headline font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Manage your surveys and view their results.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockSurveys.map((survey) => (
            <Card key={survey.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="font-headline">{survey.title}</CardTitle>
                <CardDescription className="truncate h-10">{survey.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                 <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="mr-2 h-4 w-4" />
                    <span>{getResponseCount(survey.id)} Responses</span>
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
                            Edit
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={`/results/${survey.id}`}>
                           <BarChart2 className="mr-2 h-4 w-4" />
                           Results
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
                        <span className="font-semibold">Create New Survey</span>
                    </button>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
