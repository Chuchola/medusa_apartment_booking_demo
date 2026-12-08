import { CARD } from "@modules/layout/site-map"

// White settings card with a title and lead (+accountCard in design/pug/components/account/account.pug)
export default function AccountCard({
  id,
  title,
  text,
  children,
}: {
  id: string
  title: string
  text?: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`${CARD} p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg`}
    >
      <div className="flex flex-col gap-gutter-xs">
        <h2 id={`${id}-title`} className="text-title-lg text-on-surface">
          {title}
        </h2>
        {text && (
          <p className="text-body-sm text-on-surface-variant">{text}</p>
        )}
      </div>
      {children}
    </section>
  )
}
