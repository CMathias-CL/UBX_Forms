
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getDemoSurveys } from "@/lib/storage";

export default function SurveyRedirectPage() {
    const surveys = getDemoSurveys();
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">Este es un directorio de encuestas de demostración.</h1>
            <p className="text-muted-foreground mb-8">
                Para ver una encuesta, utiliza un enlace para compartir desde el editor o selecciona una encuesta de demostración a continuación.
            </p>
            <div className="space-y-2">
                {surveys.map(survey => (
                     <Link key={survey.id} href={`/s/${survey.id}`} className="block text-primary hover:underline">
                        Haz clic aquí para ver la "{survey.title}"
                    </Link>
                ))}
            </div>
             <Button variant="outline" asChild className="mt-8">
                <Link href="/">
                    Volver al Panel
                </Link>
            </Button>
        </div>
    );
}
