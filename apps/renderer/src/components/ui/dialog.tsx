import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"

type DialogContextType = {
  open: boolean
  setOpen: (v: boolean) => void
}
const DialogCtx = React.createContext<DialogContextType | null>(null)

type DialogRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function Dialog({ open: cOpen, defaultOpen, onOpenChange, children }: DialogRootProps) {
  const [uOpen, setUOpen] = React.useState(!!defaultOpen)
  const open = cOpen ?? uOpen
  const setOpen = (v: boolean) => {
    if (cOpen === undefined) setUOpen(v)
    onOpenChange?.(v)
  }
  const value = React.useMemo(() => ({ open, setOpen }), [open])

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    if (open) document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return <DialogCtx.Provider value={value}>{children}</DialogCtx.Provider>
}

export function DialogTrigger({ asChild, children }: { asChild?: boolean; children: React.ReactElement }) {
  const ctx = React.useContext(DialogCtx)!
  const onClick = () => ctx.setOpen(true)
  return asChild
    ? React.cloneElement(children, { onClick: (e: any) => { children.props.onClick?.(e); onClick() } })
    : <button onClick={onClick}>{children}</button>
}

export function DialogContent({
  className,
  children,
}: { className?: string; children: React.ReactNode }) {
  const ctx = React.useContext(DialogCtx)!
  if (!ctx.open) return null
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      aria-modal="true" role="dialog"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) ctx.setOpen(false)
      }}
    >
      <div className="absolute inset-0 bg-black/40" />
      <div className={cn(
        "relative z-10 w-full max-w-md rounded-lg border bg-white p-4 shadow-lg",
        className
      )}>
        {children}
      </div>
    </div>,
    document.body
  )
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-3", className)} {...props} />
}
export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4 flex justify-end gap-2", className)} {...props} />
}
export function DialogTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-lg font-semibold", className)} {...props} />
}
export function DialogDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-gray-600", className)} {...props} />
}