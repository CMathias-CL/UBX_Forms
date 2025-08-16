
"use client";

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getSurveyByShortId } from '@/lib/actions';

export default function ShortLinkRedirectPage() {
    const params = useParams();
    const router = useRouter();
    const shortId = params.shortId as string;

    useEffect(() => {
        if (!shortId) return;

        const findAndRedirect = async () => {
            try {
                const survey = await getSurveyByShortId(shortId);
                if (survey) {
                    router.replace(`/s/${survey.id}`);
                } else {
                    router.replace('/404');
                }
            } catch (error) {
                console.error("Error redirecting from short link:", error);
                router.replace('/404');
            }
        };

        findAndRedirect();
    }, [shortId, router]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">Redirigiendo...</h1>
            <p className="text-muted-foreground">Por favor, espera.</p>
        </div>
    );
}
