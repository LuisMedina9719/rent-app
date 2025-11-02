"use client"

import type React from "react"

import { api, CreateTenantDto, formatRut, normalizeRutBase, extractDv, Tenant, splitrut } from "@/services/api"
import { useEffect } from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Edit, Trash2, Search } from "lucide-react"



export function TenantDashboard() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [formData, setFormData] = useState({
    rut: "",
    dv: "",
    name: "",
    email: "",
    phone: "",
  });

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api.tenants.list()
      .then(res => {if (alive) setTenants(res)})
      .catch(err => setError(err.message || 'Error al cargar arrendatarios'))
      .finally(() => setLoading(false))
    return () => {alive = false}
  }, []);



  const filteredTenants = tenants.filter(
    (tenant) =>
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.rut.includes(searchTerm) ||
      tenant.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedRut : number = Number(formData.rut)

    if (editingTenant) {
      // Editar arrendatario existente
      setTenants(
        tenants.map((tenant) =>
          tenant.rut === editingTenant.rut ? { ...tenant, ...formData } : tenant
        )
      );
    } else {
      // Crear nuevo arrendatario
      const newTenant: CreateTenantDto ={
        ... formData,
        rut: normalizedRut,
      };

      api.tenants.create(newTenant)
        .then(() => {
          setTenants([])
          api.tenants.list().then((res) => setTenants(res));
        })

    }

    // Resetear formulario
    setFormData({ rut: "", dv: "", name: "", email: "", phone: "" });
    setEditingTenant(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (tenant: Tenant) => {
    setEditingTenant(tenant);
    setFormData({
      rut: tenant.rut.toString(),
      dv: tenant.dv,
      name: tenant.name,
      email: tenant.email,
      phone: tenant.phone,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (rut: string) => {
    setTenants(tenants.filter((tenant) => tenant.rut !== rut));
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingTenant(null);
    setFormData({ rut: "", dv: "", name: "", email: "", phone: "" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Arrendatarios
          </h1>
          <p className="text-muted-foreground">
            Gestiona la información de tus arrendatarios
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => setEditingTenant(null)}
              className="gap-2 bg-green-800 hover:bg-green-600 text-white "
            >
              <Plus className="h-4 w-4" />
              Nuevo Arrendatario
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingTenant ? "Editar Arrendatario" : "Nuevo Arrendatario"}
              </DialogTitle>
              <DialogDescription>
                {editingTenant
                  ? "Modifica la información del arrendatario"
                  : "Ingresa los datos del nuevo arrendatario"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="rut">RUT</Label>
                  <Input
                    className=" focus:border-green-600 focus:ring-green-600"
                    id="rut"
                    value={
                      formData.rut && formData.dv
                        ? formatRut(formData.rut, formData.dv)
                        : formData.rut
                    }
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, "")
                      setFormData((prev) => ({ ...prev, rut: raw, dv: prev.dv}))
                    }}
                    onBlur={() => {
                      const { base, dv } = splitrut(formData.rut + formData.dv)
                      if (base && dv) {
                        setFormData((prev) => ({ ...prev, rut: base, dv}))
                      }
                    }}
                    placeholder="12.345.678-9"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="name">Nombre Completo</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Juan Pérez González"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="juan.perez@email.com"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="+56 9 8765 4321"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDialogClose}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-green-800 hover:bg-green-600 text-white "
                >
                  {editingTenant ? "Guardar Cambios" : "Crear Arrendatario"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="md:col-span-3 bg-green-50">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, RUT o correo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total Arrendatarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {tenants.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tenants Table */}
      <Card className="bg-green-50">
        <CardHeader>
          <CardTitle>Lista de Arrendatarios</CardTitle>
          <CardDescription>
            Información completa de todos los arrendatarios registrados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>RUT</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Correo</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTenants.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-8 text-muted-foreground"
                    >
                      {searchTerm
                        ? "No se encontraron arrendatarios"
                        : "No hay arrendatarios registrados"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTenants.map((tenant) => (
                    <TableRow key={tenant.rut}>
                      <TableCell className="font-medium">
                        {tenant.rut}-{tenant.dv}
                      </TableCell>
                      <TableCell>{tenant.name}</TableCell>
                      <TableCell>{tenant.email}</TableCell>
                      <TableCell>{tenant.phone}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(tenant)}
                            className="gap-1"
                          >
                            <Edit className="h-3 w-3" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(tenant.rut)}
                            className="gap-1 text-red-500 hover:text-destructive "
                          >
                            <Trash2 className="h-3 w-3" />
                            Eliminar
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
