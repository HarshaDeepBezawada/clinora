type ClinicalStatusBadgeProps = {
  label: string
  className?: string
}

const toneClasses = {
  success: 'border-emerald-300 bg-emerald-100 text-emerald-950',
  warning: 'border-amber-300 bg-amber-100 text-amber-950',
  danger: 'border-red-300 bg-red-100 text-red-950',
  information: 'border-blue-300 bg-blue-100 text-blue-950',
}

const dotClasses = {
  success: 'bg-emerald-700',
  warning: 'bg-amber-700',
  danger: 'bg-red-700',
  information: 'bg-blue-700',
}

function getTone(label: string): keyof typeof toneClasses {
  const status = label.toLowerCase().replaceAll('-', ' ').trim()

  if (
    ['confirmed', 'complete', 'completed', 'verified', 'ready', 'report ready', 'published'].includes(
      status,
    )
  ) {
    return 'success'
  }
  if (['reminder sent', 'filling fast'].includes(status)) return 'warning'
  if (['cancelled', 'canceled', 'no show', 'at risk'].includes(status)) return 'danger'
  return 'information'
}

export function ClinicalStatusBadge({ label, className = '' }: ClinicalStatusBadgeProps) {
  const tone = getTone(label)

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold leading-none ${toneClasses[tone]} ${className}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClasses[tone]}`} />
      {label}
    </span>
  )
}
