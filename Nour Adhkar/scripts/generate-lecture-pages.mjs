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

const CSS = fs.readFileSync(new URL('./lectures.css', import.meta.url), 'utf8')
const fa = n => n.toLocaleString('fa-IR')
const icon = name => fs.readFileSync(new URL('./lecture-icons/'+name+'.svg', import.meta.url), 'utf8')
  .replace('<svg', '<svg aria-hidden="true"')
const arrow = icon('chevron-left')
const wave = '<svg class="wave" aria-hidden="true" viewBox="0 0 320 110">' +
  Array.from({length:64}, (_,i)=>{
    const h = 2 + Math.sin(i*Math.PI/64)**2 * (12+36*Math.cos(i*.19)**2) * (.65+.35*Math.sin(i*1.7))
    return '<path d="M'+(i*5+2)+' '+(55-h).toFixed(1)+'v'+(2*h).toFixed(1)+'"/>'
  }).join('') + '</svg>'

function portrait(scholar) {
  const photo = photoForScholar(scholar)
  return '<span class="portrait" aria-hidden="true">'+esc(scholar.name.replace(/^شیخ\s+/, '').slice(0,1))+
    (photo ? '<img loading="lazy" src="'+esc(photo)+'" alt="" onerror="this.remove()">' : '')+'</span>'
}

function search(label) {
  return '<label class="search" hidden>'+icon('search')+
    '<input type="search" aria-label="'+label+'" placeholder="'+label+'"></label><p role="status" hidden>نتیجه‌ای پیدا نشد. عبارت دیگری را جست‌وجو کنید.</p>'
}

function player(lecture) {
  const url = esc(lecture.audioUrl)
  return '<audio controls preload="none" aria-label="پخش صوتی: '+esc(lecture.title)+'" src="'+url+'"></audio>'
}
function fileLink(lecture) {
  return '<a class="action" href="'+esc(lecture.audioUrl)+'">'+icon('audio-lines')+'فایل صوتی</a>'
}

const controls = `<template id="controls">
<div class="player" dir="ltr" role="group">
  <input type="range" min="0" max="0" step="1" value="0" disabled aria-label="موقعیت پخش">
  <div class="times"><span>۰۰:۰۰</span><span>–:–</span></div>
  <div class="buttons">
    <select aria-label="سرعت پخش">${[0.5,0.75,1,1.25,1.5,1.75,2].map(n=>`<option value="${n}" ${n===1?'selected':''}>${fa(n)}×</option>`).join('')}</select>
    <button disabled data-skip="-10" aria-label="۱۰ ثانیه عقب">${icon('rotate-ccw')}<span>۱۰</span></button>
    <button class="play" aria-label="پخش">${icon('play')}${icon('pause')}${icon('loader-circle')}</button>
    <button disabled data-skip="10" aria-label="۱۰ ثانیه جلو">${icon('rotate-cw')}<span>۱۰</span></button>
  </div>
  <p role="alert" dir="rtl" hidden>پخش صوت ممکن نشد. دوباره تلاش کنید.</p>
</div></template>`
const behavior = `<script>
${fs.readFileSync(new URL('./lecture-controls.js', import.meta.url), 'utf8')}

const input = document.querySelector('.search input')
if (input) {
  const normalize = s => s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\\s\\u200c\\u064b-\\u065f]/g,'')
  const rows = [...document.querySelectorAll('.item')]
  input.parentElement.hidden = false
  function filter() {
    const term = normalize(input.value)
    for (const row of rows) {
      row.hidden = !normalize(row.querySelector('h2').textContent).includes(term)
      if (row.hidden) row.querySelector('audio')?.pause()
    }
    document.querySelector('[role=status]').hidden = rows.some(row=>!row.hidden)
  }
  input.addEventListener('input', filter)
  window.addEventListener('pageshow', filter)
}
document.addEventListener('play', event => {
  for (const audio of document.querySelectorAll('audio')) if(audio !== event.target) audio.pause()
}, true)
</script>`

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
    '<style>' + CSS + '</style>\n' + schema + '\n<script defer src="/worker-update.js?v=1"></script></head>\n<body>' +
    '<header><div class="wrap"><a class="brand" href="/"><img src="/icons/logo.png" alt="" width="32" height="32"><span>اذکار نور</span></a>' +
    '<button class="menu" hidden aria-controls="navigation" aria-expanded="false" aria-label="منوی اصلی">'+icon('menu')+icon('x')+'</button>'+
    '<nav id="navigation" aria-label="منوی اصلی"><a href="/adhkar">اذکار و ادعیه</a><a href="/blog">مقالات</a><a href="/lectures" aria-current="page">سخنرانی‌ها</a><a href="/app">اپلیکیشن</a></nav></div></header>' +
    '<main><div class="wrap">' + data.body + '</div></main><footer><div class="wrap"><span>© اذکار نور</span>' +
    '<a href="/about">درباره ما</a><a href="/privacy">حریم خصوصی</a></div></footer>' + (data.body.includes('<audio') ? controls : '') + behavior + '</body></html>'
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
    return '<article class="item scholar">'+portrait(scholar)+'<div><h2><a href="'+route+'">'+esc(scholar.name)+'</a></h2>'+
      '<p>'+esc(scholar.tagline)+'</p><span class="count">'+icon('headphones')+''+fa(lectures.length)+' سخنرانی</span></div>'+arrow+'</article>'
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
      '<div class="hero"><div><h1>آرشیو سخنرانی‌ها</h1><p>'+fa(scholars.length)+' استاد، '+fa(lectureCount)+' سخنرانی صوتی</p></div>'+wave+'</div>'+
      search('جست‌وجوی نام استاد')+'<section class="grid" aria-label="استادان">' + scholarCards + '</section>'
  }))

  for (const scholar of scholars) {
    const scholarRoute = routeForScholar(scholar)
    const scholarUrl = SITE + scholarRoute
    const lectures = scholar.lectures
    const cards = lectures.map(lecture => {
      const route = routeForLecture(scholar, lecture)
      routes.push({ route, priority: '0.6' })
      return '<article class="item track"><h2><a href="'+route+'">'+esc(lecture.title)+arrow+'</a></h2>'+
        player(lecture)+'<div class="actions"><a class="action" href="'+route+'">مشاهدهٔ سخنرانی</a>'+fileLink(lecture)+'</div>'+
        '<details><summary>'+icon('chevron-down')+'دربارهٔ سخنرانی</summary><p>'+esc(lecture.description)+'</p></details></article>'
    }).join('\n')
    const profile = scholar.bio ? '<p class="lead">' + esc(scholar.bio) + '</p>' : ''
    const empty = '<p class="lead">در کاتالوگ عمومی فعلی، سخنرانی منتشرشده‌ای برای این استاد ثبت نشده است.</p>'
    writePage(scholarRoute.slice(1), documentPage({
      title: scholar.name + '؛ سخنرانی‌های صوتی و درس‌ها | اذکار نور',
      description: 'سخنرانی‌های صوتی ' + scholar.name + ' در اذکار نور؛ ' + lectures.length + ' فایل منتشرشده با توضیحات فارسی و پخش مستقیم.',
      url: scholarUrl,
      schema: [breadcrumb([['خانه', SITE + '/'], ['سخنرانی‌ها', archiveUrl], [scholar.name, scholarUrl]]),
        { '@context': 'https://schema.org', '@type': 'ProfilePage', name: scholar.name, url: scholarUrl,
          inLanguage: 'fa', mainEntity: { '@type': 'Person', name: scholar.name, ...(scholar.bio ? { description: scholar.bio } : {}) } }],
      body: '<nav class="crumbs" aria-label="مسیر صفحه"><a href="/">خانه</a> › <a href="/lectures">سخنرانی‌ها</a> › ' + esc(scholar.name) + '</nav>' +
        '<div class="hero">'+portrait(scholar)+'<div><h1>'+esc(scholar.name)+'</h1><p>'+fa(lectures.length)+' سخنرانی صوتی</p></div>'+wave+'</div>'+profile+
        (lectures.length ? search('جست‌وجو در عنوان سخنرانی‌ها')+'<section class="tracks" aria-label="سخنرانی‌ها">' + cards + '</section>' : empty)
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
        '<a href="' + scholarRoute + '">' + esc(scholar.name) + '</a></nav><article class="detail">'+
        '<div class="hero"><div><h1>'+esc(lecture.title)+'</h1><a class="speaker" href="'+scholarRoute+'">'+portrait(scholar)+esc(scholar.name)+arrow+'</a></div>'+wave+'</div>'+
        '<div class="panel">'+player(lecture)+'<div class="actions">'+fileLink(lecture)+'<a class="action" href="'+scholarRoute+'">همهٔ سخنرانی‌های استاد'+arrow+'</a></div></div>'+
        '<h2>دربارهٔ سخنرانی</h2><p>'+esc(description)+'</p></article>'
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
