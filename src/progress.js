import { audit, cases, reflection, steps } from './course'

export const storageKey = 'ord-142:v1'

export function newLab() {
  return {
    dark: false,
    current: 0,
    completed: 0,
    answers: Array(6).fill(''),
    tests: cases.map(() => false),
    review: audit.map(() => ''),
    decisions: Array(8).fill('')
  }
}

export function loadLab() {
  try {
    const lab = JSON.parse(localStorage.getItem(storageKey))
    if (steps[lab?.current] && Number.isInteger(lab.completed) && lab.completed >= 0 && lab.completed <= steps.length &&
      ['answers', 'tests', 'review', 'decisions'].every(key => Array.isArray(lab[key]) && lab[key].length === newLab()[key].length)) return lab
  } catch {}
  return newLab()
}

export function submission(lab) {
  const lines = ['# ORD-142 · AI-Assisted Spring Boot Interview Lab', '', 'Self-assessment for review. Attach the code diff and tests separately.']
  steps.forEach(({ title, question }, index) => {
    lines.push('', `## Step ${index} — ${title}`, '', question, '')
    if (index < lab.answers.length) lines.push(lab.answers[index])
    if (index === 5) cases.forEach((item, i) => lines.push(`- [${lab.tests[i] ? 'x' : ' '}] ${item}`))
    if (index === 6) audit.forEach((item, i) => lines.push(`- ${item} ${lab.review[i]}`))
    if (index === 7) {
      for (const i of [0, 2, 4]) lines.push(`- Rejected: ${lab.decisions[i]}`, `  Reason: ${lab.decisions[i + 1]}`)
      reflection.forEach((question, i) => lines.push('', question, '', lab.decisions[i + 6]))
    }
  })
  return lines.join('\n')
}

export function downloadSubmission(lab) {
  const url = URL.createObjectURL(new Blob([submission(lab)], { type: 'text/markdown;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'ORD-142-decision-log.md'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
