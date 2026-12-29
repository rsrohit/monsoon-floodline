const {chromium, firefox, webkit} = require('playwright')
const {createServer} = require('node:http')
const {readFileSync} = require('node:fs')
const assert = require('node:assert/strict')

async function smoke(engine, url) {
  const browser = await engine.launch(engine === chromium ? {channel:'chrome'} : {})
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}})
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('requestfailed', r => errors.push(r.url()))
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
    page.setDefaultTimeout(15000)
    await page.goto(url)
    assert.equal(await page.evaluate(() => typeof window.inspectFlood), 'undefined')
    if ((await page.innerText('body')).includes('3D graphics unavailable')) throw Error('WebGL unavailable')
    await page.click('#go')
    await page.click('#go')
    await page.waitForFunction(() => document.querySelector('#stats').textContent.includes('1:59'))
    await page.click('#pause')
    await page.getByRole('button',{name:/^resume$/i}).click()
    await page.waitForFunction(() => document.querySelector('#stats').textContent.includes('1:57'))
    assert.deepEqual(errors, [])
    console.log(engine.name(), browser.version(), 'PASS')
  } finally {
    await browser.close()
  }
}

async function run() {
  let url = process.env.GAME_URL
  let server
  if (!url) {
    const html = readFileSync(__dirname + '/../outputs/Floodline.html')
    server = createServer((req,res) => {
      if (req.url === '/') res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
      else res.writeHead(req.url === '/favicon.ico' ? 204 : 404).end()
    })
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
    url = 'http://127.0.0.1:' + server.address().port
  }
  try {
    for (const engine of [chromium,firefox,webkit]) {
      try { await smoke(engine,url) }
      catch (error) {
        console.error(engine.name(),error.message)
        process.exitCode = 1
      }
    }
  } finally { server?.close() }
}
run().catch(error => {console.error(error); process.exitCode = 1})
