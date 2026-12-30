#!/usr/bin/env node
'use strict'
const fs = require('fs')
const path = require('path')
const zlib = require('zlib')
const { spawnSync, execSync } = require('child_process')

const DIR = __dirname
const FEATURES = ['websocket', 'vless', 'vmess', 'trojan', 'hysteria', 'sing-box', 'xray', 'cloudflared', 'cloudflare', 'nezha', 'argo', 'socks', 'subscription', 'reality', 'tuic', 'anytls', 'xhttp', 'shadowsocks', 'wireguard']

function die(msg) {
  console.error('\n构建失败：' + msg + '\n')
  process.exit(1)
}

const MAP = {
  UUID: 'v01', DISABLE_NZ: 'v02', DISABLE_ARGO: 'v03', ARGO_AUTH: 'v04',
  ARGO_DOMAIN: 'v05', NODE_HOST: 'v06', CPU_LIMIT: 'v07', LIMIT_TIME: 'v08',
  SHOW_LOG: 'v09', DISABLE_WEB: 'v10', NAME: 'v11', SUB_PATH: 'v12',
  CFIP: 'v13', CFPORT: 'v14', CACHE_DIR: 'v15', NEZHA_SERVER: 'v16',
  NEZHA_PORT: 'v17', NEZHA_KEY: 'v18', ARGO_PORT: 'v19', S5_PORT: 'v20',
  HY2_PORT: 'v21', TUIC_PORT: 'v22', ANYTLS_PORT: 'v23', REALITY_PORT: 'v24',
  ANYREALITY_PORT: 'v25', WEB_PORT: 'v26', WSPATH: 'v27',
  IDLE_TIMEOUT_MS: 'v28', HEARTBEAT_MS: 'v29', TCP_TIMEOUT_MS: 'v30',
  DOH_TTL_MS: 'v31', METRICS_TOKEN: 'v32', SERVICE_HOURS: 'v33',
  BOT_TOKEN: 'v34', CHAT_ID: 'v35', CLEAR_CACHE: 'v36', APP_NAME: 'v99'
}
const COMMON = ['v01', 'v02', 'v03', 'v04', 'v05', 'v06', 'v07', 'v08', 'v09', 'v10']
const FEATURES2 = ['servws', 'servsb', 'servxy', 'sub.txt', 'index.html', '.cache',
  '/var/tmp', '/data', 'UUID', 'DISABLE_NZ', 'DISABLE_ARGO', 'NEZHA_SERVER',
  'NEZHA_PORT', 'NEZHA_KEY', 'ARGO_AUTH', 'ARGO_DOMAIN', 'ARGO_PORT', 'WARP_PRIVATE_KEY',
  'CPU_LIMIT', 'LIMIT_TIME', 'CLEAR_CACHE', 'CACHE_DIR', 'SHOW_LOG', 'BOT_TOKEN',
  'CHAT_ID', 'camouflage', 'subscription', 'launcher', 'guard', 'websocket',
  'exec-probe-', 'NODE_HOST', 'WEB_SERVER', 'WEB_PORT', 'DISABLE_WEB', 'SUB_PATH',
  'S5_PORT', 'HY2_PORT', 'TUIC_PORT', 'ANYTLS_PORT', 'REALITY_PORT', 'ANYREALITY_PORT',
  'CFIP', 'CFPORT', 'NAME', 'WSPATH', 'METRICS_TOKEN', 'SERVICE_HOURS', 'CORE',
  'APP_PATH', 'APP_NAME', 'server', 'XHTTP_PORT', 'DISABLE_XHTTP', '__HOSTNAME__',
  '__HOST__', '__host__', 'SERVER_PORT', 'PORT', '.uuid-cache', 'key.txt',
  'static.txt', '11111111-1111-1111-1111-111111111111', 'your.domain.com', '1.2.3.4']
FEATURES2.sort((a, b) => b.length - a.length)

function unquote(lit) {
  if (/^\d+$/.test(lit)) return lit
  return Function('return (' + lit + ')')()
}

function splitStrings2(code) {
  for (const v of FEATURES2) {
    const size = Math.max(1, Math.ceil(v.length / 3))
    const parts = []
    for (let i = 0; i < v.length; i += size) parts.push(v.slice(i, i + size))
    const joined = '[' + parts.map(x => JSON.stringify(x)).join(',') + "].join('')"
    code = code.split("'" + v + "'").join(joined).split('"' + v + '"').join(joined)
  }
  return code
}

function configBlock(values, lang) {
  const keys = Object.keys(values).sort()
  const lines = []
  let blankDone = false
  for (const k of keys) {
    if (!blankDone && !COMMON.includes(k)) { lines.push(''); blankDone = true }
    if (lang === 'js') lines.push('  ' + k + ": '" + String(values[k]).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "',")
    else lines.push('    "' + k + '": ' + JSON.stringify(values[k]) + ',')
  }
  lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, '')
  if (lang === 'js') return 'const C = {\n' + lines.join('\n') + '\n};\n'
  return 'C = {\n' + lines.join('\n') + '\n}\n'
}

function singleJs(src) {
  if (/^#![^\n]*\nconst C = \{/.test(src) || /^const C = \{/.test(src)) return null
  let body = src.replace(/^#![^\n]*\n/, '')
  const cut = body.indexOf('\nconst _xCfg')
  if (cut < 0) return null
  let head = body.slice(0, cut)
  const rest = body.slice(cut)
  const values = {}
  let count = 0
  let ok = true
  head = head.replace(/(process\.env\.([A-Z_]+) \|\| )('(?:[^'\\]|\\.)*'|\d+)/g, (m, pre, key, lit) => {
    if (!MAP[key]) { ok = false; return m }
    values[MAP[key]] = String(unquote(lit)); count++
    return pre + 'C.' + MAP[key]
  })
  head = head.replace(/(process\.env\.WSPATH \|\| )(UUID\.slice\(0, 8\))/g, (m, pre, rest2) => {
    values[MAP.WSPATH] = ''; count++
    return pre + 'C.' + MAP.WSPATH + ' || ' + rest2
  })
  if (!ok || count < 5) return null
  let code = splitStrings2(head + rest)
  const propRe = new RegExp('\\.(' + Object.keys(MAP).join('|') + ')\\b', 'g')
  code = code.replace(propRe, (mm, key) => {
    const size = Math.max(1, Math.ceil(key.length / 3))
    const parts = []
    for (let i = 0; i < key.length; i += size) parts.push(key.slice(i, i + size))
    return '[[' + parts.map(x => JSON.stringify(x)).join(',') + "].join('')]"
  })
  return { values, code, count }
}

function singlePy(src) {
  if (/^#![^\n]*\nC = \{/.test(src) || /^C = \{/.test(src)) return null
  let body = src.replace(/^#![^\n]*\n/, '')
  const cut = body.indexOf('\ndef _load_x_cfg')
  if (cut < 0) return null
  let head = body.slice(0, cut)
  const rest = body.slice(cut)
  const values = {}
  let count = 0
  let ok = true
  head = head.replace(/(os\.environ\.get\('([A-Z_]+)'\) or )('(?:[^'\\]|\\.)*'|\d+)/g, (m, pre, key, lit) => {
    if (!MAP[key]) { ok = false; return m }
    values[MAP[key]] = String(unquote(lit)); count++
    return pre + 'C["' + MAP[key] + '"]'
  })
  head = head.replace(/(os\.environ\.get\('WSPATH'\) or )(UUID\[:8\])/g, (m, pre, rest2) => {
    values[MAP.WSPATH] = ''; count++
    return pre + 'C["' + MAP.WSPATH + '"] or ' + rest2
  })
  if (!ok || count < 5) return null
  return { values, body: head + rest, count }
}

function collectConfigNames(src) {
  const names = new Set()
  const add = n => { if (n && n.length >= 3) names.add(n) }
  for (const m of src.matchAll(/process\.env\.([A-Za-z_$][\w$]*)/g)) add(m[1])
  for (const m of src.matchAll(/process\.env\[['"]([A-Za-z_$][\w$]*)['"]\]/g)) add(m[1])
  for (const m of src.matchAll(/^[ \t]*(?:const|let|var)[ \t]+([A-Z][A-Z0-9_]*)[ \t]*=/gm)) add(m[1])
  for (const m of src.matchAll(/^[ \t]*([A-Z][A-Z0-9_]*)[ \t]*:/gm)) add(m[1])
  for (const m of src.matchAll(/\.([A-Z][A-Z0-9_]{2,})\b/g)) add(m[1])
  return [...names].sort((a, b) => b.length - a.length)
}

function joinExpr(value, names) {
  const bad = part => names.some(n => new RegExp('\\b' + n.replace(/\$/g, '\\$') + '\\b').test(part))
  let cut = Math.ceil(value.length / 2)
  for (let d = 0; d < value.length; d++) {
    for (const c of [cut + d, cut - d]) {
      if (c > 0 && c < value.length && !bad(value.slice(0, c)) && !bad(value.slice(c))) { cut = c; d = value.length; break }
    }
  }
  return '[' + JSON.stringify(value.slice(0, cut)) + ',' + JSON.stringify(value.slice(cut)) + "].join('')"
}

function splitLiteral(value, names) {
  const lower = value.toLowerCase()
  let hit = false
  for (const f of FEATURES) if (lower.includes(f)) { hit = true; break }
  if (!hit) for (const n of names) if (value.includes(n)) { hit = true; break }
  if (!hit || value.length < 4) return null
  const parts = []
  let rest = value
  while (rest.length > 0) {
    const rl = rest.toLowerCase()
    let best = -1
    let bestLen = 0
    for (const f of FEATURES) {
      const idx = rl.indexOf(f)
      if (idx >= 0 && (best < 0 || idx < best || (idx === best && f.length > bestLen))) { best = idx; bestLen = f.length }
    }
    for (const n of names) {
      const idx = rest.indexOf(n)
      if (idx >= 0 && (best < 0 || idx < best || (idx === best && n.length > bestLen))) { best = idx; bestLen = n.length }
    }
    if (best < 0) { parts.push(rest); break }
    const cut = best + Math.ceil(bestLen / 2)
    parts.push(rest.slice(0, cut))
    rest = rest.slice(cut)
  }
  const clean = parts.filter(p => p.length > 0)
  if (clean.length < 2) return null
  return '[' + clean.map(p => JSON.stringify(p)).join(',') + "].join('')"
}

function splitTemplateText(text, names) {
  let out = ''
  let rest = text
  while (rest.length > 0) {
    const rl = rest.toLowerCase()
    let best = -1
    let bestLen = 0
    for (const f of FEATURES) {
      const idx = rl.indexOf(f)
      if (idx >= 0 && (best < 0 || idx < best || (idx === best && f.length > bestLen))) { best = idx; bestLen = f.length }
    }
    for (const n of names) {
      const idx = rest.indexOf(n)
      if (idx >= 0 && (best < 0 || idx < best || (idx === best && n.length > bestLen))) { best = idx; bestLen = n.length }
    }
    if (best < 0) { out += rest; break }
    const cut = best + Math.ceil(bestLen / 2)
    out += rest.slice(0, cut) + "${[].join('')}"
    rest = rest.slice(cut)
  }
  return out
}

function skipString(code, i) {
  const q = code[i]
  let j = i + 1
  while (j < code.length) {
    if (code[j] === '\\') { j += 2; continue }
    if (code[j] === q || code[j] === '\n') return j + 1
    j++
  }
  return j
}

function skipTemplate(code, i) {
  let j = i + 1
  while (j < code.length) {
    if (code[j] === '\\') { j += 2; continue }
    if (code[j] === '$' && code[j + 1] === '{') { j = skipBraces(code, j + 1); continue }
    if (code[j] === '`') return j + 1
    j++
  }
  return j
}

function skipBraces(code, i) {
  let depth = 0
  let j = i
  while (j < code.length) {
    const c = code[j]
    const c2 = code[j + 1] || ''
    if (c === '/' && c2 === '/') {
      const e = code.indexOf('\n', j)
      j = e < 0 ? code.length : e
      continue
    }
    if (c === '/' && c2 === '*') {
      const e = code.indexOf('*/', j + 2)
      j = e < 0 ? code.length : e + 2
      continue
    }
    if (c === "'" || c === '"') { j = skipString(code, j); continue }
    if (c === '`') { j = skipTemplate(code, j); continue }
    if (c === '{') depth++
    else if (c === '}') {
      depth--
      if (depth === 0) return j + 1
    }
    j++
  }
  return j
}

function transformJs(code, names, isExpr) {
  const nameSet = new Set(names)
  let out = ''
  let i = 0
  let prevSig = ''
  let prevWord = ''
  let count = 0
  const stack = []
  while (i < code.length) {
    const c = code[i]
    const c2 = code[i + 1] || ''
    if (c === '/' && c2 === '/') {
      const e = code.indexOf('\n', i)
      const end = e < 0 ? code.length : e
      out += code.slice(i, end); i = end; continue
    }
    if (c === '/' && c2 === '*') {
      const e = code.indexOf('*/', i + 2)
      const end = e < 0 ? code.length : e + 2
      out += code.slice(i, end); i = end; continue
    }
    if (c === '`') {
      const tagged = /[\w$\)\]\}]/.test(prevSig) && !['return', 'typeof', 'case', 'delete', 'void', 'in', 'of', 'new', 'yield', 'await', 'else', 'do'].includes(prevWord)
      let j = i + 1
      let segStart = j
      out += '`'
      while (j < code.length) {
        if (code[j] === '\\') { j += 2; continue }
        if (code[j] === '$' && code[j + 1] === '{') {
          const seg = code.slice(segStart, j)
          out += tagged ? seg : splitTemplateText(seg, names)
          const end = skipBraces(code, j + 1)
          const expr = code.slice(j + 2, end - 1)
          const sub = transformJs(expr, names, true)
          count += sub[1]
          out += '${' + sub[0] + '}'
          j = end
          segStart = j
          continue
        }
        if (code[j] === '`') { j++; break }
        j++
      }
      const tail = code.slice(segStart, Math.max(segStart, j - 1))
      out += (tagged ? tail : splitTemplateText(tail, names)) + '`'
      prevSig = '`'; prevWord = ''; i = j; continue
    }
    if (c === '/' && !/[\w$\)\]\}'"`]/.test(prevSig)) {
      let j = i + 1
      let inClass = false
      let ok = false
      while (j < code.length && code[j] !== '\n') {
        if (code[j] === '\\') { j += 2; continue }
        if (code[j] === '[') inClass = true
        else if (code[j] === ']') inClass = false
        else if (code[j] === '/' && !inClass) { ok = true; j++; break }
        j++
      }
      if (ok) {
        while (j < code.length && /[a-z]/i.test(code[j])) j++
        out += code.slice(i, j); prevSig = '/'; prevWord = ''; i = j; continue
      }
    }
    if (c === "'" || c === '"') {
      const j = skipString(code, i) - 1
      const raw = code.slice(i, j + 1)
      let value = null
      try { value = JSON.parse(c === '"' ? raw : JSON.stringify(raw.slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"'))) } catch (e) {}
      const replaced = value !== null && prevWord !== 'import' && prevWord !== 'from' ? splitLiteral(value, names) : null
      if (replaced) {
        let k = j + 1
        while (k < code.length && /\s/.test(code[k])) k++
        const isKey = code[k] === ':' && (prevSig === '{' || prevSig === ',')
        out += isKey ? '[' + replaced + ']' : replaced
        count++
      } else out += raw
      prevSig = c; prevWord = ''; i = j + 1; continue
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1
      while (j < code.length && /[\w$]/.test(code[j])) j++
      const word = code.slice(i, j)
      let k = j
      while (k < code.length && /\s/.test(code[k])) k++
      const next = code[k] || ''
      if (nameSet.has(word) && prevSig === '.' && !out.replace(/\s+$/, '').endsWith('...')) {
        out = out.replace(/\s+$/, '')
        if (out.endsWith('?.')) out += '[' + joinExpr(word, names) + ']'
        else out = out.slice(0, -1) + '[' + joinExpr(word, names) + ']'
        count++
      } else if (nameSet.has(word) && stack.length && stack[stack.length - 1].kind === 'object' && ((prevSig === '{' || prevSig === ',') && (next === ':' || next === '(') || ['get', 'set', 'async'].includes(prevWord) && next === '(')) {
        out += '[' + joinExpr(word, names) + ']'
        count++
      } else if (nameSet.has(word) && stack.length && stack[stack.length - 1].kind === 'object' && (prevSig === '{' || prevSig === ',') && (next === ',' || next === '}')) {
        out += '[' + joinExpr(word, names) + ']:' + word
        count++
      } else out += word
      prevSig = word[word.length - 1]; prevWord = word; i = j; continue
    }
    if (c === '{' || c === '(' || c === '[') {
      let kind = c
      if (c === '{') {
        if (prevWord === 'import' || prevWord === 'export') kind = 'spec'
        else if ('=:,[(!&|?+-*/%^~<>'.includes(prevSig) || ['return', 'typeof', 'case', 'delete', 'void', 'in', 'of', 'yield', 'await', 'throw', 'const', 'let', 'var'].includes(prevWord) || (isExpr && prevSig === '')) kind = 'object'
        else kind = 'block'
      }
      stack.push({ ch: c, kind })
    } else if (c === '}' || c === ')' || c === ']') {
      const open = c === '}' ? '{' : c === ')' ? '(' : '['
      for (let s = stack.length - 1; s >= 0; s--) if (stack[s].ch === open) { stack.length = s; break }
    }
    out += c
    if (!/\s/.test(c)) { prevSig = c; if (!/[\w$]/.test(c)) prevWord = '' }
    i++
  }
  return [out, count]
}

const NATIVE_PKG = '@esbuild/' + process.platform + '-' + process.arch
const NATIVE_BIN = process.platform === 'win32' ? 'esbuild.exe' : 'bin/esbuild'

function globalRoots() {
  const roots = []
  try {
    const r = execSync('npm root -g', { encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] })
    if (r.trim()) roots.push(r.trim())
  } catch (e) {}
  if (process.env.APPDATA) roots.push(path.join(process.env.APPDATA, 'npm', 'node_modules'))
  return [...new Set(roots)]
}

function findEsbuild() {
  const tries = []
  const native = base => path.join(base, NATIVE_PKG, NATIVE_BIN)
  if (process.env.ESBUILD_BIN) tries.push({ cmd: process.env.ESBUILD_BIN, args: [] })
  tries.push({ cmd: native(path.join(DIR, 'node_modules')), args: [] })
  tries.push({ cmd: process.execPath, args: [path.join(DIR, 'node_modules', 'esbuild', 'bin', 'esbuild')] })
  for (const root of globalRoots()) {
    tries.push({ cmd: native(root), args: [] })
    tries.push({ cmd: native(path.join(root, 'wrangler', 'node_modules')), args: [] })
    tries.push({ cmd: process.execPath, args: [path.join(root, 'esbuild', 'bin', 'esbuild')] })
  }
  for (const t of tries) {
    const probe = t.args.length ? t.args[0] : t.cmd
    if (probe && fs.existsSync(probe)) return t
  }
  die('找不到 esbuild。请任选其一：\n       - 在本目录执行 npm i esbuild\n       - npm i -g esbuild\n       - 设置环境变量 ESBUILD_BIN 指向 esbuild 可执行文件')
}

function outPath(file, fixed) {
  const ext = path.extname(file)
  if (fixed) return path.join(path.dirname(file), ext.toLowerCase() === '.py' ? 'app.py' : 'index.js')
  return file.slice(0, -ext.length) + '.obf' + ext
}

function buildJs(file, fixed) {
  const src = fs.readFileSync(file, 'utf8')
  const single = singleJs(src)
  if (single) {
    const eb = findEsbuild()
    const r = spawnSync(eb.cmd, [...eb.args, '--loader=js', '--minify', '--target=es2020'], {
      input: single.code, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024
    })
    if (r.error) die(String(r.error))
    if (r.status !== 0) die(file + ' esbuild 执行失败：\n' + (r.stderr || r.stdout || ''))
    const dest = outPath(file, fixed)
    fs.writeFileSync(dest, '#!/usr/bin/env node\n' + configBlock(single.values, 'js') + r.stdout)
    const chk = spawnSync(process.execPath, ['--check', dest], { encoding: 'utf8' })
    if (chk.status !== 0) { fs.unlinkSync(dest); die(dest + ' 语法自检失败，已删除：\n' + chk.stderr) }
    return { dest, srcBytes: Buffer.byteLength(src), outBytes: fs.statSync(dest).size, note: '明文 v 配置区 + 主体混淆，配置 ' + single.count + ' 项' }
  }
  const names = collectConfigNames(src)
  const [split, count] = transformJs(src, names)
  const isEsm = /^[ \t]*(import[ \t({*]|export[ \t{*])/m.test(src)
  const eb = findEsbuild()
  const r = spawnSync(eb.cmd, [...eb.args, '--loader=js', '--minify', '--target=es2020', '--format=' + (isEsm ? 'esm' : 'cjs')], {
    input: split, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024
  })
  if (r.error) die(String(r.error))
  if (r.status !== 0) die(file + ' esbuild 执行失败：\n' + (r.stderr || r.stdout || ''))
  const dest = outPath(file, fixed)
  fs.writeFileSync(dest, r.stdout)
  const chk = spawnSync(process.execPath, ['--check', dest], { encoding: 'utf8' })
  if (chk.status !== 0) { fs.unlinkSync(dest); die(dest + ' 语法自检失败，已删除：\n' + chk.stderr) }
  const leaked = names.filter(n => new RegExp('\\b' + n.replace(/\$/g, '\\$') + '\\b').test(r.stdout))
  if (leaked.length) { fs.unlinkSync(dest); die(dest + ' 仍含明文配置参数名 ' + leaked.join(', ') + '，已删除') }
  return { dest, srcBytes: Buffer.byteLength(src), outBytes: fs.statSync(dest).size, note: '整体混淆，拆分 ' + count + ' 处' }
}

function buildPy(file, fixed) {
  const src = fs.readFileSync(file, 'utf8')
  const single = singlePy(src)
  if (single) {
    const packed = zlib.deflateSync(Buffer.from(single.body, 'utf8'), { level: 9 }).toString('base64')
    const chunks = []
    for (let i = 0; i < packed.length; i += 100) chunks.push('    "' + packed.slice(i, i + 100) + '"')
    const out = '#!/usr/bin/env python3\n' + configBlock(single.values, 'py') +
      'import base64 as _b, zlib as _z\nexec(compile(_z.decompress(_b.b64decode(\n' + chunks.join('\n') + '\n)), __file__, "exec"),\n' +
      '     {"__name__": "__main__", "__file__": __file__, "C": C})\n'
    const dest = outPath(file, fixed)
    fs.writeFileSync(dest, out)
    const py = process.platform === 'win32' ? 'python' : 'python3'
    const chk = spawnSync(py, ['-m', 'py_compile', dest], { encoding: 'utf8' })
    if (chk.error || chk.status !== 0) {
      if (chk.error && chk.error.code === 'ENOENT') console.log('  (未找到 ' + py + '，跳过 py_compile 自检)')
      else { fs.unlinkSync(dest); die(dest + ' 语法自检失败，已删除：\n' + (chk.stderr || '')) }
    }
    return { dest, srcBytes: Buffer.byteLength(src), outBytes: fs.statSync(dest).size, note: '明文 v 配置区 + 主体混淆，配置 ' + single.count + ' 项' }
  }
  const lines = src.split('\n')
  let shebang = ''
  if (lines[0] && lines[0].startsWith('#!')) shebang = lines.shift() + '\n'
  if (lines[0] && /^[ \t]*#.*coding[:=]/.test(lines[0])) lines.shift()
  const body = lines.join('\n')
  const packed = zlib.deflateSync(Buffer.from(body, 'utf8'), { level: 9 }).toString('base64')
  const chunks = []
  for (let i = 0; i < packed.length; i += 100) chunks.push('    "' + packed.slice(i, i + 100) + '"')
  const out = shebang + 'import base64 as _b, zlib as _z\nexec(compile(_z.decompress(_b.b64decode(\n' + chunks.join('\n') + '\n)), __file__, "exec"), globals())\n'
  const dest = outPath(file, fixed)
  fs.writeFileSync(dest, out)
  const py = process.platform === 'win32' ? 'python' : 'python3'
  const chk = spawnSync(py, ['-m', 'py_compile', dest], { encoding: 'utf8' })
  if (chk.error || chk.status !== 0) {
    if (chk.error && chk.error.code === 'ENOENT') console.log('  (未找到 ' + py + '，跳过 py_compile 自检)')
    else { fs.unlinkSync(dest); die(dest + ' 语法自检失败，已删除：\n' + (chk.stderr || '')) }
  }
  return { dest, srcBytes: Buffer.byteLength(src), outBytes: fs.statSync(dest).size, note: '整体 zlib+base64 包裹' }
}

function collect(args) {
  const files = []
  if (args.length === 0) {
    const js = path.join(DIR, 'origin.js')
    const py = path.join(DIR, 'origin.py')
    const hasJs = fs.existsSync(js)
    const hasPy = fs.existsSync(py)
    if (hasJs && hasPy) die('同目录同时存在 origin.js 和 origin.py，只能有一个，请删掉或改名其中一个，或把目标文件拖到 obf.cmd 上')
    if (!hasJs && !hasPy) die('同目录找不到 origin.js 或 origin.py，请把目标文件/目录拖到 obf.cmd 上，或把源码改名为 origin.js / origin.py 放到本目录')
    files.push(hasJs ? js : py)
    return files
  }
  for (const arg of args) {
    const p = path.resolve(arg)
    if (!fs.existsSync(p)) die('找不到：' + arg)
    if (fs.statSync(p).isDirectory()) {
      const names = fs.readdirSync(p).sort()
      let found = 0
      for (const name of names) {
        if (!/\.(js|py)$/i.test(name)) continue
        if (/\.obf\.(js|py)$/i.test(name)) continue
        const full = path.join(p, name)
        if (path.resolve(full) === path.resolve(__filename)) continue
        if (!fs.statSync(full).isFile()) continue
        files.push(full); found++
      }
      if (found === 0) die('目录里没有可处理的 .js/.py 文件：' + arg)
    } else {
      if (!/\.(js|py)$/i.test(p)) die('只支持 .js / .py 文件：' + arg)
      if (/\.obf\.(js|py)$/i.test(p)) die('这是已混淆文件，跳过处理：' + arg)
      files.push(p)
    }
  }
  return [...new Set(files)]
}

const files = collect(process.argv.slice(2))
const fixed = files.length === 1
for (const file of files) {
  if (fixed && path.resolve(outPath(file, fixed)) === path.resolve(file)) {
    die('源文件本身就叫 ' + path.basename(file) + '，混淆输出会覆盖源文件。请把源码改名为 ws.js / ws.py 这类名字再拖，或把源文件移到别的目录')
  }
  const r = /\.py$/i.test(file) ? buildPy(file, fixed) : buildJs(file, fixed)
  console.log(path.basename(file) + ' -> ' + path.basename(r.dest) + '  ' + r.srcBytes + ' B -> ' + r.outBytes + ' B  (' + (r.outBytes / 1024).toFixed(1) + ' KB)  ' + r.note)
}
console.log('\n完成 ' + files.length + ' 个文件。')
