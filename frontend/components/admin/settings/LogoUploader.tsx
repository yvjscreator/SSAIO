"use client";

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Upload, X, Palette } from 'lucide-react';
import ColorThief from 'colorthief';

interface LogoUploaderProps {
    value: string | null;
    onChange: (file: File | null, previewUrl: string | null) => void;
    onColorExtract?: (colors: string[]) => void;
}

export default function LogoUploader({ value, onChange, onColorExtract }: LogoUploaderProps) {
    const [preview, setPreview] = useState<string | null>(value);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            setPreview(objectUrl);
            onChange(file, objectUrl);

            // Extract color
            if (onColorExtract) {
                const img = document.createElement('img');
                img.src = objectUrl;
                img.onload = () => {
                    const colorThief = new ColorThief();
                    // Get palette of 2 colors
                    const palette = colorThief.getPalette(img, 2);
                    if (palette && palette.length >= 2) {
                        const colors = palette.map((c: number[]) => rgbToHex(c[0], c[1], c[2]));
                        onColorExtract(colors);
                    } else {
                        // Fallback to single color if palette fails
                        const color = colorThief.getColor(img);
                        const hex = rgbToHex(color[0], color[1], color[2]);
                        onColorExtract([hex, "#ffffff"]); // Default secondary to white
                    }
                };
            }
        }
    };

    const handleRemove = () => {
        setPreview(null);
        onChange(null, null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');

    return (
        <div className="flex flex-col gap-4">
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
            />

            {preview ? (
                <div className="relative w-40 h-40 border rounded-lg overflow-hidden group">
                    <Image
                        src={preview}
                        alt="Logo Preview"
                        fill
                        className="object-contain p-2"
                    />
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                            variant="destructive"
                            size="icon"
                            onClick={handleRemove}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                <div
                    className="w-40 h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Subir Logo</span>
                </div>
            )}
        </div>
    );
}
