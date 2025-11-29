"use client"

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SalesChartProps {
    data: {
        day: string
        total: number
        count: number
    }[]
}

export function SalesChart({ data }: SalesChartProps) {
    const formattedData = data.map(item => ({
        ...item,
        formattedDate: new Date(item.day).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }),
    }))

    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Ventas Diarias</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={formattedData}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis
                                dataKey="formattedDate"
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `$${value}`}
                            />
                            <Tooltip
                                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Venta Total']}
                                labelFormatter={(label) => `Fecha: ${label}`}
                            />
                            <Line
                                type="monotone"
                                dataKey="total"
                                stroke="#2563eb" // blue-600
                                strokeWidth={2}
                                activeDot={{ r: 8 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
