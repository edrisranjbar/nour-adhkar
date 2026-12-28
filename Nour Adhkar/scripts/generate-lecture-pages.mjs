#!/usr/bin/env node
// Generate crawlable Persian pages for every lecture and scholar in the public catalog.
// Audio remains served from the first-party adhkar.ir API origin.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const SNAPSHOT = path.join(ROOT, 'content-snapshot', 'lectures-public.json')
const SITE = 'https://adhkar.ir'
const API = process.env.CONTENT_API_URL || 'https://api.adhkar.ir/api'
const AUDIO_ORIGIN = 'https://api.adhkar.ir'

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]))
const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c')
const routeForScholar = scholar => '/lectures/' + scholar.id
const routeForLecture = (scholar, lecture) => routeForScholar(scholar) + '/' + lecture.id
const photoForScholar = scholar => {
  try {
    const photo = new URL(scholar.photoUrl)
    return photo.origin === 'https://api.adhkar.ir' && photo.pathname.startsWith('/storage/scholars/')
      ? photo.href
      : null
  } catch {
    return null
  }
}

async function loadCatalog() {
  try {
    const response = await fetch(API + '/scholars', {
      signal: AbortSignal.timeout(20000),
      headers: { Accept: 'application/json' }
    })
    if (!response.ok) throw new Error('API returned HTTP ' + response.status)
    const payload = await response.json()
    if (!Array.isArray(payload?.data)) throw new Error('Public API returned an invalid catalog')
    return payload.data
  } catch (error) {
    if (!fs.existsSync(SNAPSHOT)) throw new Error('Unable to load lecture catalog (' + error.message + ') and no snapshot exists')
    console.warn('! Using committed public lecture catalog snapshot (' + error.message + ')')
    const payload = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8').replace(/^\uFEFF/, ''))
    if (!Array.isArray(payload?.data)) throw new Error('Public lecture snapshot is invalid')
    return payload.data
  }
}

function validateCatalog(scholars) {
  const scholarIds = new Set()
  let total = 0
  for (const scholar of scholars) {
    if (!/^[A-Za-z0-9_-]+$/.test(String(scholar.id ?? '')) || scholarIds.has(scholar.id)) {
      throw new Error('Invalid or duplicate scholar id: ' + scholar.id)
    }
    scholarIds.add(scholar.id)
    if (!scholar.name?.trim()) throw new Error('Scholar ' + scholar.id + ' needs a name')
    if (!Array.isArray(scholar.lectures)) throw new Error('Scholar ' + scholar.id + ' has no lecture list')
    const lectureIds = new Set()
    for (const lecture of scholar.lectures) {
      const id = String(lecture.id ?? '')
      if (!/^[A-Za-z0-9_-]+$/.test(id) || lectureIds.has(id)) throw new Error('Invalid or duplicate lecture id for ' + scholar.id + ': ' + id)
      lectureIds.add(id)
      if (!lecture.title?.trim() || !lecture.description?.trim()) throw new Error('Lecture ' + scholar.id + '/' + id + ' needs a title and description')
      let audio
      try { audio = new URL(lecture.audioUrl) } catch { throw new Error('Lecture ' + scholar.id + '/' + id + ' has an invalid audio URL') }
      if (audio.protocol !== 'https:' || audio.origin !== AUDIO_ORIGIN || !audio.pathname.startsWith('/storage/lectures/')) {
        throw new Error('Lecture ' + scholar.id + '/' + id + ' audio must remain on ' + AUDIO_ORIGIN)
      }
      if (!audio.pathname.toLowerCase().endsWith('.mp3')) throw new Error('Lecture ' + scholar.id + '/' + id + ' is not an MP3 file')
      total++
    }
  }
  if (!scholars.length || !total) throw new Error('Public lecture catalog is empty')
  return total
}

const CSS = `
@font-face{font-family:Vazirmatn;src:url(/fonts/vazir/Vazirmatn-FD-Regular.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:Vazirmatn;src:url(/fonts/vazir/Vazirmatn-FD-Bold.woff2) format("woff2");font-weight:700;font-display:swap}
:root{color-scheme:light dark;--bg:#f7f8f3;--fg:#192f27;--mut:#52665e;--pri:#13634d;--card:#fff;--line:#dce4dc;--soft:#e6f2ea}
@media(prefers-color-scheme:dark){:root{--bg:#111a17;--fg:#f4f4eb;--mut:#b2c5bd;--pri:#98e3be;--card:#192621;--line:#34493f;--soft:#253f33}}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--fg);font:1rem/1.95 Vazirmatn,Tahoma,system-ui,sans-serif;overflow-wrap:anywhere}
a{color:var(--pri);text-decoration:none}
a:hover{text-decoration:underline;text-underline-offset:.32em}
:focus-visible{outline:3px solid var(--pri);outline-offset:3px}
.wrap{max-width:68rem;margin:auto;padding-inline:clamp(1rem,4vw,2rem)}
header{border-bottom:1px solid var(--line);background:var(--card)}
header .wrap,nav,.brand,footer .wrap,.actions,.profile,.tools,.scholar-card{display:flex;align-items:center;gap:1rem}
header .wrap,footer .wrap,.actions,.tools,nav{flex-wrap:wrap}
header .wrap{padding-block:.6rem;gap:.25rem}
.brand{font-weight:bold;gap:.6rem;font-size:1.15rem;color:var(--fg)}
.brand img{border-radius:9px}
nav,.meta,footer,.lead,.scholar-info p,.item p{color:var(--mut)}
nav,.meta,footer,.scholar-info p{font-size:.9rem}
nav a,.actions a,footer a{display:inline-flex;align-items:center;min-height:44px}
header nav{margin-inline-start:auto}
header nav a{color:var(--mut)}
nav [aria-current]{color:var(--pri);font-weight:bold;border-bottom:2px solid}
main{padding-block:1rem 3rem}
.crumbs{gap:.55rem;line-height:1.5}
h1,h2,p{margin:0}
h1{font-size:clamp(1.45rem,4vw,2rem);line-height:1.6;margin-block:.6rem}
h2{font-size:1.2rem;line-height:1.65}
.tools{margin-block:1.35rem;gap:.7rem}
input,button{font:inherit;color:inherit;border:1px solid var(--line);background:var(--card);border-radius:14px;padding:.55rem .9rem;min-height:48px}
input{flex:1 1 17rem;min-width:0}
input::placeholder{color:var(--mut)}
button{cursor:pointer;font-size:.92rem}
button[aria-pressed=true]{background:var(--pri);color:var(--card)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,26rem),1fr));gap:1rem}
.item,.profile{border:1px solid var(--line);border-radius:20px;background:var(--card);padding:clamp(1rem,3vw,1.5rem);min-width:0}
.item:hover,.item:focus-within{border-color:var(--pri)}
.scholar-card{position:relative;gap:1rem}
.scholar-card h2 a{color:var(--fg)}
.scholar-card h2 a:after{content:"";position:absolute;inset:0;border-radius:20px}
.scholar-card:after{content:"";width:.52rem;height:.52rem;border-left:2px solid var(--pri);border-bottom:2px solid var(--pri);transform:rotate(45deg);flex:none;margin-inline-start:auto}
.scholar-cover{position:relative;display:grid;place-items:center;flex:none;width:clamp(4rem,18vw,5.75rem);aspect-ratio:1;border-radius:22%;overflow:hidden;background:hsl(var(--hue) 36% 30%);color:white;font-size:2rem;font-weight:bold}
.scholar-cover img{position:absolute;width:100%;height:100%;object-fit:cover}
.scholar-info{min-width:0}
.scholar-card[data-count="0"] .meta{background:var(--bg);color:var(--mut)}
.scholar-info .meta{display:inline-block;margin-top:.4rem;padding:.1rem .65rem;background:var(--soft);color:var(--pri);border-radius:2rem;font-size:.82rem}
.profile{margin-top:.6rem;background:var(--soft)}
summary{cursor:pointer;color:var(--pri);font-weight:700;line-height:2.75rem}
.profile h1{margin-top:0;font-size:1.45rem}
.profile .scholar-cover{width:7.5rem}
.talk{margin-block:1rem;content-visibility:auto;contain-intrinsic-size:auto 260px}
.talk h2{display:flex;align-items:center;gap:.75rem}
.talk h2 a{color:var(--fg)}
.play{display:grid;place-items:center;flex:none;background:var(--pri);color:var(--card);border-radius:50%;width:46px;height:46px;min-height:0;padding:0}
.play:before{content:"";border:7px solid transparent;border-left:11px solid currentColor;border-right:0;transform:translateX(1px)}
.play[aria-pressed=true]:before{width:5px;height:14px;border:solid currentColor;border-width:0 4px;transform:none}
.talk p,article>p{margin-block:.65rem;white-space:pre-line}
audio{display:block;width:100%;height:44px;margin-block:.85rem}
.actions{justify-content:space-between;font-size:.9rem;border-top:1px solid var(--line);margin-top:1rem;padding-top:.45rem}
article:not(.item){max-width:48rem;margin:auto}
article:not(.item) h2{margin-top:1.5rem}
footer{border-top:1px solid var(--line);padding-block:1rem}
@media(max-width:38rem){
header nav{width:100%;justify-content:space-between;gap:.25rem;font-size:.82rem}
.profile{align-items:flex-start;display:block}
.profile .scholar-cover{float:right;width:4rem;margin:0 0 .5rem .85rem}
.profile details{clear:both}
.profile h1{font-size:1.15rem;min-height:4rem;display:flex;align-items:center}
h2{font-size:1.05rem}
.scholar-card{gap:.7rem;padding:.85rem}
.tools{margin-block:1rem}
.tools input{flex-basis:100%}
.actions{gap:.35rem}
}
`

function tools(label, archive = false) {
  return '<div class="tools" hidden><input type="search" aria-label="' + label + '" placeholder="' + label + '">' +
    (archive ? '<button type="button" aria-pressed="false">فقط استادان دارای سخنرانی</button>' : '') +
    '<span class="meta" role="status"></span></div>'
}

function enhance() {
  const toolbar = document.querySelector('.tools')
  if (!toolbar) return
  const input = toolbar.querySelector('input')
  const filter = toolbar.querySelector('button')
  const status = toolbar.querySelector('[role=status]')
  const normalize = s => s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[ً-ْ\s‌]/g,'').toLowerCase()
  const items = Array.from(document.querySelectorAll('.item'), el => ({
    el, text: normalize(el.querySelector('h2 a').textContent + ' ' + (el.querySelector('.tagline')?.textContent || ''))
  }))
  function update() {
    const term = normalize(input.value)
    const active = filter?.getAttribute('aria-pressed') === 'true'
    let count = 0
    for (const {el, text} of items) {
      el.hidden = !text.includes(term) || (active && el.dataset.count === '0')
      if (el.hidden && el.querySelector("audio")?.paused === false) el.querySelector("audio").pause()
      if (!el.hidden) count++
    }
    status.textContent = count ? count.toLocaleString('fa-IR') + (filter ? ' استاد' : ' سخنرانی') : 'نتیجه‌ای پیدا نشد'
  }
  input.addEventListener('input', update)
  filter?.addEventListener('click', () => {
    filter.setAttribute('aria-pressed', String(filter.getAttribute('aria-pressed') !== 'true'))
    update()
  })
  toolbar.hidden = false
  update()
  let current
  for (const {el} of items) {
    const audio = el.querySelector('audio')
    if (!audio) continue
    const button = el.querySelector('.play')
    const title = el.querySelector('h2 a').textContent
    const sync = () => {
      button.setAttribute('aria-pressed', String(!audio.paused))
      button.setAttribute('aria-label', (audio.paused ? 'پخش ' : 'توقف ') + title)
    }
    audio.addEventListener('play', () => {
      if (current && current !== audio) current.pause()
      current = audio
      sync()
    })
    audio.addEventListener('pause', sync)
    audio.hidden = true
    button.onclick = () => {
      audio.hidden = false
      if (!audio.paused) return audio.pause()
      audio.play().catch(error => {
        if (error.name !== 'AbortError') status.textContent = 'پخش ممکن نشد. اتصال اینترنت را بررسی کنید.'
        sync()
      })
    }
    sync()
    button.hidden = false
  }
}

function portrait(scholar) {
  const initial = esc(scholar.name.replace(/^شیخ\s+/, '').trim().slice(0, 1) || scholar.name.slice(0, 1))
  const photo = photoForScholar(scholar)
  return '<div class="scholar-cover" aria-hidden="true" style="--hue:' + Number(scholar.hue) + '"><span>' + initial + '</span>' +
    (photo ? '<img src="' + esc(photo) + '" alt="' + esc(scholar.name) + '" width="112" height="112" loading="lazy" decoding="async" onerror="this.remove()">' : '') + '</div>'
}

function breadcrumb(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((pair, index) => ({ '@type': 'ListItem', position: index + 1, name: pair[0], item: pair[1] })) }
}

function documentPage(data) {
  const schema = data.schema.map(item => '<script type="application/ld+json">' + safeJson(item) + '</script>').join('\n')
  return '<!doctype html>\n<html lang="fa" dir="rtl">\n<head>\n' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + esc(data.title) + '</title><meta name="description" content="' + esc(data.description) + '">\n' +
    '<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="' + esc(data.url) + '">\n' +
    '<link rel="icon" href="/icons/favicon-32x32.png"><meta name="theme-color" content="#2f6b3a">\n' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="اذکار نور"><meta property="og:locale" content="fa_IR">\n' +
    '<meta property="og:title" content="' + esc(data.title) + '"><meta property="og:description" content="' + esc(data.description) + '">' +
    '<meta property="og:url" content="' + esc(data.url) + '"><meta property="og:image" content="' + SITE + '/images/og-cover.jpg">\n' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(data.title) + '">' +
    '<meta name="twitter:description" content="' + esc(data.description) + '"><meta name="twitter:image" content="' + SITE + '/images/og-cover.jpg">\n' +
    '<style>' + CSS + '</style>\n' + schema + '\n</head>\n<body>' +
    '<header><div class="wrap"><a class="brand" href="/"><img src="/icons/logo.png" alt="" width="32" height="32"><span>اذکار نور</span></a>' +
    '<nav aria-label="منوی اصلی"><a href="/adhkar">اذکار و ادعیه</a><a href="/blog">مقالات</a><a href="/lectures" aria-current="page">سخنرانی‌ها</a><a href="/app">اپلیکیشن</a></nav></div></header>' +
    '<main><div class="wrap">' + data.body + '</div></main><footer><div class="wrap"><span>© اذکار نور</span>' +
    '<a href="/about">درباره ما</a><a href="/privacy">حریم خصوصی</a></div></footer>' + (data.body.includes('class="tools"') ? '<script>(' + enhance.toString() + ')()</script>' : '') + '</body></html>'
}

function writePage(route, html) {
  const folder = path.join(DIST, route.replace(/^\/+/, ''))
  fs.mkdirSync(folder, { recursive: true })
  fs.writeFileSync(path.join(folder, 'index.html'), html, 'utf8')
}

function mergeSitemap(routes) {
  const file = path.join(DIST, 'sitemap.xml')
  let xml = fs.readFileSync(file, 'utf8')
  xml = xml.replace(/\s*<url>\s*<loc>https:\/\/adhkar\.ir\/lectures(?:\/[^<]*)?<\/loc>[\s\S]*?<\/url>/g, '')
  const entries = routes.map(item => '  <url>\n    <loc>' + SITE + item.route + '</loc>\n    <changefreq>monthly</changefreq>\n    <priority>' + item.priority + '</priority>\n  </url>').join('\n')
  if (!xml.includes('</urlset>')) throw new Error('Generated sitemap is invalid')
  fs.writeFileSync(file, xml.replace('</urlset>', entries + '\n</urlset>'), 'utf8')
}

async function main() {
  if (!fs.existsSync(DIST)) throw new Error('dist directory not found: ' + DIST)
  const scholars = await loadCatalog()
  const lectureCount = validateCatalog(scholars)
  const routes = [{ route: '/lectures', priority: '0.8' }]
  const archiveUrl = SITE + '/lectures'
  const scholarCards = scholars.map(scholar => {
    const lectures = scholar.lectures
    const route = routeForScholar(scholar)
    routes.push({ route, priority: '0.7' })
    const countLabel = lectures.length ? lectures.length.toLocaleString('fa-IR') + ' سخنرانی' : 'بدون سخنرانی'
    return '<article class="item scholar-card" data-count="' + lectures.length + '">' + portrait(scholar) + '<div class="scholar-info"><h2><a href="' + route + '">' + esc(scholar.name) + '</a></h2>' +
      (scholar.tagline ? '<p class="tagline">' + esc(scholar.tagline) + '</p>' : '') +
      '<p class="meta">' + countLabel + '</p></div></article>'
  }).join('\n')
  const archiveSchema = [breadcrumb([['خانه', SITE + '/'], ['سخنرانی‌ها', archiveUrl]]),
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'آرشیو سخنرانی‌های استادان', url: archiveUrl,
      inLanguage: 'fa', numberOfItems: scholars.length,
      mainEntity: { '@type': 'ItemList', numberOfItems: scholars.length,
        itemListElement: scholars.map((scholar, index) => ({ '@type': 'ListItem', position: index + 1,
          name: scholar.name, url: SITE + routeForScholar(scholar) })) } }]
  writePage('lectures', documentPage({
    title: 'آرشیو سخنرانی‌های استادان؛ فهرست و پخش صوتی | اذکار نور',
    description: 'فهرست سخنرانی‌های صوتی استادان در اذکار نور؛ ' + scholars.length + ' استاد و ' + lectureCount + ' فایل صوتی منتشرشده با توضیحات فارسی و پخش مستقیم.',
    url: archiveUrl, schema: archiveSchema,
    body: '<nav class="crumbs" aria-label="مسیر صفحه"><a href="/">خانه</a> › سخنرانی‌ها</nav>' +
      '<h1>آرشیو سخنرانی‌های استادان</h1>' + tools('جست‌وجوی نام یا موضوع استاد', true) + '<section class="grid" aria-label="استادان">' + scholarCards + '</section>'
  }))

  for (const scholar of scholars) {
    const scholarRoute = routeForScholar(scholar)
    const scholarUrl = SITE + scholarRoute
    const lectures = scholar.lectures
    const cards = lectures.map(lecture => {
      const route = routeForLecture(scholar, lecture)
      routes.push({ route, priority: '0.6' })
      return '<article class="item talk"><h2><button class="play" type="button" hidden></button><a href="' + route + '">' + esc(lecture.title) + '</a></h2><p>' +
        esc(lecture.description) + '</p><audio controls preload="none" aria-label="پخش صوتی: ' + esc(lecture.title) + '">' +
        '<source src="' + esc(lecture.audioUrl) + '" type="audio/mpeg">مرورگر شما از پخش صوتی پشتیبانی نمی‌کند.</audio>' +
        '<div class="actions"><a href="' + route + '">صفحه سخنرانی</a><a href="' + esc(lecture.audioUrl) + '">دریافت فایل صوتی</a></div></article>'
    }).join('\n')
    const profile = scholar.bio ? '<details><summary>درباره استاد</summary><p class="lead">' + esc(scholar.bio) + '</p></details>' : ''
    const empty = '<p class="lead">در کاتالوگ عمومی فعلی، سخنرانی منتشرشده‌ای برای این استاد ثبت نشده است.</p>'
    writePage(scholarRoute.slice(1), documentPage({
      title: scholar.name + '؛ سخنرانی‌های صوتی و درس‌ها | اذکار نور',
      description: 'سخنرانی‌های صوتی ' + scholar.name + ' در اذکار نور؛ ' + lectures.length + ' فایل منتشرشده با توضیحات فارسی و پخش مستقیم.',
      url: scholarUrl,
      schema: [breadcrumb([['خانه', SITE + '/'], ['سخنرانی‌ها', archiveUrl], [scholar.name, scholarUrl]]),
        { '@context': 'https://schema.org', '@type': 'ProfilePage', name: scholar.name, url: scholarUrl,
          inLanguage: 'fa', mainEntity: { '@type': 'Person', name: scholar.name, ...(scholar.bio ? { description: scholar.bio } : {}) } }],
      body: '<nav class="crumbs" aria-label="مسیر صفحه"><a href="/">خانه</a> › <a href="/lectures">سخنرانی‌ها</a> › ' + esc(scholar.name) + '</nav>' +
        '<div class="profile">' + portrait(scholar) + '<div><h1>سخنرانی‌های ' + esc(scholar.name) + '</h1>' + profile + '</div></div>' +
        (lectures.length ? tools('جست‌وجو در عنوان سخنرانی‌ها') + '<section aria-label="سخنرانی‌ها">' + cards + '</section>' : empty)
    }))

    for (const lecture of lectures) {
      const route = routeForLecture(scholar, lecture)
      const url = SITE + route
      const description = lecture.description.trim()
      const audioSchema = { '@context': 'https://schema.org', '@type': 'AudioObject', '@id': url + '#audio',
        name: lecture.title, description, contentUrl: lecture.audioUrl, encodingFormat: 'audio/mpeg', inLanguage: 'fa',
        creator: { '@type': 'Person', name: scholar.name } }
      const schema = [breadcrumb([['خانه', SITE + '/'], ['سخنرانی‌ها', archiveUrl], [scholar.name, scholarUrl], [lecture.title, url]]),
        { '@context': 'https://schema.org', '@type': 'WebPage', name: lecture.title, description, url, inLanguage: 'fa',
          mainEntity: { '@id': url + '#audio' } }, audioSchema]
      const body = '<nav class="crumbs" aria-label="مسیر صفحه"><a href="/">خانه</a> › <a href="/lectures">سخنرانی‌ها</a> › ' +
        '<a href="' + scholarRoute + '">' + esc(scholar.name) + '</a> › ' + esc(lecture.title) + '</nav><article><h1>' +
        esc(lecture.title) + '</h1><p class="meta">سخنران: <a href="' + scholarRoute + '">' + esc(scholar.name) +
        '</a></p><h2>درباره این سخنرانی</h2><p>' + esc(description) + '</p><h2>پخش فایل صوتی</h2>' +
        '<audio controls preload="none" aria-label="پخش صوتی: ' + esc(lecture.title) + '"><source src="' +
        esc(lecture.audioUrl) + '" type="audio/mpeg">مرورگر شما از پخش صوتی پشتیبانی نمی‌کند.</audio>' +
        '<p class="meta"><a href="' + esc(lecture.audioUrl) + '">دریافت فایل صوتی از سرور اذکار نور</a></p>' +
        '<p><a href="' + scholarRoute + '">بازگشت به سخنرانی‌های ' + esc(scholar.name) + '</a></p></article>'
      writePage(route.slice(1), documentPage({ title: lecture.title + '؛ سخنرانی ' + scholar.name + ' | اذکار نور',
        description, url, schema, body }))
    }
  }

  mergeSitemap(routes)
  console.log('Lecture pages generated: ' + routes.length + ' crawlable Persian pages for ' + lectureCount +
    ' public lectures by ' + scholars.filter(item => item.lectures.length).length + ' scholars (' + scholars.length +
    ' scholar profiles total); media remains on ' + AUDIO_ORIGIN + '.')
}

await main()
