import { ICON_PATHS, RUN_PATHS } from './paths'
import type { IconKey } from './keys'

type Props = { name: string; className?: string; title?: string }

function Paths({ paths }: { paths: string[] }) {
  return (
    <>
      {paths.map((d, i) =>
        d.startsWith('~') ? (
          <path key={i} d={d.slice(1)} strokeDasharray="2.2 2.6" />
        ) : (
          <path key={i} d={d} />
        ),
      )}
    </>
  )
}

const svgProps = {
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function Icon({ name, className, title }: Props) {
  const paths = ICON_PATHS[name as IconKey]
  if (!paths) return null
  return (
    <svg {...svgProps} className={className} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <Paths paths={paths} />
    </svg>
  )
}

export function RunIcon({ className, title }: { className?: string; title?: string }) {
  return (
    <svg {...svgProps} className={className} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <Paths paths={RUN_PATHS} />
    </svg>
  )
}
