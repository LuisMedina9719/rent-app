"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Users, Building, DollarSign, FileText } from "lucide-react"

console.log("[DASHBOARD CONTENT] render");

const chartData = [
  { month: "Ene", ingresos: 45000, gastos: 12000 },
  { month: "Feb", ingresos: 52000, gastos: 15000 },
  { month: "Mar", ingresos: 48000, gastos: 11000 },
  { month: "Abr", ingresos: 61000, gastos: 18000 },
  { month: "May", ingresos: 55000, gastos: 14000 },
  { month: "Jun", ingresos: 67000, gastos: 16000 },
]

const chartConfig = {
  ingresos: {
    label: "Ingresos",
    color: "hsl(var(--chart-1))",
  },
  gastos: {
    label: "Gastos",
    color: "hsl(var(--chart-2))",
  },
}

const stats = [
  {
    title: "Total Arrendatarios",
    value: "248",
    change: "+12%",
    icon: Users,
    color: "text-primary",
  },
  {
    title: "Propiedades Activas",
    value: "89",
    change: "+3%",
    icon: Building,
    color: "text-secondary",
  },
  {
    title: "Ingresos del Mes",
    value: "$67,000",
    change: "+8%",
    icon: DollarSign,
    color: "text-accent",
  },
  {
    title: "Contratos Pendientes",
    value: "12",
    change: "-2%",
    icon: FileText,
    color: "text-muted-foreground",
  },
]

export function DashboardContent() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Resumen general de tu gestión de arrendatarios</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  <span className={stat.change.startsWith("+") ? "text-primary" : "text-destructive"}>
                    {stat.change}
                  </span>{" "}
                  desde el mes pasado
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Chart */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-foreground">Ingresos vs Gastos</CardTitle>
            <CardDescription>Comparación mensual de ingresos y gastos de propiedades</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    axisLine={{ stroke: "hsl(var(--border))" }}
                  />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))" }} axisLine={{ stroke: "hsl(var(--border))" }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="ingresos" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gastos" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-foreground">Actividad Reciente</CardTitle>
            <CardDescription>Últimas acciones en el sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-primary" />
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium text-foreground">Nuevo contrato firmado</p>
                <p className="text-xs text-muted-foreground">Apartamento 3B - María González</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-secondary" />
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium text-foreground">Pago recibido</p>
                <p className="text-xs text-muted-foreground">$1,200 - Casa 15A</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-accent" />
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium text-foreground">Mantenimiento programado</p>
                <p className="text-xs text-muted-foreground">Edificio Norte - Plomería</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-muted-foreground" />
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium text-foreground">Renovación de contrato</p>
                <p className="text-xs text-muted-foreground">Oficina 2C - Empresa ABC</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
