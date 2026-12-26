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
const VERSION = "26.1226.4 (2026-12-26)"
const CORE = ["assets/Adult-Dtct2S-e.js","assets/BackupBox-DsUgzEeF.js","assets/BackupSheet-TFrvsG8k.js","assets/BeatToyGame-D1Rh0nki.js","assets/BounceGame-k22ZLZFn.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-DNagSKHO.js","assets/Care-B9VF2TJ7.js","assets/CareDev-BLpmEM9Y.js","assets/CareScene-otkHIR9q.js","assets/Closet-IM1ZPP6C.js","assets/Collection-BzNg_619.js","assets/CupFindGame-DTc8ACiO.js","assets/CupNoseGame-BmjajkSa.js","assets/Curling-Bt887aoi.js","assets/CurlingDev-FuKtAvji.js","assets/DailyPay-CqRNJXvT.js","assets/DangCard-mzUYKCr3.js","assets/Decorate-BjTMvKA8.js","assets/DiaryScreen-DVJk3dzg.js","assets/EduArt-BLZr86tr.js","assets/EndDev-9oG2pdPp.js","assets/Ending-CtXM5BsC.js","assets/FestGames-CfKlZ4WW.js","assets/Festival-DmB107Js.js","assets/FetchGame-C7BWZdHe.js","assets/FirstTaste-HgNJVTVG.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-dt9KGFEN.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-_VQWvp-B.js","assets/HubEntry-xFaYkVER.css","assets/Joystick-xkj0rcIo.js","assets/Marbles-Cd7bn5r_.js","assets/MarblesDev-Bf6CoJ2m.js","assets/Maze2-DHkCaqEJ.js","assets/MergeScreen-CL82JGKr.js","assets/Missions-DUCl7xOo.js","assets/MotionClip-Da_S4_C6.js","assets/Motions-BFSx0hCt.js","assets/NailGame-C-DSOJDg.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-fLCU6vps.js","assets/Nose2Dev-BRJ4wg_U.js","assets/OmniWearDev-uWv8kmup.js","assets/OutingScreen-BdtyDPb_.js","assets/ParkOuting-BtTNhCuM.js","assets/PeopleDev-BqRhFUVI.js","assets/Pet-BuBDcfpi.js","assets/PetInfo-ayNjlsLc.js","assets/PetSide-CCZ2llIC.js","assets/PetSpin360-VD4-PgHB.js","assets/PetTurn-Cj60zRZy.js","assets/PlacardDev-C4bhjgsh.js","assets/PlacePicker-DBb_sI6X.js","assets/PlayCommonDev-CVN61XHt.js","assets/PlayEnd-Co-l-2Vo.js","assets/PlayIntro-6LPoYUnX.js","assets/PlayLevelPick-BA3OBPmA.js","assets/PlayPause-BAZwqMZe.js","assets/PlayReplay-05fUGBre.js","assets/PlayResult-DSmtSHOe.js","assets/PlaySheet-DyRmpmf2.js","assets/PlayVsCard-DxGvWmul.js","assets/PostureDog-BEch6Z11.js","assets/PuzzleScreen-BybxILDQ.js","assets/Room-Ag7I2ugZ.js","assets/RoomPhoto-CA9n7e-q.js","assets/Senior-DHgEPeSH.js","assets/Shop-DTAoQtyE.js","assets/StackGame--NTiB8-k.js","assets/Stage-CHgraiZ0.js","assets/StageDev-Dg2NunTL.js","assets/StageMap-BBXefYTL.js","assets/StoryFull-BD3gF3QD.js","assets/StoryHqCal-NvbvgP7c.js","assets/StoryHqStage-DnuYw6AW.js","assets/T5Row-vG_HI2fZ.js","assets/TalentStage-CNEs2FAR.js","assets/Talk-DXyXiY2T.js","assets/ToastDev-CY8xnwbx.js","assets/Train-DfLJ-d6w.js","assets/Train5-CchbaoRk.js","assets/TrainClass-He6FPzS8.js","assets/TrainGame-6YgT8M3I.js","assets/TreatTrailGame-DqrmIEz9.js","assets/TrialDev-tn1s3CsP.js","assets/TripScreen-DnxXhBhz.js","assets/TugDev-BgLiDGmG.js","assets/TugGame-1U7s_27D.js","assets/TugPlay-BrEURROA.js","assets/Walk-CLCK4y4X.js","assets/WalkDog-AXNQcIXU.js","assets/WarpLayer-Dg5sKPGq.js","assets/WearDev-Dm80KWEQ.js","assets/WearIcon-DtachUPd.js","assets/WearWarpDev-DbZK66ax.js","assets/Witch-DVnoRYND.js","assets/WorkshopScreen-DMenzbwL.js","assets/Yard-rQOc0mCv.js","assets/adult-31KzswNN.js","assets/ageSize-DGPJYnbT.js","assets/balls-BNwK2WZH.js","assets/beat-toy-lAtdPo0q.js","assets/bounce-pose-nose-B9p1h4j-.js","assets/canvasStk-Bjxl0vv5.js","assets/compat-BKrqLmfh.js","assets/cost-uiLoyukZ.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-D9jPp6us.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/dryer-DjWqm5ly.js","assets/ending-Bhbyfu0y.js","assets/events-T5EXaCuf.js","assets/festival-DXwWVVBW.js","assets/firstTasteApply--Kvjo-N0.js","assets/fixed-step-D9UzBWxh.js","assets/frame-kXPB-Wjn.js","assets/fun-_sacNL6a.js","assets/furn-sets-BNOmx5fw.js","assets/furnKinds-H-LgyTkg.js","assets/furnName-j6BI2ooD.js","assets/game-D1xnDytR.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-BRsWdGEG.js","assets/hand-finger-CQlSwcaD.js","assets/house-DfHZR-ab.js","assets/hub-css-C69bgtwN.css","assets/hubAttend-92a4kmTG.js","assets/index-Bj7pvWcB.js","assets/later-U9ahM4mx.js","assets/levels-CeqOpbXO.js","assets/life_vest-BNIz0hWm.js","assets/lines-C2SBvkIL.js","assets/living-room-_eehgOON.js","assets/main-CdRzeO02.css","assets/main-CwJYlIT9.js","assets/marble-0-D2nqcIps.js","assets/marbles-meta-BU3K_UpO.js","assets/maze2-TWfudCAO.css","assets/meta-DqbpdNAA.js","assets/meta-UiNrY-tw.js","assets/motion-CPsIcUOF.js","assets/motionArt-C62__5ti.js","assets/omniWear-C8I5Pcxv.js","assets/paper-qgUJp8UM.js","assets/petLook-DSBa90Lp.js","assets/placard-CwkWBsaE.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-DvHRaQhi.js","assets/play-ui-Cfd8YPau.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-Ddgv6lu_.js","assets/playArt-DTul1Ur6.js","assets/playDayGift-CbQzw9dE.js","assets/probe-DJNhf7pE.js","assets/puppyArt-nXUArTBS.js","assets/puzzle-css-C_vJbVv7.css","assets/reactArt-D6U0rgO4.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-Dm9JYozL.js","assets/shared-D4MkaSac.js","assets/spin360-BAvHWLDx.js","assets/splash-daengi-DSfXgkka.webp","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-CxixRECK.js","assets/stageFace-DaJsYdBc.js","assets/stickerArt-BRhufAWs.js","assets/store-Bn3vA3A0.js","assets/story-firefly--RK7gAGp.js","assets/storyHq-D4clhtJE.js","assets/trainArt-fn4hM37v.js","assets/trip-DeorHSrr.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-CS-gpOQe.js","assets/walkFrames-c7i8DU5y.js","assets/water_bowl-CIbymZZU.js"]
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
