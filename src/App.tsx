import { useEffect, useRef, useState, type TouchEvent } from 'react'

type Habit = {
  id: string
  name: string
  note: string
  color: string
  tint: string
  icon: 'water' | 'book' | 'move' | 'moon'
}

type Tab = 'home' | 'stats' | 'profile'

const habits: Habit[] = [
  { id: 'water', name: '晨间喝水', note: '给今天一个温柔的开始', color: '#79aaa0', tint: '#e2efeb', icon: 'water' },
  { id: 'reading', name: '阅读十页', note: '一点点积累，也很了不起', color: '#a394c4', tint: '#eee9f5', icon: 'book' },
  { id: 'stretch', name: '舒展身体', note: '让身体慢慢醒过来', color: '#d3967d', tint: '#f5e8df', icon: 'move' },
  { id: 'sleep', name: '睡前整理', note: '收好今天，也期待明天', color: '#849abd', tint: '#e6ecf4', icon: 'moon' },
]

function dateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function readCheckedHabits(key: string): Record<string, boolean> {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as Record<string, boolean> : {}
  } catch {
    return {}
  }
}

function HabitIcon({ type, size = 22 }: { type: Habit['icon']; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  if (type === 'water') return <svg {...common}><path d="M12 3.2s-6 6.7-6 11a6 6 0 0 0 12 0c0-4.3-6-11-6-11Z" /><path d="M9.3 15.7a2.8 2.8 0 0 0 2.8 2.2" /></svg>
  if (type === 'book') return <svg {...common}><path d="M4.5 5.5c2.7-.8 5.2-.3 7.5 1.5v13c-2.3-1.8-4.8-2.3-7.5-1.5z" /><path d="M19.5 5.5c-2.7-.8-5.2-.3-7.5 1.5v13c2.3-1.8 4.8-2.3 7.5-1.5z" /></svg>
  if (type === 'move') return <svg {...common}><circle cx="12" cy="5" r="2" /><path d="m9.5 10 2.5-2 2.5 2 2.8 1.2M12 8l-1 5-3 2.5M11 13l3 2 1.5 4M10.5 12l-4.2-.3" /></svg>
  return <svg {...common}><path d="M19.8 14.2A8 8 0 0 1 9.8 4.1 8.3 8.3 0 1 0 19.8 14.2Z" /><path d="m17 4 .5 1.5L19 6l-1.5.5L17 8l-.5-1.5L15 6l1.5-.5z" /></svg>
}

function CheckMark({ size = 34 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.3 4.1L19 7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function getGreeting(hour: number) {
  if (hour < 11) return '早上好，慢慢开始就好。'
  if (hour < 18) return '午后好，记得照顾自己。'
  return '晚上好，今天也辛苦啦。'
}

function App() {
  const now = new Date()
  const storageKey = `habit-tracker-checkins:${dateKey(now)}`
  const [selected, setSelected] = useState(0)
  const [checked, setChecked] = useState<Record<string, boolean>>(() => readCheckedHabits(storageKey))
  const [tab, setTab] = useState<Tab>('home')
  const touchStart = useRef<number | null>(null)
  const habit = habits[selected]
  const completedCount = habits.filter((item) => checked[item.id]).length
  const dateText = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(now)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(checked))
  }, [checked, storageKey])

  function changeHabit(direction: number) {
    setSelected((current) => (current + direction + habits.length) % habits.length)
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    if (touchStart.current === null) return
    const delta = event.changedTouches[0].clientX - touchStart.current
    if (Math.abs(delta) > 45) changeHabit(delta < 0 ? 1 : -1)
    touchStart.current = null
  }

  const isChecked = Boolean(checked[habit.id])

  return (
    <div className="app-shell">
      <div className="page-glow page-glow-one" />
      <div className="page-glow page-glow-two" />

      <main className="page-content">
        {tab === 'home' ? (
          <>
            <header className="topbar">
              <div>
                <p className="date-label">{dateText}</p>
                <h1>{getGreeting(now.getHours())}</h1>
              </div>
              <div className="streak-pill" aria-label={`今天完成${completedCount}项`}>
                <span className="streak-sparkle">✳</span>
                <span>{completedCount}<small>/{habits.length}</small></span>
              </div>
            </header>

            <section
              className="focus-section"
              aria-label="当前习惯"
              onTouchStart={(event) => { touchStart.current = event.touches[0].clientX }}
              onTouchEnd={handleTouchEnd}
              onMouseDown={(event) => { touchStart.current = event.clientX }}
              onMouseUp={(event) => {
                if (touchStart.current === null) return
                const delta = event.clientX - touchStart.current
                if (Math.abs(delta) > 55) changeHabit(delta < 0 ? 1 : -1)
                touchStart.current = null
              }}
              onMouseLeave={() => { touchStart.current = null }}
            >
              <div className="focus-label"><span className="focus-label-dot" />此刻，专注于</div>
              <h2 key={habit.id} className="habit-title">{habit.name}</h2>
              <p className="habit-note">{habit.note}</p>

              <button
                className={`check-button${isChecked ? ' is-checked' : ''}`}
                style={{ '--habit-color': habit.color, '--habit-tint': habit.tint } as React.CSSProperties}
                type="button"
                onClick={() => setChecked((current) => ({ ...current, [habit.id]: !current[habit.id] }))}
                aria-pressed={isChecked}
                aria-label={isChecked ? `取消${habit.name}打卡` : `完成${habit.name}打卡`}
              >
                <span className="check-button-inner">
                  {isChecked ? <CheckMark size={42} /> : <span className="check-button-plus">+</span>}
                </span>
                <span className="button-caption">{isChecked ? '今天完成啦' : '轻点，完成打卡'}</span>
              </button>

              <div className="pager" aria-label={`第${selected + 1}项，共${habits.length}项`}>
                {habits.map((item, index) => (
                  <button key={item.id} type="button" className={`pager-dot${index === selected ? ' active' : ''}`} onClick={() => setSelected(index)} aria-label={`切换到${item.name}`} />
                ))}
              </div>
            </section>

            <section className="today-section" aria-labelledby="today-title">
              <div className="section-heading">
                <div>
                  <p className="section-eyebrow">A LITTLE EVERY DAY</p>
                  <h2 id="today-title">今天的习惯 <span>{completedCount}/{habits.length}</span></h2>
                </div>
                <span className="tiny-flower" aria-hidden="true">✿</span>
              </div>
              <div className="habit-list">
                {habits.map((item, index) => {
                  if (index === selected) return null
                  const done = Boolean(checked[item.id])
                  return (
                    <button className={`habit-row${done ? ' row-done' : ''}`} key={item.id} type="button" onClick={() => setSelected(index)}>
                      <span className="habit-icon" style={{ '--habit-color': item.color, '--habit-tint': item.tint } as React.CSSProperties}><HabitIcon type={item.icon} /></span>
                      <span className="habit-row-name">{item.name}</span>
                      <span className={`row-status${done ? ' done' : ''}`}>{done ? <CheckMark size={15} /> : <span className="row-chevron">›</span>}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          </>
        ) : (
          <section className="placeholder-view">
            <div className="placeholder-art" aria-hidden="true">{tab === 'stats' ? '◌' : '✿'}</div>
            <p className="section-eyebrow">A LITTLE EVERY DAY</p>
            <h1>{tab === 'stats' ? '慢慢积累，会有回响。' : '留一点时间给自己。'}</h1>
            <p className="placeholder-copy">{tab === 'stats' ? '统计日历正在准备中，先从今天开始吧。' : '个人主页即将到来，愿每一天都轻松一点。'}</p>
            <button className="back-home" type="button" onClick={() => setTab('home')}>回到今天 <span>→</span></button>
          </section>
        )}
      </main>

      <nav className="bottom-nav" aria-label="主导航">
        <button type="button" className={`nav-item${tab === 'home' ? ' selected' : ''}`} onClick={() => setTab('home')} aria-current={tab === 'home' ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3.5 10 8.5-7 8.5 7v10a1 1 0 0 1-1 1h-5.3v-6.5h-4.4V21H4.5a1 1 0 0 1-1-1z" /></svg><span>首页</span>
        </button>
        <button type="button" className={`nav-item${tab === 'stats' ? ' selected' : ''}`} onClick={() => setTab('stats')} aria-current={tab === 'stats' ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V3" /></svg><span>统计</span>
        </button>
        <button type="button" className={`nav-item${tab === 'profile' ? ' selected' : ''}`} onClick={() => setTab('profile')} aria-current={tab === 'profile' ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></svg><span>我的</span>
        </button>
      </nav>
    </div>
  )
}

export default App
