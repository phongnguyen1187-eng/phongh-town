// node tools/kiem-tra-3d.cjs (Chrome + Playwright)
  const assert = require('node:assert/strict')
  const {existsSync} = require('node:fs')
  const runtime = process.env.USERPROFILE + '/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
  const {chromium} = require(existsSync(runtime) ? runtime : 'playwright')
  ;(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto('http://localhost:3421/phongh-office/')
  await p.waitForFunction(()=>window.__phongh!=null,null,{timeout:20000})
  await p.waitForTimeout(800)
  const stats=await p.evaluate(()=>{const {renderer,scene}=window.__phongh.C;let count=0;scene.traverse(o=>{if(o.isInstancedMesh)count+=o.count});return {...renderer.info.render,count}})
  console.log(stats)
  assert(stats.count > 0 && stats.calls < 1616)
  for(const width of [1366,390]){
  await p.setViewportSize({width,height:800})
  console.log(width,await p.evaluate(()=>['gv-wrap','gv-noi-dung','bang-phong-ban','nut-phong'].map(id=>{const e=document.getElementById(id);return [id,e.offsetWidth,e.scrollWidth,e.getBoundingClientRect().x]})))
}
  await p.click('#nut-phong',{timeout:5000})
  assert.equal(await p.locator('.the-pb').count(),18)
  await p.locator('.the-pb').first().click({timeout:5000})
  assert(await p.isVisible('#ho-so'))
  await p.evaluate(()=>window.__phongh.datCheDo('bang'))
  const frame=()=>p.evaluate(()=>window.__phongh.C.renderer.info.render.frame)
  const a=await frame()
  await p.waitForTimeout(500)
  assert.equal(await frame(),a)
  await p.evaluate(()=>window.__phongh.datCheDo('3d'))
  await p.waitForTimeout(700)
  assert(await frame()>a)
  assert.deepEqual(errors,[])
  console.log('OK')
}finally{await b.close()}
})()
