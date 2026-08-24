export function Logo({ className = '', inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <span className="text-nex-yellow font-bold text-xl tracking-wider">NEX</span>
      <span className={`font-bold text-xl tracking-wider ${inverted ? 'text-white' : 'text-[var(--color-nex-text)]'}`}>
        OPERA
      </span>
    </div>
  )
}