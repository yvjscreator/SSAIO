"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { StoreConfig, StoreSection } from '@/types/store';
import api from '@/lib/api';
import { toast } from 'sonner';

interface StoreBuilderContextType {
    config: StoreConfig | null;
    loading: boolean;
    saving: boolean;
    updateConfig: (updates: Partial<StoreConfig>) => void;
    saveConfig: () => Promise<void>;

    // Section Helpers
    addSection: (type: StoreSection['type']) => void;
    removeSection: (id: string) => void;
    reorderSections: (sections: StoreSection[]) => void;
    updateSection: (id: string, data: any) => void;
}

const StoreBuilderContext = createContext<StoreBuilderContextType | undefined>(undefined);

export function StoreBuilderProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<StoreConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchConfig = useCallback(async () => {
        try {
            const res = await api.get('/store/config/');
            // Ensure sections is an array
            const data = res.data;
            if (!data.sections) data.sections = [];
            setConfig(data);
        } catch (error) {
            console.error(error);
            toast.error("Error al cargar la configuración");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchConfig();
    }, [fetchConfig]);

    const updateConfig = (updates: Partial<StoreConfig>) => {
        setConfig(prev => prev ? { ...prev, ...updates } : null);
    };

    const saveConfig = async () => {
        if (!config) return;
        setSaving(true);
        try {
            await api.patch('/store/config/', config);
            toast.success("Cambios guardados");
        } catch (error) {
            console.error(error);
            toast.error("Error al guardar");
        } finally {
            setSaving(false);
        }
    };

    const addSection = (type: StoreSection['type']) => {
        if (!config) return;
        const newSection: StoreSection = {
            id: crypto.randomUUID(),
            type,
            enabled: true,
            data: {},
            title: type === 'MOSAIC' ? 'Mosaico' : type === 'TESTIMONIALS' ? 'Testimonios' : 'Nueva Sección'
        };
        updateConfig({ sections: [...config.sections, newSection] });
    };

    const removeSection = (id: string) => {
        if (!config) return;
        updateConfig({ sections: config.sections.filter(s => s.id !== id) });
    };

    const reorderSections = (sections: StoreSection[]) => {
        updateConfig({ sections });
    };

    const updateSection = (id: string, data: any) => {
        if (!config) return;
        const newSections = config.sections.map(s => s.id === id ? { ...s, ...data } : s);
        updateConfig({ sections: newSections });
    };

    return (
        <StoreBuilderContext.Provider value={{
            config,
            loading,
            saving,
            updateConfig,
            saveConfig,
            addSection,
            removeSection,
            reorderSections,
            updateSection
        }}>
            {children}
        </StoreBuilderContext.Provider>
    );
}

export function useStoreBuilder() {
    const context = useContext(StoreBuilderContext);
    if (context === undefined) {
        throw new Error('useStoreBuilder must be used within a StoreBuilderProvider');
    }
    return context;
}
