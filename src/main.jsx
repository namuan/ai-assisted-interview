import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, CircleCheck,
  ClipboardCheck, Clock3, Copy, Download, FileText, Flag, ListChecks, Menu, Moon,
  RotateCcw, SquareTerminal, Sun, Ticket, TriangleAlert, X
} from 'lucide-react'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './style.css'
import { audit, cases, duration, reflection, steps } from './course'
import { downloadSubmission, loadLab, newLab, storageKey } from './progress'
import readme from '../starter/README.md?raw'

function Starter() {
  return <a className="starter button" href="./orders-starter.zip" download aria-label="Starter repo"><Download /> <span>Starter repo</span></a>
}

function Header({ dark, toggle, open }) {
  return <header>
    <div className="identity"><img src="./lab.svg" alt="" />Interview Lab</div>
    <div className="course-title">AI-Assisted Spring Boot</div>
    <nav>
      <button onClick={() => open('guide')} aria-label="Lab guide"><BookOpen /><span>Lab guide</span></button>
      <Starter />
      <button className="icon theme" onClick={toggle} aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}>{dark ? <Sun /> : <Moon />}</button>
    </nav>
  </header>
}

function Sidebar({ lab, go, open }) {
  return <div className="side-inner">
    <div className="progress-title"><strong>Lab progress</strong><span>{lab.completed} of {steps.length} steps</span></div>
    <div className="meter" aria-hidden="true">{steps.map((s, i) => <i key={s.name} className={i < lab.completed ? 'filled' : ''} />)}</div>
    <ol className="steps">
      {steps.map(({ name, minutes }, i) => <li key={name} className={i < lab.completed ? 'done' : ''}>
        <button onClick={() => go(i)} aria-current={i === lab.current ? 'step' : undefined} aria-label={`${name}, step ${i}${i < lab.completed ? ', complete' : ''}`}>
          <span className="number">{i < lab.completed ? <Check /> : i}</span>{name}<span className="mins">{minutes}m</span>
        </button>
      </li>)}
    </ol>
    <div className="resources">
      <h2>Resources</h2>
      <button onClick={() => open('ticket')}><Ticket />Project ticket<ArrowUpRight /></button>
      <a href="./review-checklist.pdf" download><ListChecks />Review checklist<Download /></a>
      {lab.completed === steps.length && <button onClick={() => downloadSubmission(lab)}><FileText />Submission<Download /></button>}
    </div>
    <button className="reset" onClick={() => open('reset')}><RotateCcw />Reset progress</button>
  </div>
}

function TicketCard({ open }) {
  return <section className="ticket-card">
    <div className="ticket-id"><Ticket />ORD-142</div>
    <h2>Order cancellation + status update hardening</h2>
    <button className="primary" onClick={() => open('ticket')}>View ticket <ArrowUpRight /></button>
  </section>
}

function Prompt({ text }) {
  const [state, setState] = useState('Copy prompt')
  const code = useRef(null)
  useEffect(() => {
    if (state === 'Copy prompt') return
    const timer = setTimeout(() => setState('Copy prompt'), 2400)
    return () => clearTimeout(timer)
  }, [state])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('Copied!')
    } catch {
      window.getSelection().selectAllChildren(code.current)
      setState('Selected — copy manually')
    }
  }
  return <section className="prompt">
    <div className="prompt-top">
      <h2><SquareTerminal />Cursor prompt</h2>
      <button onClick={copy} aria-live="polite">{state === 'Copied!' ? <Check /> : <Copy />}{state}</button>
    </div>
    <pre ref={code}>{text}</pre>
  </section>
}

function TextField({ label, value, onChange, placeholder }) {
  return <label className="field">{label}
    <textarea required value={value} rows={label ? 2 : 4} aria-label={label || 'Checkpoint answer'} placeholder={placeholder || 'Write your answer…'}
      onChange={e => {
        e.target.setCustomValidity('')
        onChange(e.target.value)
      }} />
  </label>
}

function Checkpoint({ lab, update, go, finish }) {
  const { current, completed, answers, tests, review, decisions } = lab
  const lesson = steps[current]
  const final = current === steps.length - 1
  const blocked = current > completed
  const [error, setError] = useState('')
  function change(key, index, value) {
    setError('')
    const values = [...lab[key]]
    values[index] = value
    update({ [key]: values, completed: Math.min(completed, current) })
  }
  function submit(event) {
    event.preventDefault()
    if (blocked) return
    const textareas = [...event.currentTarget.querySelectorAll('textarea')]
    const invalid = textareas.find(field => !field.value.trim())
    if (invalid) {
      invalid.setCustomValidity('Enter an answer to continue.')
      invalid.reportValidity()
      return
    }
    if (current === 6 && review.includes('No')) {
      setError('Resolve the issues marked “No” and rerun your tests before continuing.')
      return
    }
    if (final && new Set([0, 2, 4].map(i => decisions[i].trim().toLowerCase())).size < 3) {
      setError('Record three different rejected suggestions.')
      return
    }
    finish()
  }
  return <form className="checkpoint" onSubmit={submit}>
    <h2><Flag />Checkpoint</h2>
    <h3>{lesson.question}</h3>
    <p>{lesson.hint}</p>
    {current === 5 && <div className="checks">{cases.map((item, i) => <label key={item}>
      <input type="checkbox" required checked={tests[i]} onChange={e => change('tests', i, e.target.checked)} />{item}
    </label>)}</div>}
    {current < answers.length && <TextField value={answers[current]} placeholder={lesson.placeholder} onChange={value => change('answers', current, value)} />}
    {current === 6 && audit.map((item, i) => <div className="audit-row" role="radiogroup" aria-label={item} key={item}>
      <span>{item}</span>{['Yes', 'No'].map(answer => <label key={answer}>
        <input type="radio" name={`audit-${i}`} required checked={review[i] === answer} onChange={() => change('review', i, answer)} />{answer}
      </label>)}
    </div>)}
    {final && <div className="log">
      {[0, 2, 4].map(i => <div className="pair" key={i}>
        <TextField label={`Rejected suggestion ${1 + i / 2}`} value={decisions[i]} onChange={v => change('decisions', i, v)} />
        <TextField label={`Reason ${1 + i / 2}`} value={decisions[i + 1]} onChange={v => change('decisions', i + 1, v)} />
      </div>)}
      {reflection.map((item, i) => <TextField key={item} label={item} value={decisions[i + 6]} onChange={v => change('decisions', i + 6, v)} />)}
      <p>Submission saves your self-assessment in this browser. Download it to share with a reviewer alongside your code and tests.</p>
    </div>}
    {error && <p role="alert">{error}</p>}
    {blocked && <p>Previewing this step. <button className="text" type="button" onClick={() => go(completed)}>Complete Step {completed} first.</button></p>}
    <div className="actions">
      {current > 0 && <button type="button" onClick={() => go(current - 1)}><ArrowLeft />Back</button>}
      <button className="primary" disabled={blocked}>{final ? completed === steps.length ? 'View submission' : 'Submit decision log' : current < completed ? 'Next step' : 'Complete & continue'} <ArrowRight /></button>
    </div>
  </form>
}

function TicketDetails() {
  const blocks = readme.split('## Getting started')[0].split('\n\n').slice(1)
  const format = str => str.split('`').map((part, i) => i % 2 ? <code key={i}>{part}</code> : part)
  return <div className="ticket-body">
    <h3>Order cancellation + status update hardening</h3>
    {blocks.map(block => {
      if (block.startsWith('#')) return <h4 key={block}>{format(block.replace(/^#+ /, ''))}</h4>
      if (block.startsWith('-') || block.startsWith('1.')) return <ul key={block}>{block.split('\n').map(line => <li key={line}>{format(line.replace(/^(-|\d\.) /, ''))}</li>)}</ul>
      return <p key={block}>{block}</p>
    })}
  </div>
}

const titles = { ticket: 'Ticket ORD-142', reset: 'Reset progress', guide: 'Lab guide', complete: 'Lab complete', menu: 'Lab steps' }

function Modal({ name, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} onCancel={close} onClick={e => { if (e.target === ref.current) close() }} aria-labelledby="modal-title">
    <div className={'dialog-body ' + name}>
      <div className="modal-heading"><h2 id="modal-title">{titles[name]}</h2><button className="icon" onClick={close} aria-label="Close"><X /></button></div>
      {children}
    </div>
  </dialog>
}

function Guide() {
  return <>
    <h3>AI-Assisted Spring Boot Interview Lab</h3>
    <p>One ticket, eight steps, about {duration} minutes. Practice deciding which AI suggestions to trust during a coding interview.</p>
    <h4>1. Set up the starter</h4>
    <p>You’ll need Cursor, JDK 17 or 21, and Maven 3.8+. Download and unzip the starter, then open the folder containing <code>pom.xml</code> in Cursor.</p>
    <Starter />
    <h4>2. Confirm the starting point</h4>
    <p>To track your diff, run <code>git init</code>, <code>git add README.md pom.xml src</code>, then <code>git commit -m starter</code> in the unzipped folder.</p>
    <p>Run <code>mvn test</code> in the project folder. Only <code>rollbackOnLogFailure</code> should fail. H2 runs in memory; there’s no database to install.</p>
    <h4>3. Work through the steps</h4>
    <p>Keep this guide beside Cursor. Read the ticket, copy each prompt into the same Cursor chat, and compare the response with the guidance. Note suggestions you reject as you go.</p>
    <h4>4. Submit your work</h4>
    <p>Complete checkpoints in order. Editing a finished step reopens later checkpoints but keeps your drafts. Progress is saved only in this browser.</p>
    <p>Run <code>git add src pom.xml</code> and <code>git diff --cached</code> to review your patch, including new files. Send your patch, test results and downloaded decision log to your reviewer. Passing requires a clean diff, passing tests, and three justified rejections. This guide doesn’t grade your code.</p>
  </>
}

function App() {
  const [lab, setLab] = useState(loadLab)
  const [modal, open] = useState(null)
  const [saved, setSaved] = useState(true)
  const heading = useRef(null)
  const { current, completed, dark } = lab
  const step = steps[current]
  const previous = useRef(current)
  useLayoutEffect(() => {
    if (previous.current !== current) {
      heading.current.focus({ preventScroll: true })
      previous.current = current
    }
  }, [current])
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(lab))
      setSaved(true)
    } catch { setSaved(false) }
  }, [lab])
  function update(patch) {
    setLab(prev => ({ ...prev, ...patch }))
  }
  function go(index) {
    open(null)
    update({ current: index })
    window.scrollTo(0, 0)
  }
  function finish() {
    update({ completed: Math.max(completed, current + 1) })
    if (current + 1 === steps.length) open('complete')
    else go(current + 1)
  }
  const sidebar = <Sidebar lab={lab} go={go} open={open} />
  return <div className={dark ? 'app dark' : 'app'}>
    <Header dark={dark} toggle={() => update({ dark: !dark })} open={open} />
    <div className="layout">
      <aside>{sidebar}</aside>
      <main key={current}>
        <button className="menu-toggle" aria-label="Lab steps" onClick={() => open('menu')}><Menu /> Lab steps <span>{completed} of 8</span><ChevronDown /></button>
        {!saved && <p role="alert">Browser storage unavailable. Keep this tab open to preserve your answers.</p>}
        <div className="meta"><span>Step {current}</span><Clock3 />{step.minutes} min</div>
        <h1 ref={heading} tabIndex="-1">{step.title}</h1>
        <p className="lead">{step.task}</p>
        {current === 0 && <TicketCard open={open} />}
        <Prompt text={step.prompt.replace('[Step 0 acceptance criteria]', () => lab.answers[0] || '[Step 0 acceptance criteria]')} />
        <div className="tips">
          <section className="good"><h2><CircleCheck />What good looks like</h2><p>{step.good}</p></section>
          <section className="trap"><h2><TriangleAlert />Watch out for</h2><p>{step.trap}</p></section>
        </div>
        <Checkpoint lab={lab} update={update} go={go} finish={finish} />
      </main>
    </div>
    {modal && <Modal key={modal} name={modal} close={() => open(null)}>
      {modal === 'menu' && sidebar}
      {modal === 'ticket' && <TicketDetails />}
      {modal === 'guide' && <Guide />}
      {modal === 'reset' && <>
        <p>This will clear all answers, checklist entries, and saved decisions in this browser. This can’t be undone.</p>
        <div className="actions"><button onClick={() => open(null)}>Cancel</button><button className="primary danger" onClick={() => { setLab({ ...newLab(), dark }); go(0) }}>Reset progress</button></div>
      </>}
      {modal === 'complete' && <>
        <ClipboardCheck className="success" />
        <h3>All eight checkpoints are complete.</h3>
        <p>{saved ? 'Your decision log is saved in this browser.' : 'Storage unavailable. Download your log before leaving this page.'} Share the download with your code diff and test results for review. No work has been sent automatically.</p>
        <button className="primary" onClick={() => downloadSubmission(lab)}><Download />Download submission</button>
      </>}
    </Modal>}
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
