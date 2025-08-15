import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function EditorRedirectPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
            <h1 className="text-2xl font-bold mb-4">No se ha seleccionado ninguna encuesta.</h1>
            <p className="text-muted-foreground mb-8">
                Crea una nueva encuesta o selecciona una del panel para comenzar a editar.
            </p>
            <Button asChild>
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver al Panel
                </Link>
            </Button>
        </div>
    );
}
