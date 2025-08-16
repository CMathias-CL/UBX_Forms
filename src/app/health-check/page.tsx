
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { testServerAction } from '@/lib/actions';


export default function HealthCheckPage() {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [lastResult, setLastResult] = useState<any>(null);

    const handleTestServerAction = async () => {
        setLoading(true);
        setLastResult(null);
        try {
            const formData = new FormData();
            formData.append('text', 'Hello Server!');
            const result = await testServerAction(formData);
            setLastResult(result);
            if (result.success) {
                toast({ title: 'Success', description: result.message });
            } else {
                 toast({ title: 'Error', description: result.message, variant: 'destructive' });
            }
        } catch (error: any) {
            console.error("Error testing server action:", error);
            setLastResult({ error: error.message });
            toast({ title: 'Connection Error', description: error.message, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-secondary/50 p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>Server Health Check</CardTitle>
                    <CardDescription>
                       This page runs a basic test to verify that the client can communicate with the server using Next.js Server Actions. If this works, any database issue is likely in the logic of the server actions in `lib/actions.ts`.
                    </CardDescription>
                     <div className="pt-4">
                        <Button variant="outline" asChild>
                            <Link href="/">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Dashboard
                            </Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 border rounded-lg bg-secondary">
                        <h3 className="font-semibold">Server Action Test:</h3>
                        <p className="text-sm break-words">Click the button below to send a simple message to a test Server Action.</p>
                    </div>
                    
                    <div className="grid grid-cols-1">
                        <Button onClick={handleTestServerAction} disabled={loading}>Test Server Connection</Button>
                    </div>

                    {loading && <div className="text-center p-4">Performing operation...</div>}

                    {lastResult && (
                        <div className="p-4 border rounded-lg bg-background">
                             <h3 className="font-semibold mb-2">Last Result:</h3>
                             <pre className="text-sm bg-muted p-2 rounded-md overflow-x-auto">
                                {JSON.stringify(lastResult, null, 2)}
                             </pre>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
