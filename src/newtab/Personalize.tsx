import { ArrowUp, ArrowDown } from 'lucide-react'
import { defaultDesk, widgets, type Desk, type Widget } from '@/shared/desk'

export function Personalize({
  desk = defaultDesk,
  onSave,
}: {
  desk?: Desk
  onSave: (next: Desk) => void
}) {
  const hidden = (Object.keys(widgets) as Widget[]).filter(
    (id) => !desk.right.includes(id) && !desk.left.includes(id),
  )
  return (
    <details>
      <summary className="cursor-pointer accent-text">چیدمان من</summary>
      <input
        className="field mt-3"
        placeholder="دوست داری چی صدات کنم؟"
        maxLength={24}
        defaultValue={desk.name}
        onBlur={(e) => onSave({ ...desk, name: e.target.value.trim() })}
      />
      {(['right', 'left', 'hidden'] as const).map((side) => {
        const list = side === 'hidden' ? hidden : desk[side]
        return (
          <div key={side} className="mt-3">
            <p className="text-xs text-white/60">
              {side === 'right' ? 'ستون راست' : side === 'left' ? 'ستون چپ' : 'پنهان'}
            </p>
            {list.map((id, index) => {
              function move(delta: number) {
                if (side === 'hidden') return
                const next = list.slice()
                next.splice(index, 1)
                next.splice(index + delta, 0, id)
                onSave({ ...desk, [side]: next })
              }
              return (
                <div key={id} className="flex items-center gap-3 border-b border-white/10 py-2">
                  <span className="flex-1">{widgets[id]}</span>
                  {side !== 'hidden' && (
                    <>
                      <button
                        aria-label="بالاتر"
                        className="disabled:opacity-25"
                        disabled={!index}
                        onClick={() => move(-1)}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        aria-label="پایین‌تر"
                        className="disabled:opacity-25"
                        disabled={index === list.length - 1}
                        onClick={() => move(1)}
                      >
                        <ArrowDown size={15} />
                      </button>
                    </>
                  )}
                  <select
                    aria-label={widgets[id]}
                    className="rounded-lg bg-slate-800 p-1 text-xs"
                    value={side}
                    onChange={(event) => {
                      const next = {
                        ...desk,
                        right: desk.right.filter((x) => x !== id),
                        left: desk.left.filter((x) => x !== id),
                      }
                      const target = event.target.value
                      if (target === 'left' || target === 'right') next[target].push(id)
                      onSave(next)
                    }}
                  >
                    <option value="right">راست</option>
                    <option value="left">چپ</option>
                    <option value="hidden">پنهان</option>
                  </select>
                </div>
              )
            })}
          </div>
        )
      })}
      <button className="intent-chip mt-3" onClick={() => onSave({ ...defaultDesk, name: desk.name })}>
        چیدمان اولیه
      </button>
    </details>
  )
}
