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
const VERSION = "26.1226.3 (2026-12-25)"
const CORE = ["assets/BufferGeometryUtils-D1Zuc_k6.js","assets/CareDev-Diiq2nYA.js","assets/CareScene-BUyXnLG2.js","assets/CareScene-BgVK4EAR.css","assets/Curling-CEryaJKU.js","assets/CurlingDev-CkMB3vpm.js","assets/EduArt-Ey1b4NF9.js","assets/EndDev-D3m5Oexk.js","assets/FirstTaste-U7WnOZPg.js","assets/GLTFLoader-DaOnOE-2.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/Marbles-DHkzweoz.js","assets/MarblesDev-ibkxDFU1.js","assets/Maze2-Ddbp-7bI.js","assets/MotionClip-Cll1zLiG.js","assets/NailGame-BXKMsLyk.js","assets/NailGame-FVyxmf8d.css","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-hlCeNIxw.js","assets/Nose2Dev-DzxQIvAH.js","assets/OmniWearDev-Ck66HUjw.js","assets/ParkOuting-C47xFufp.css","assets/ParkOuting-q95btHlw.js","assets/PeopleDev-BhXxIpSx.js","assets/Pet-DgEKJDUz.js","assets/PetSide-BTYQElDL.js","assets/PetSide-Dyxe-DG4.css","assets/PetSpin360-hS6rncQ5.js","assets/PlacardDev-DHBWwZQU.js","assets/PlayCommonDev-BVOgwSIK.js","assets/PlayEnd-C4qrWJ5Q.css","assets/PlayEnd-DaWMtphw.js","assets/PlayIntro-DsjZ4x9x.js","assets/PlayResult-BpyF3Vpb.js","assets/PlayVsCard-BAr_zgVS.js","assets/PlayVsCard-C7bd3YtT.css","assets/PuzzleScreen-B0YpMaXy.css","assets/PuzzleScreen-X3J51jih.js","assets/Stage-Co9iZ5-F.js","assets/Stage-DJJ0bWQc.css","assets/StageDev-q2NYxnwD.js","assets/StageMap-CFoIPVVe.js","assets/StoryHqCal-Y3wmVvDd.js","assets/StoryHqStage-BidF_3Hr.js","assets/Talk-JNFf8hQs.js","assets/ToastDev-Cgc_bGzz.js","assets/TrialDev-DuEiHdA-.js","assets/TugDev-QmCNSgYf.js","assets/TugPlay-C8bcamS8.js","assets/WalkDog-qNNXY3hl.js","assets/WarpLayer-DzbRLtYn.js","assets/WearDev-A_TdEcqK.js","assets/WearIcon-BBLbPgee.js","assets/WearWarpDev-gqgp3n02.js","assets/bounce-pose-nose-DcYMBzzY.js","assets/compat-D7pXbdIj.js","assets/daily-DuC182EF.js","assets/dangShot-CAZRKD9F.js","assets/dangsta-studio-Cie6IY2k.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/dryer-DjWqm5ly.js","assets/eventBg-8_qE8SSB.js","assets/events-T5EXaCuf.js","assets/fixed-step-D9UzBWxh.js","assets/frame-DyC9GsSV.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-puppy-play-yay-BRsWdGEG.js","assets/house-DfHZR-ab.js","assets/index-BH9FDjqa.js","assets/item-toy-Dmgra4gz.js","assets/item-tug-CWzu5DU3.js","assets/k468-9wS4evgw.css","assets/k476-Eacxz9Ki.css","assets/later-Cu12gFWs.js","assets/levels-B5aufoty.js","assets/life_vest-BNIz0hWm.js","assets/lines-Do4owhYc.js","assets/living-room-DMD93fsB.js","assets/main-BzCv4bMW.css","assets/main-Dqyrcd3H.js","assets/marble-0-BW0bONAJ.js","assets/maze2-TWfudCAO.css","assets/meta-BYexu91f.js","assets/meta-QaQEB0Wf.js","assets/motion-CYuTvNFP.js","assets/motionArt-CQtINbB4.js","assets/nose2-CooBNV-9.css","assets/omniWear-EJcJ3rJE.js","assets/park-outing-DDhncxFj.css","assets/placard-CbLib04G.js","assets/places-rNcD306A.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-nose-cup-DzsMf8wR.js","assets/play-records-DvHRaQhi.js","assets/play-ui-K9g5DLt-.js","assets/play-ui-m4rU0cvG.css","assets/play-walk-beach-crab-B3bA1dzn.js","assets/playArt-qQ_nWE4p.js","assets/probe-B0oI6UJK.js","assets/probe-C-QZsqgM.css","assets/puppyArt-anAI7TQJ.js","assets/reactArt-B7Zh4y7o.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-DWDtbHTQ.js","assets/screens-B7u1rSpS.js","assets/screens-BI-7HJGZ.css","assets/shared-s2Bny40E.js","assets/spin360-CNpGIzaV.js","assets/splash-daengi-Cii0u6zb.webp","assets/squeaky-Bz-vQ48c.js","assets/stickerArt-BRhufAWs.js","assets/store-BpsUHiJm.js","assets/storyHq-D4clhtJE.js","assets/tug2-nCKSHG3b.css","assets/walk-park-DFamingk.js","assets/walkFrames-Ovh_AHeq.js","assets/water_bowl-CIbymZZU.js"]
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
