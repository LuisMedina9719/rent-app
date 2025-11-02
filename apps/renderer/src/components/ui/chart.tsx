// apps/renderer/src/components/ui/chart.tsx
import * as React from "react"
import { ResponsiveContainer, Tooltip, TooltipProps } from "recharts"
import { cn } from "@/lib/utils"

/**
 * Contenedor responsivo estándar para Recharts.
 * Dale una altura (height) y el chart ocupará 100% del ancho/alto.
 */
export function ChartContainer({
  className,
  children,
  height = 240,
}: {
  className?: string
  children: React.ReactNode
  height?: number
}) {
  return (
    <div className={cn("w-full", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children as any}
      </ResponsiveContainer>
    </div>
  )
}

/**
 * Re-export simple del Tooltip de Recharts para usarlo como <ChartTooltip />
 * Mantiene la API de <Tooltip ... /> de recharts.
 */
export const ChartTooltip = Tooltip

/**
 * Contenido por defecto del tooltip.
 * Puedes personalizar estilos según tu tema Tailwind.
 */
export function ChartTooltipContent(props: TooltipProps<number, string>) {
  const { active, payload, label } = props
  if (!active || !payload || payload.length === 0) return null

  return (
    <div className="rounded-md border bg-white/95 shadow-md backdrop-blur px-3 py-2 text-sm">
      {label && <div className="mb-1 font-medium text-gray-900">{label}</div>}
      <div className="space-y-0.5">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            {/* punto de color */}
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: (p.color as string) || "#8884d8" }}
            />
            <span className="text-gray-600">
              {p.name}: <span className="font-medium text-gray-900">{p.value}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}