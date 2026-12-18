/** İl plaka kodunu araç plakası gibi gösterir. */
export function Plate({ code, large = false }: { code: number; large?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-stretch overflow-hidden rounded border-2 border-ink bg-white font-extrabold text-ink tabular-nums ${
        large ? 'h-12 text-3xl' : 'h-7 text-base'
      }`}
    >
      <span className={`bg-[#1746a2] ${large ? 'w-3' : 'w-1.5'}`} />
      <span className={`flex items-center leading-none ${large ? 'px-3 pt-1' : 'px-1.5 pt-0.5'}`}>
        {String(code).padStart(2, '0')}
      </span>
    </span>
  )
}
