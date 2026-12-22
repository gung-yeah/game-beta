/* global self, caches, fetch, Request, URL, __GL_VERSION__, __GL_CORE__ */
// (12-08 K-267 · K-260 제안 1) 베타 서비스 워커 — 휴대폰이 게임 파일을 저장해 두고 다음에 바로 연다 · 인터넷이 끊겨도 열림.
// vite.beta.config.ts가 이 파일의 __GL_VERSION__ · __GL_CORE__를 채워 dist-beta/sw.js로 내보낸다(베타 빌드에만 · 한 파일 QA 빌드에는 없음).
//
// 「새 버전이 안 보이는」 일이 없게:
//  ① 게임 첫 문서(index.html)는 늘 인터넷에서 먼저 새로 확인(no-cache) — 인터넷이 안 될 때만 저장해 둔 것
//  ② assets/ 파일은 이름에 내용 지문이 붙어 내용이 바뀌면 이름도 바뀜 → 저장해 둔 것을 그대로 써도 늘 맞음(버전이 바뀌어도 같은 파일은 다시 안 받음)
//  ③ 이름이 그대로인 파일(배경 음악·아이콘·아기 사진)은 버전마다 따로 저장 → 새 버전이면 한 번 새로 받음
//  ④ 새 서비스 워커는 기다리지 않고 바로 자리를 넘겨받고(skipWaiting · claim), 지난 버전 저장 칸은 지움
//  ⑤ 안 쓰는 옛 assets 파일은 베타 맨 위 assets-list.txt(sync-beta.sh가 씀 · 지금 배포 파일 목록)에 없으면 지움
// 영상(mp4)·이어 받기(Range) 요청은 손대지 않는다(아기 영상 넘기기가 깨지지 않게). 주소에 ?nosw를 붙이면 서비스 워커와 저장을 모두 지움(index.html).
const VERSION = "26.1223.3 (2026-12-22)"
const CORE = ["assets/BufferGeometryUtils-D1Zuc_k6.js","assets/CareDev-DFok00KG.js","assets/CareScene-BgVK4EAR.css","assets/CareScene-Cguemr_g.js","assets/Curling-C1O81GhS.js","assets/CurlingDev-CeAeJFQJ.js","assets/EduArt-Vv-2zZfW.js","assets/EndDev-Ic8yZBLv.js","assets/FirstTaste-f1kekjOk.js","assets/GLTFLoader-DaOnOE-2.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/Marbles-BiABYZsQ.js","assets/MarblesDev-BR5iy6Qm.js","assets/Maze2-CXmFgvLP.js","assets/MotionClip-Dbxn_Vno.js","assets/NailGame-FVyxmf8d.css","assets/NailGame-ayN3KfMh.js","assets/NewGameDev-BB-VBiVz.css","assets/NewGameDev-Cpmy_rwo.js","assets/Nose2Dev-FEjxk9_V.js","assets/OmniWearDev-B3OHrI00.js","assets/ParkOuting-Bz8NzpIK.css","assets/ParkOuting-ejTPCOS5.js","assets/PeopleDev-IZ21cE8n.js","assets/Pet-CT5loq_R.js","assets/PetSide-DdpjIp9t.js","assets/PetSide-DoaBj0_a.css","assets/PetSpin360-MrYtmTN7.js","assets/PlacardDev-DYNxZmbo.js","assets/PlayCommonDev-BmQWLLPy.js","assets/PlayEnd-B58fgMGZ.css","assets/PlayEnd-DzE39LXG.js","assets/PlayIntro-Xs7auXg7.js","assets/PlayResult-_nbJ8cee.js","assets/PlayVsCard-C7bd3YtT.css","assets/PlayVsCard-CczpbYmy.js","assets/PuzzleScreen-B583fU67.js","assets/PuzzleScreen-D8m7m4Rv.css","assets/Stage-BN66rGY6.js","assets/Stage-DJJ0bWQc.css","assets/StageDev-BonHw1Qm.js","assets/StageMap-DYz9stJd.js","assets/StoryHqCal-GzNnT6sQ.js","assets/StoryHqStage-Be3fuI2z.js","assets/Talk-Kh75L6d4.js","assets/ToastDev-QPyd2g3l.js","assets/TrialDev-Be1B--un.js","assets/TugDev-D3c8tCX6.js","assets/TugPlay-Qbj5Lj4B.js","assets/WalkDog-BmyZtHHJ.js","assets/WarpLayer-Bwo6IAzz.js","assets/WearDev-CH-dzUeW.js","assets/WearIcon-BoAHYx5J.js","assets/WearWarpDev-BaUpUgFE.js","assets/_virtual_motion-frames-DBmk_0vw.js","assets/bounce-pose-nose-0RCOWjP2.js","assets/compat-Btv72Bnd.js","assets/daily-DuC182EF.js","assets/dangShot-DVSvtrbr.js","assets/dangsta-studio-6giWPBcp.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/dryer-DjWqm5ly.js","assets/eventBg-CBYUrRJI.js","assets/events-CfSdD7ix.js","assets/fixed-step-D9UzBWxh.js","assets/frame-D5kcTIbL.js","assets/house-DfHZR-ab.js","assets/index-Cph4_WCc.js","assets/item-toy-Dmgra4gz.js","assets/item-tug-CWzu5DU3.js","assets/josa-CICu4laf.js","assets/k468-9wS4evgw.css","assets/k476-Eacxz9Ki.css","assets/later--_4yAfhp.js","assets/levels-CFs4_ttP.js","assets/life_vest-BNIz0hWm.js","assets/lines-BVgQeB8L.js","assets/living-room-DMD93fsB.js","assets/main--ydZu_y1.js","assets/main-D6E7xm19.css","assets/marble-0-BW0bONAJ.js","assets/maze2-TWfudCAO.css","assets/meta-B8hGmxE0.js","assets/meta-E0TfzuhC.js","assets/motion-DWOhmCu4.js","assets/motionArt-CzTmZbQx.js","assets/nose2-CooBNV-9.css","assets/park-outing-BHzzEnAM.css","assets/placard-BSEdk8A8.js","assets/places-DXbf-2KV.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-nose-cup-DzsMf8wR.js","assets/play-records-DYGEuzHx.js","assets/play-ui-BCLcOxA4.js","assets/play-ui-m4rU0cvG.css","assets/play-walk-beach-crab-B3bA1dzn.js","assets/playArt-aR73JKNO.js","assets/probe-B5fULq8h.js","assets/probe-C-QZsqgM.css","assets/puppyArt-Cf2VJxvl.js","assets/reactArt-UPzT0-cF.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-BxC5pjTn.js","assets/screens-C7lVvXx6.js","assets/screens-D5j3DTzK.css","assets/shared-rsk6dXMm.js","assets/shiba-side-lPsIkPVp.js","assets/spin360-CfcsojJ-.js","assets/splash-daengi-Cii0u6zb.webp","assets/squeaky-Bz-vQ48c.js","assets/stickerArt-BRhufAWs.js","assets/store-CRMUdTWe.js","assets/storyHq-BAuxq1mM.js","assets/tug2--Yd7E8oB.css","assets/walk-park-DFamingk.js","assets/walkFrames-BPekOTh6.js","assets/water_bowl-CIbymZZU.js"]
const ASSETS = 'gl-assets'
const PAGE = 'gl-page'
const FILES = `gl-files-${VERSION}`
const scope = new URL(self.registration.scope)
const home = new URL('./', scope).href

const inScope = (u) => u.origin === scope.origin && u.pathname.startsWith(scope.pathname)
const rel = (u) => u.pathname.slice(scope.pathname.length)
const okToKeep = (r) => !!r && r.ok && r.status === 200 && r.type === 'basic'

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(ASSETS)
    // 첫 화면에 꼭 필요한 파일(첫 코드·화면 모양·시작 그림)을 미리 — 이미 받아 둔 것은 건너뜀 · 하나가 안 받아져도 설치는 함
    await Promise.all(CORE.map(async (p) => {
      const u = new URL(p, scope).href
      if (await c.match(u)) return
      try { const r = await fetch(u); if (okToKeep(r)) await c.put(u, r) } catch { /* 다음에 쓸 때 받음 */ }
    }))
    try { const r = await fetch(new Request(home, { cache: 'no-cache' })); if (okToKeep(r)) await (await caches.open(PAGE)).put(home, r) } catch { /* 인터넷 없음 */ }
    await self.skipWaiting()
  })())
})

/** 지난 버전의 저장 칸 지우기 — 자리를 넘겨받을 때 + 이 서비스 워커가 처음 파일을 내어 줄 때 한 번 더
 *  (넘겨받는 사이 옛 서비스 워커가 마저 내어 주던 음악이 옛 칸을 다시 만들 수 있어서) */
let filesPruned = false
async function pruneOldFiles() {
  filesPruned = true
  for (const k of await caches.keys()) if (k.startsWith('gl-files-') && k !== FILES) await caches.delete(k)
}

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    await pruneOldFiles()
    // 지금 배포에 없는 옛 assets 파일 지우기(목록이 없거나 비면 그대로 둠)
    try {
      const r = await fetch(new Request(new URL('assets-list.txt', scope).href, { cache: 'no-cache' }))
      if (r.ok) {
        const keep = new Set((await r.text()).split('\n').map((s) => s.trim()).filter(Boolean))
        if (keep.size > 20) {
          const c = await caches.open(ASSETS)
          for (const req of await c.keys()) {
            const name = rel(new URL(req.url)).replace(/^assets\//, '')
            if (!keep.has(name)) await c.delete(req)
          }
        }
      }
    } catch { /* 인터넷 없음 — 다음 버전 때 */ }
    await self.clients.claim()
  })())
})

/** 저장해 둔 것 먼저 → 없으면 받아서 저장 */
async function cacheFirst(cacheName, req) {
  const c = await caches.open(cacheName)
  const hit = await c.match(req)
  if (hit) return hit
  const r = await fetch(req)
  if (okToKeep(r)) c.put(req, r.clone()).catch(() => {})
  return r
}

/** 게임 첫 문서: 늘 인터넷에서 새로 확인 → 안 되면 저장해 둔 것 */
async function page(req) {
  try {
    const r = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }))
    if (okToKeep(r)) caches.open(PAGE).then((c) => c.put(home, r.clone())).catch(() => {})
    return r
  } catch (err) {
    const hit = await (await caches.open(PAGE)).match(home)
    if (hit) return hit
    throw err
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || req.headers.has('range')) return
  const u = new URL(req.url)
  if (!inScope(u)) return
  const p = rel(u)
  if (req.mode === 'navigate') {
    if (p === '' || p === 'index.html') e.respondWith(page(req))
    return
  }
  if (p.startsWith('assets/')) { e.respondWith(cacheFirst(ASSETS, req)); return }
  if (/\.mp4$/i.test(p) || p === 'sw.js' || p === 'assets-list.txt') return
  if (p.startsWith('music/') || p.startsWith('baby/') || /^(icon-[^/]+\.png|manifest\.webmanifest)$/.test(p)) {
    if (!filesPruned) e.waitUntil(pruneOldFiles().catch(() => {}))
    e.respondWith(cacheFirst(FILES, req))
  }
})

// 지금 켜진 서비스 워커의 버전 묻기(시험·문제 찾기용): navigator.serviceWorker.controller.postMessage('version')
self.addEventListener('message', (e) => { if (e.data === 'version' && e.source) e.source.postMessage({ glSwVersion: VERSION }) })
