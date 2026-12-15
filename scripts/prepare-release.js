// Local staging only. Build from named inputs, never copy the checkout recursively.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, writeFile, rm, rename, readdir, lstat } from 'node:fs/promises'
import { join, dirname, resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { examples, markup } from '../catalog/examples.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
assert.equal(manifest.private, true)
assert.equal(manifest.name, 'uyghur-component-catalog')
assert.equal(manifest.license, 'UNLICENSED')
const src = [
  'index.js', 'index.d.ts', 'globe.js', 'deck.js', 'interactions.js', 'parallax.js', 'styles.css',
  'anar.svg', 'doppa.svg', 'hills.svg', 'mountains.svg', 'nan.svg', 'stars.svg', 'straps.svg', 'valley.svg'
].map(n => 'src/' + n)
const catalog = [
  'app.js','catalog.css','examples.js','expressive.js','featured.js','icons.js','kashgari-map.jpg','mark.svg','tile.svg'
].map(n => 'catalog/' + n)
const scripts = [
  'browser-test.js','chrome.js','feature-test.js','globe-test.js','map-test.js','serve.js',
  'pages-preview.js','prepare-release.js'
].map(n => 'scripts/' + n)
const pages = ['index.html','MAP-SOURCE.md',...catalog,...src.filter(n=>!n.endsWith('.d.ts'))]
const source = [...pages, 'src/index.d.ts', ...scripts, 'package.json', 'README.md', 'PACKAGE-README.md',
  '.gitignore', 'test/package.test.js','test/usage.ts']
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const json = object => Buffer.from(JSON.stringify(object, null, 2) + '\n')
const release = join(root, 'release')
const scratch = join(root, '.checks')
await mkdir(scratch,{recursive:true})
const work = await mkdtemp(join(scratch,'review-'))
const stage = join(work, 'release')
const pkg = join(work,'package')
const tarball = manifest.name + '-' + manifest.version + '.tgz'
const image = 'catalog/kashgari-map.jpg'
const input = new Map()
const findings = []
function scan(name, bytes) {
  if (name === image) {
    assert.equal(sha(bytes),'3704d222adf51b3c5b0bbe8cccba5c232e5ed436726020dd8ce62c87c359214f')
    return
  }
  const text = new TextDecoder('utf8',{fatal:true}).decode(bytes)
  const sensitive = /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:gh[pousr]_|npm_)[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16}|(?:_authToken|_auth|password|secret|api[_-]?key)\s*[:=]\s*["']?[^\s"']{8,}|https?:\/\/[^\s/]+:[^\s/]+@|\/Users\/[a-z0-9_-]+\//i
  if (sensitive.test(text) || text.includes('\0')) findings.push(name)
}
async function put(folder,name,bytes) {
  await mkdir(dirname(join(folder,name)),{recursive:true})
  await writeFile(join(folder,name), bytes, {flag:'wx'})
}
async function inventory(folder) {
  const result = {}
  for (const item of (await readdir(folder,{recursive:true})).sort()) {
    if ((await lstat(join(folder,item))).isFile()) result[item] = sha(await readFile(join(folder,item)))
  }
  return result
}
try {
  for (const name of source) {
    const from = join(root, name)
    assert.ok((await lstat(from)).isFile(), name)
    const body = await readFile(from)
    scan(name, body)
    input.set(name,body)
    await put(join(stage,'source'),name,body)
    if (pages.includes(name)) await put(join(stage,'pages'),name,body)
  }
  await put(join(stage,'pages'),'.nojekyll','')
  const templates = Object.fromEntries(['ug','en'].map(lang => [lang,
    Object.fromEntries(examples(lang).map(item => [item.id,markup(item,lang)]))
  ]))
  const {name, version, description, license, type, exports:paths, sideEffects} = manifest
  const candidate = {
    name, version, description, license, type, sideEffects, types:'./src/index.d.ts',
    exports: {...paths, './examples.json':'./examples.json'},
    publishConfig: {access:'public', registry:'https://registry.npmjs.org/'},
    files: ['src','examples.json','MAP-SOURCE.md']
  }
  const packed = new Map(src.map(n=>[n,input.get(n)]))
  packed.set('examples.json',json(templates))
  packed.set('package.json',json(candidate))
  packed.set('MAP-SOURCE.md',input.get('MAP-SOURCE.md'))
  packed.set('README.md',input.get('PACKAGE-README.md'))
  for (const [file,bytes] of packed) {
    await put(pkg,file,bytes)
    scan('npm/'+file,bytes)
  }
  assert.deepEqual(findings, [], 'Inspect flagged file names: '+findings.join(', '))
  const env = {...process.env, TMPDIR:work, npm_config_cache:join(work,'cache'),
    npm_config_update_notifier:'false', npm_config_offline:'true', npm_config_ignore_scripts:'true'}
  execFileSync('npm',['pack','--offline','--ignore-scripts','--json','--pack-destination',stage], {cwd:pkg,env})
  const archive = join(stage, tarball)
  const files = execFileSync('tar',['-tzf',archive], {encoding:'utf8'}).trim().split('\n')
  assert.deepEqual(files.sort(), [...packed.keys()].map(n=>'package/'+n).sort())
  // Compare the delivered bytes, not just the names in the npm packing log.
  for (const [file,expected] of packed) {
    const actual = execFileSync('tar',['-xOzf',archive,'package/'+file])
    assert.ok(actual.equals(expected),'Archive mismatch: '+file)
  }
  const imported = await import(pathToFileURL(join(pkg,'src/index.js')))
  const bindings = Object.keys(imported).sort()
  assert.deepEqual(bindings, ['bindDemoCode','bindDialog','bindLanyard','bindLetterGlobe','bindParallaxCard','bindTabs','bindToggle','bindUI','bindWordDeck'])
  const report = {
    source:await inventory(join(stage,'source')), pages:await inventory(join(stage,'pages')),
    npm:await inventory(pkg), package: name+'@'+version, license, tarball, bindings,
    sha256:sha(await readFile(archive)), bytes:(await lstat(archive)).size,
    mapInPages:true,mapInNpm:false, credentialPatternFindings:findings
  }
  await put(stage,'review.json',json(report))
  // Replace only an earlier generated review. Never discard an unrelated directory.
  const existing = await readdir(release).catch(e=>{if(e.code==='ENOENT')return null; throw e})
  if (existing) {
    const prior = JSON.parse(await readFile(join(release,'review.json'),'utf8'))
    assert.deepEqual(existing.sort(),['source','pages','review.json',prior.tarball].sort())
    for (const folder of ['source','pages']) assert.deepEqual(await inventory(join(release,folder)),prior[folder])
    assert.equal(sha(await readFile(join(release,prior.tarball))),prior.sha256)
    await rename(release,join(work,'previous'))
  }
  await rename(stage,release)
  console.log('Local review ready:',report.package,Object.keys(report.source).length,'source files,',
    Object.keys(report.pages).length,'Pages files,',files.length,'package files.',report.sha256)
} finally {
  await rm(work,{recursive:true,force:true})
}
