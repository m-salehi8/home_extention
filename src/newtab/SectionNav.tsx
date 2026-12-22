import { useEffect, useState } from 'react'
import { sectionId, widgets, type Widget } from '@/shared/desk'

const CORE_SECTIONS = [
  { id: sectionId('search'), label: 'جست‌وجو' },
  { id: sectionId('links'), label: 'لینک‌ها' },
] as const

export function SectionNav({ widgetIds }: { widgetIds: Widget[] }) {
  const items = [
    ...CORE_SECTIONS,
    ...widgetIds.map((id) => ({ id: sectionId(id), label: widgets[id] })),
  ]
  const sectionKey = items.map((item) => item.id).join('|')
  const [active, setActive] = useState(items[0]?.id ?? '')

  useEffect(() => {
    const nodes = sectionKey
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node))
    if (!nodes.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActive(visible.target.id)
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: [0.15, 0.4, 0.7] },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [sectionKey])

  return (
    <nav className="desk-section-nav" aria-label="بخش‌های صفحه">
      <p className="desk-section-nav-label">برو به</p>
      <div className="desk-section-nav-list">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={active === item.id ? 'desk-section-link is-active' : 'desk-section-link'}
            aria-current={active === item.id ? 'location' : undefined}
            onClick={(event) => {
              const target = document.getElementById(item.id)
              if (!target) return
              event.preventDefault()
              const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
              target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
              target.focus({ preventScroll: true })
              history.replaceState(null, '', `#${item.id}`)
              setActive(item.id)
            }}
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
