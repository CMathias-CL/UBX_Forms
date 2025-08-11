"use client";

import Link from "next/link";

export default function SurveyRedirectPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">This is a demo survey.</h1>
            <p className="text-muted-foreground mb-8">
                To view a real survey, please generate a share link from the editor.
            </p>
            <Link href={`/s/${"1"}`} className="text-primary hover:underline">
                Click here to view the mock survey
            </Link>
        </div>
    );
}
