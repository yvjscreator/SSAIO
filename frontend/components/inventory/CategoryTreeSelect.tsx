"use client"

import * as React from "react"
import { Check, ChevronsUpDown, ChevronRight, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import api from "@/lib/api"

export interface Category {
    id: number
    name: string
    parent: number | null
    children?: Category[]
}

interface CategoryTreeSelectProps {
    value?: number | null
    onChange: (value: number | null) => void
    excludeId?: number // To prevent selecting itself as parent
}

export default function CategoryTreeSelect({ value, onChange, excludeId }: CategoryTreeSelectProps) {
    const [categories, setCategories] = React.useState<Category[]>([])
    const [loading, setLoading] = React.useState(false)

    React.useEffect(() => {
        fetchCategories()
    }, [])

    const fetchCategories = async () => {
        setLoading(true)
        try {
            const res = await api.get('/products/categories/')
            setCategories(res.data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const buildTree = (cats: Category[]): Category[] => {
        const map = new Map<number, Category>()
        const roots: Category[] = []

        // Initialize map with copies
        cats.forEach(c => {
            map.set(c.id, { ...c, children: [] })
        })

        cats.forEach(c => {
            if (c.id === excludeId) return

            const node = map.get(c.id)!
            if (c.parent && map.has(c.parent)) {
                if (c.parent !== excludeId) {
                    map.get(c.parent)!.children!.push(node)
                }
            } else {
                roots.push(node)
            }
        })

        return roots
    }

    const tree = React.useMemo(() => buildTree(categories), [categories, excludeId])

    // Flatten tree for Select options with level info
    const flattenTree = (nodes: Category[], level = 0): { id: number, name: string, level: number }[] => {
        let result: { id: number, name: string, level: number }[] = []
        nodes.forEach(node => {
            result.push({ id: node.id, name: node.name, level })
            if (node.children && node.children.length > 0) {
                result = result.concat(flattenTree(node.children, level + 1))
            }
        })
        return result
    }

    const flatOptions = React.useMemo(() => flattenTree(tree), [tree])

    return (
        <Select
            value={value?.toString()}
            onValueChange={(val) => onChange(val ? parseInt(val) : null)}
        >
            <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccionar categoría..." />
            </SelectTrigger>
            <SelectContent>
                {flatOptions.map((opt) => (
                    <SelectItem key={opt.id} value={opt.id.toString()}>
                        <span style={{ paddingLeft: `${opt.level * 16}px` }}>
                            {opt.name}
                        </span>
                    </SelectItem>
                ))}
                {flatOptions.length === 0 && (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                        No hay categorías
                    </div>
                )}
            </SelectContent>
        </Select>
    )
}
