
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

// We will use a dummy create action just to test the server is reachable
// The actual server actions are in `@/lib/actions`
async function testServerAction(formData: FormData) {
    'use server';
    const text = formData.get('text') as string;
    if (text) {
        console.log("Server Action received:", text);
        return { success: true, message: `Server received: '${text}'` };
    }
    return { success: false, message: "No text received" };
}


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
                toast({ title: 'Éxito', description: result.message });
            } else {
                 toast({ title: 'Error', description: result.message, variant: 'destructive' });
            }
        } catch (error: any) {
            console.error("Error testing server action:", error);
            setLastResult({ error: error.message });
            toast({ title: 'Error de Conexión', description: error.message, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-secondary/50 p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>Diagnóstico del Servidor</CardTitle>
                    <CardDescription>
                       Esta página realiza una prueba básica para verificar que el cliente puede comunicarse con el servidor utilizando Next.js Server Actions. Si esto funciona, el problema de la base de datos es probable que esté en la lógica de las acciones del servidor en `lib/actions.ts`.
                    </CardDescription>
                     <div className="pt-4">
                        <Button variant="outline" asChild>
                            <Link href="/">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Volver al Panel
                            </Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 border rounded-lg bg-secondary">
                        <h3 className="font-semibold">Prueba de Acción del Servidor:</h3>
                        <p className="text-sm break-words">Haz clic en el botón de abajo para enviar un mensaje simple a una Server Action de prueba.</p>
                    </div>
                    
                    <div className="grid grid-cols-1">
                        <Button onClick={handleTestServerAction} disabled={loading}>Probar Conexión con el Servidor</Button>
                    </div>

                    {loading && <div className="text-center p-4">Realizando operación...</div>}

                    {lastResult && (
                        <div className="p-4 border rounded-lg bg-background">
                             <h3 className="font-semibold mb-2">Último Resultado:</h3>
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
