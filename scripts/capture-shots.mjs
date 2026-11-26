#!/usr/bin/env node
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'docs', 'screenshots')
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' }
const server = createServer(async (req, rsp) => {
  const path = decodeURIComponent((req.url || '/').split('?')[0])
  if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
  const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
  try { const b = await readFile(file); rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(b) } catch { rsp.writeHead(404).end() }
})
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'].filter(Boolean).find(existsSync)
const puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 })
const base = `http://127.0.0.1:${server.address().port}/prototypes/v0.1/index.html`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT_DIR, { recursive: true })
const shot = async (n) => { await page.screenshot({ path: join(OUT_DIR, n) }); console.log('saved ' + n) }
try {
  await page.goto(base, { waitUntil: 'networkidle0' }); await page.waitForSelector('.brand-name'); await sleep(300)
  await shot('01-dashboard-overview.png')
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'metrics'; window.GANGLIO_APP.state.sub.metrics = 'cards'; window.GANGLIO_APP.render(); document.querySelector('.flip-card')?.click() }); await sleep(350); await shot('02-metrics-cards-flip.png')
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'timeline'; window.GANGLIO_APP.state.sub.timeline = 'chart'; window.GANGLIO_APP.render() }); await sleep(300); await shot('03-timeline-chart.png')
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'treatment'; window.GANGLIO_APP.state.sub.treatment = 'regimen_plan'; window.GANGLIO_APP.render(); document.querySelector('[data-action="add-treatment"]')?.click() }); await sleep(250); await shot('04-treatment-dialog.png')
  await page.evaluate(() => document.getElementById('dialog-cancel')?.click())
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'care'; window.GANGLIO_APP.render() }); await sleep(250); await shot('05-care.png')
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'trials'; window.GANGLIO_APP.render() }); await sleep(250); await shot('06-trials-match.png')
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'dashboard'; window.GANGLIO_APP.render(); document.getElementById('btn-primer')?.click() }); await sleep(300); await shot('07-disease-primer.png')
  await page.keyboard.press('Escape'); await sleep(200)
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'settings'; window.GANGLIO_APP.render() }); await sleep(250); await shot('08-settings.png')
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'visits'; window.GANGLIO_APP.render() }); await sleep(250); await shot('09-visits.png')
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
  await page.evaluate(() => { window.GANGLIO_APP.state.page = 'dashboard'; window.GANGLIO_APP.render() }); await sleep(300); await shot('10-mobile-390px.png')
} finally { await browser.close(); server.close() }
