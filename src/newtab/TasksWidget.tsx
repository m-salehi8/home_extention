import { useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { Glass, WidgetTitle } from '@/components/Glass'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatJalaliDayKey } from '@/shared/jalali'
import { toFaDigits } from '@/shared/format'
import { addTask, doneTasks, openTasks, removeTask, toggleTask } from '@/shared/tasks'
import type { DeskTask } from '@/shared/types'
import { cn } from 'cn'

export function TasksWidget({
  tasks,
  onChange,
}: {
  tasks: DeskTask[]
  onChange: (tasks: DeskTask[]) => void
}) {
  const [draft, setDraft] = useState('')
  const [showDone, setShowDone] = useState(false)
  const open = openTasks(tasks)
  const done = doneTasks(tasks)

  function submit() {
    const next = addTask(tasks, draft)
    if (next === tasks) return
    onChange(next)
    setDraft('')
  }

  return (
    <Glass className="desk-rail-widget tasks-widget" aria-labelledby="tasks-heading">
      <WidgetTitle eyebrow="فهرست کوتاه" title="کارهای امروز" titleId="tasks-heading" />
      <form
        className="tasks-composer"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <label className="sr-only" htmlFor="today-task">
          کار تازه
        </label>
        <Input
          id="today-task"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="کار بعدی را بنویس…"
          className="h-9 flex-1 rounded-full border-white/10 bg-white/8 text-white placeholder:text-white/55"
        />
        <Button
          type="submit"
          size="sm"
          className="rounded-full bg-white/12 text-white hover:bg-white/20"
          disabled={!draft.trim()}
        >
          <Plus />
          افزودن
        </Button>
      </form>
      {open.length === 0 && done.length === 0 ? (
        <p className="tasks-empty">هنوز کاری ننوشته‌ای. یادداشت جدا می‌ماند.</p>
      ) : (
        <ul className="tasks-list">
          {open.map((task) => (
            <TaskRow key={task.id} task={task} tasks={tasks} onChange={onChange} />
          ))}
        </ul>
      )}
      {done.length > 0 ? (
        <div className="tasks-done">
          <button
            type="button"
            className="tasks-done-toggle"
            aria-expanded={showDone}
            onClick={() => setShowDone((value) => !value)}
          >
            {showDone
              ? 'پنهان کردن انجام‌شده‌ها'
              : `${toFaDigits(done.length)} کار انجام‌شده`}
          </button>
          {showDone ? (
            <ul className="tasks-list">
              {done.map((task) => (
                <TaskRow key={task.id} task={task} tasks={tasks} onChange={onChange} />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </Glass>
  )
}

function TaskRow({
  task,
  tasks,
  onChange,
}: {
  task: DeskTask
  tasks: DeskTask[]
  onChange: (tasks: DeskTask[]) => void
}) {
  return (
    <li className={cn('tasks-item', task.done && 'is-done')}>
      <button
        type="button"
        className="tasks-check"
        aria-pressed={task.done}
        aria-label={task.done ? `برگرداندن ${task.title}` : `انجام شد: ${task.title}`}
        onClick={() => onChange(toggleTask(tasks, task.id))}
      >
        {task.done ? <Check className="size-3.5" /> : null}
      </button>
      <div className="tasks-item-body">
        <p className="tasks-item-title">{task.title}</p>
        {task.dueDay ? <p className="tasks-item-due">{formatJalaliDayKey(task.dueDay)}</p> : null}
      </div>
      <button
        type="button"
        className="icon-hit"
        aria-label={`حذف ${task.title}`}
        onClick={() => onChange(removeTask(tasks, task.id))}
      >
        <Trash2 className="size-3.5" />
      </button>
    </li>
  )
}
