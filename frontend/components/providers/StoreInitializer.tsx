"use client";

import { useEffect } from 'react';
import { useConfigStore } from '@/store/config';

export default function StoreInitializer() {
    const fetchConfig = useConfigStore((state) => state.fetchConfig);

    useEffect(() => {
        fetchConfig();
    }, [fetchConfig]);

    return null;
}
