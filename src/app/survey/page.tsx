"use client";

import Link from "next/link";
import { mockSurveys } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";

export default function SurveyRedirectPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">This is a demo survey directory.</h1>
            <p className="text-muted-foreground mb-8">
                To view a survey, please use a share link from the editor or select a mock survey below.
            </p>
            <div className="space-y-2">
                {mockSurveys.map(survey => (
                     <Link key={survey.id} href={`/s/${survey.id}`} className="block text-primary hover:underline">
                        Click here to view the "{survey.title}"
                    </Link>
                ))}
            </div>
             <Button variant="outline" asChild className="mt-8">
                <Link href="/">
                    Back to Dashboard
                </Link>
            </Button>
        </div>
    );
}
