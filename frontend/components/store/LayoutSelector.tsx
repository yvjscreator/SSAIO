import { cn } from "@/lib/utils"
import { Check, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"

interface LayoutOption {
    value: string
    label: string
    description?: string
    icon?: React.ReactNode
}

interface LayoutSelectorProps {
    value: string
    onChange: (value: string) => void
    options: LayoutOption[]
    onPreview?: (value: string) => void
}

export default function LayoutSelector({ value, onChange, options, onPreview }: LayoutSelectorProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {options.map((option) => {
                const isSelected = value === option.value
                return (
                    <div
                        key={option.value}
                        className={cn(
                            "relative rounded-lg border-2 p-4 transition-all hover:bg-accent group",
                            isSelected ? "border-primary bg-accent" : "border-muted bg-card"
                        )}
                    >
                        <div
                            className="cursor-pointer"
                            onClick={() => onChange(option.value)}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-semibold text-sm">{option.label}</span>
                                {isSelected && <Check className="h-4 w-4 text-primary" />}
                            </div>

                            <div className="aspect-video w-full bg-muted rounded-md mb-2 flex items-center justify-center text-muted-foreground">
                                {option.icon ? option.icon : <span className="text-xs">Preview</span>}
                            </div>

                            {option.description && (
                                <p className="text-xs text-muted-foreground">{option.description}</p>
                            )}
                        </div>

                        {onPreview && (
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        onPreview(option.value)
                                    }}
                                    title="Ver Vista Previa"
                                >
                                    <Eye className="h-3 w-3" />
                                </Button>
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}
