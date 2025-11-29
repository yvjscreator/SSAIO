"use client"

import { useState, useEffect } from "react"
import api from "@/lib/api"
import { TenantMembership } from "@/types/users"
import InviteUserDialog from "@/components/users/InviteUserDialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { toast } from "sonner"

export default function UsersPage() {
    const [members, setMembers] = useState<TenantMembership[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadMembers()
    }, [])

    const loadMembers = async () => {
        try {
            const res = await api.get('/users/members/')
            setMembers(res.data)
        } catch (error) {
            console.error("Error loading members", error)
            toast.error("Error al cargar usuarios")
        } finally {
            setLoading(false)
        }
    }

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Usuarios y Permisos</h1>
                <InviteUserDialog onSuccess={loadMembers} />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Miembros del Equipo</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Usuario</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead>Fecha Ingreso</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {members.map((member) => (
                                <TableRow key={member.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarFallback>
                                                    {getInitials(member.user.first_name, member.user.last_name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    {member.user.first_name} {member.user.last_name}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {member.user.email}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {member.role === 'OWNER' ? (
                                            <Badge variant="default">Dueño</Badge>
                                        ) : (
                                            <Badge variant="secondary">Empleado</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {member.is_active ? (
                                            <Badge className="bg-green-500">Activo</Badge>
                                        ) : (
                                            <Badge variant="destructive">Inactivo</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {member.joined_at ? (
                                            format(new Date(member.joined_at), "d MMM yyyy", { locale: es })
                                        ) : (
                                            <span className="text-muted-foreground text-xs">Pendiente</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {members.length === 0 && !loading && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                        No hay usuarios registrados.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
