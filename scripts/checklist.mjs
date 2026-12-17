import { chromium } from '@playwright/test'
import { audit, cases } from '../src/course.js'

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent(`<!doctype html>
<html lang="en">
<title>ORD-142 • Review checklist</title>
<style>
  body { color: #131c30; font: 15px/1.45 Arial, sans-serif; margin: 0; }
  header { color: #365ce7; text-transform: uppercase; font-weight: bold; letter-spacing: 1px; }
  h1 { letter-spacing: -1px; margin: 24px 0 0; }
  h2 { font-size: 19px; border-bottom: 1px solid #bdc5d0; padding-bottom: 8px; margin: 32px 0 5px; }
  p { color: #445168; margin: 7px 0; }
  section { display: flex; align-items: center; gap: 7px; padding: 13px 0; border-bottom: 1px solid #e1e6ee; }
  span { flex: 1; }
  i { width: 13px; height: 13px; border: 1px solid #68758b; border-radius: 3px; }
  footer { color: #445168; margin-top: 38px; line-height: 1.55; }
</style>
<header>Interview Lab &nbsp; / &nbsp; AI-Assisted Spring Boot</header>
<h1>ORD-142 · Review checklist</h1>
<p>Order cancellation + status update hardening</p>
<h2>01 &nbsp; Test results</h2>
${cases.map(item => `<section><i></i><span>${item}</span></section>`).join('')}
<h2>02 &nbsp; Diff audit</h2>
${audit.map(item => `<section><span>${item}</span><i></i> Yes <i></i> No</section>`).join('')}
<h2>03 &nbsp; Decision log</h2>
<section><i></i> Three rejected suggestions, each with a concrete reason</section>
<section><i></i> One verified output and one misleading answer</section>
<footer>Resolve any failed checks, rerun mvn test, and review the final diff. Submit the decision log with your code changes and test results for review.</footer>
</html>`)
await page.pdf({ path: 'public/review-checklist.pdf', format: 'A4', margin: { top: '15mm', bottom: '12mm', left: '16mm', right: '16mm' } })
await browser.close()
