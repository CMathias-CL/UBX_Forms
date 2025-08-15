"use client";

import { useState } from 'react';
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ShareLinkDialogProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    link: string;
}

export function ShareLinkDialog({ isOpen, setIsOpen, link }: ShareLinkDialogProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Comparte tu formulario</DialogTitle>
                    <DialogDescription>
                        Cualquier persona con este enlace puede ver y responder a tu formulario.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex items-center space-x-2">
                    <div className="grid flex-1 gap-2">
                        <Label htmlFor="link" className="sr-only">
                            Enlace
                        </Label>
                        <Input
                            id="link"
                            defaultValue={link}
                            readOnly
                            className="h-9"
                        />
                    </div>
                    <Button type="button" size="sm" className="px-3" onClick={handleCopy}>
                        {copied ? (
                            <Check className="h-4 w-4" />
                        ) : (
                            <>
                                <span className="sr-only">Copiar</span>
                                <Copy className="h-4 w-4" />
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
