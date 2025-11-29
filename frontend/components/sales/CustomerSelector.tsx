"use client"

import { useState, useEffect } from "react"
import { Check, ChevronsUpDown, Plus, Search, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import api from "@/lib/api"
import { Customer } from "@/types/sales"
import CreateCustomerDialog from "./CreateCustomerDialog"

interface CustomerSelectorProps {
    onSelect: (customer: Customer | null) => void
    selectedCustomerId?: number
}

export default function CustomerSelector({ onSelect, selectedCustomerId }: CustomerSelectorProps) {
    const [open, setOpen] = useState(false)
    const [value, setValue] = useState("")
    const [customers, setCustomers] = useState<Customer[]>([])
    const [loading, setLoading] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

    useEffect(() => {
        // Initial load of customers (maybe top 20 or recent)
        fetchCustomers("")
    }, [])

    useEffect(() => {
        if (selectedCustomerId && customers.length > 0) {
            const found = customers.find(c => c.id === selectedCustomerId)
            if (found) setSelectedCustomer(found)
        }
    }, [selectedCustomerId, customers])

    const fetchCustomers = async (query: string) => {
        setLoading(true)
        try {
            const url = query
                ? `/sales/customers/?search=${query}`
                : `/sales/customers/`
            const res = await api.get(url)
            setCustomers(res.data)
        } catch (error) {
            console.error("Error fetching customers", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSelect = (customer: Customer) => {
        setSelectedCustomer(customer)
        onSelect(customer)
        setOpen(false)
    }

    const handleCustomerCreated = (newCustomer: Customer) => {
        setCustomers(prev => [newCustomer, ...prev])
        handleSelect(newCustomer)
    }

    return (
        <div className="flex items-center gap-2">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between"
                    >
                        {selectedCustomer ? (
                            <div className="flex flex-col items-start text-left">
                                <span className="font-medium">{selectedCustomer.name}</span>
                                <span className="text-xs text-muted-foreground">{selectedCustomer.tax_id}</span>
                            </div>
                        ) : (
                            <span className="text-muted-foreground">Seleccionar cliente...</span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                    <Command shouldFilter={false}>
                        <CommandInput
                            placeholder="Buscar cliente..."
                            value={value}
                            onValueChange={(val) => {
                                setValue(val)
                                fetchCustomers(val)
                            }}
                        />
                        <CommandList>
                            <CommandEmpty className="py-2 px-2 text-sm">
                                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                    <span>No encontrado.</span>
                                    <CreateCustomerDialog
                                        onSuccess={handleCustomerCreated}
                                        trigger={
                                            <Button variant="outline" size="sm" className="w-full">
                                                <Plus className="mr-2 h-4 w-4" />
                                                Crear "{value}"
                                            </Button>
                                        }
                                    />
                                </div>
                            </CommandEmpty>
                            <CommandGroup heading="Clientes">
                                {customers.map((customer) => (
                                    <CommandItem
                                        key={customer.id}
                                        value={customer.name}
                                        onSelect={() => handleSelect(customer)}
                                        className="cursor-pointer data-[disabled]:pointer-events-auto data-[disabled]:opacity-100"
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                selectedCustomer?.id === customer.id ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        <div className="flex flex-col">
                                            <span>{customer.name}</span>
                                            <span className="text-xs text-muted-foreground">{customer.tax_id}</span>
                                        </div>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {!selectedCustomer && (
                <CreateCustomerDialog onSuccess={handleCustomerCreated} />
            )}
        </div>
    )
}
