
"use client";

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, addDoc, getDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const TEST_COLLECTION = '_health_check';
const TEST_DOC_ID_KEY = 'health_check_doc_id';

export default function HealthCheckPage() {
    const { toast } = useToast();
    const [docId, setDocId] = useState<string | null>(
        typeof window !== 'undefined' ? localStorage.getItem(TEST_DOC_ID_KEY) : null
    );
    const [loading, setLoading] = useState(false);
    const [lastResult, setLastResult] = useState<any>(null);

    const handleCreate = async () => {
        setLoading(true);
        setLastResult(null);
        try {
            const docRef = await addDoc(collection(db, TEST_COLLECTION), {
                status: 'created',
                createdAt: serverTimestamp(),
                message: 'Health check document created successfully.'
            });
            setDocId(docRef.id);
            localStorage.setItem(TEST_DOC_ID_KEY, docRef.id);
            setLastResult({ id: docRef.id, status: 'CREATED' });
            toast({ title: 'Éxito', description: `Documento creado con ID: ${docRef.id}` });
        } catch (error: any) {
            console.error("Error creating document:", error);
            setLastResult({ error: error.message });
            toast({ title: 'Error de Creación', description: error.message, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    const handleRead = async () => {
        if (!docId) {
            toast({ title: 'Error', description: 'No hay ID de documento para leer. Crea uno primero.', variant: 'destructive' });
            return;
        }
        setLoading(true);
        setLastResult(null);
        try {
            const docRef = doc(db, TEST_COLLECTION, docId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                setLastResult(data);
                toast({ title: 'Éxito en Lectura', description: 'Documento leído correctamente.' });
            } else {
                 setLastResult({ error: 'Document not found.' });
                toast({ title: 'Error de Lectura', description: 'El documento no existe.', variant: 'destructive' });
            }
        } catch (error: any) {
            console.error("Error reading document:", error);
            setLastResult({ error: error.message });
            toast({ title: 'Error de Lectura', description: error.message, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!docId) {
            toast({ title: 'Error', description: 'No hay ID de documento para actualizar. Crea uno primero.', variant: 'destructive' });
            return;
        }
        setLoading(true);
        setLastResult(null);
        try {
            const docRef = doc(db, TEST_COLLECTION, docId);
            await updateDoc(docRef, {
                status: 'updated',
                updatedAt: serverTimestamp(),
                randomNumber: Math.random()
            });
            setLastResult({ id: docId, status: 'UPDATED' });
            toast({ title: 'Éxito en Actualización', description: `Documento ${docId} actualizado.` });
        } catch (error: any) {
            console.error("Error updating document:", error);
             setLastResult({ error: error.message });
            toast({ title: 'Error de Actualización', description: error.message, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!docId) {
            toast({ title: 'Error', description: 'No hay ID de documento para eliminar. Crea uno primero.', variant: 'destructive' });
            return;
        }
        if (!window.confirm(`¿Seguro que quieres eliminar el documento de prueba ${docId}?`)) return;

        setLoading(true);
        setLastResult(null);
        try {
            const docRef = doc(db, TEST_COLLECTION, docId);
            await deleteDoc(docRef);
            setLastResult({ id: docId, status: 'DELETED' });
            toast({ title: 'Éxito en Eliminación', description: `Documento ${docId} eliminado.` });
            localStorage.removeItem(TEST_DOC_ID_KEY);
            setDocId(null);
        } catch (error: any) {
            console.error("Error deleting document:", error);
            setLastResult({ error: error.message });
            toast({ title: 'Error de Eliminación', description: error.message, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    const formatTimestamp = (ts: Timestamp | undefined) => {
        if (!ts) return 'N/A';
        return new Date(ts.seconds * 1000).toLocaleString();
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-secondary/50 p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>Diagnóstico de Base de Datos Firestore</CardTitle>
                    <CardDescription>
                        Esta página realiza pruebas básicas de CRUD (Crear, Leer, Actualizar, Eliminar) para verificar la conexión y los permisos con Firestore.
                        El ID del documento de prueba se guarda en el almacenamiento local de tu navegador.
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
                        <h3 className="font-semibold">Documento de Prueba Actual:</h3>
                        <p className="text-sm font-mono break-words">{docId || 'Ninguno. Crea un documento para empezar.'}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Button onClick={handleCreate} disabled={loading}>Crear</Button>
                        <Button onClick={handleRead} disabled={loading || !docId}>Leer</Button>
                        <Button onClick={handleUpdate} disabled={loading || !docId}>Actualizar</Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={loading || !docId}>Eliminar</Button>
                    </div>

                    {loading && <div className="text-center p-4">Realizando operación...</div>}

                    {lastResult && (
                        <div className="p-4 border rounded-lg bg-background">
                             <h3 className="font-semibold mb-2">Último Resultado:</h3>
                             <pre className="text-sm bg-muted p-2 rounded-md overflow-x-auto">
                                {JSON.stringify(lastResult, (key, value) => {
                                    if (value && value.seconds !== undefined) {
                                        return formatTimestamp(value);
                                    }
                                    return value;
                                }, 2)}
                             </pre>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

    
