import Icon, { type IconName } from "@modules/layout/components/icon"

// An icon with the unread dot in its corner (the inbox icon in design/pug/components/header/header.pug)
export default function DotIcon({
  name,
  dot,
  className,
  strokeWidth,
}: {
  name: IconName
  dot: boolean
  className: string
  strokeWidth?: number
}) {
  return (
    <span className="relative inline-flex shrink-0">
      <Icon name={name} className={className} strokeWidth={strokeWidth} />
      {dot && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-accent ring-2 ring-surface-lowest"
          data-testid="unread-dot"
        />
      )}
    </span>
  )
}
