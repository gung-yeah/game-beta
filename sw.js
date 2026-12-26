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
const VERSION = "26.1226.5 (2026-12-26)"
const CORE = ["assets/Adult-CwytZIPr.js","assets/BackupBox-CiDJTdX4.js","assets/BackupSheet-CjllamqV.js","assets/BeatToyGame-CSXC5uxo.js","assets/BounceGame-DohVhLtk.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-DBJ32xwY.js","assets/Care-BerUwvVk.js","assets/CareDev-m85_Tekq.js","assets/CareScene-BDIbeUOo.js","assets/Closet-ijhK9ylz.js","assets/Collection-rnN8Nii6.js","assets/CupFindGame-1Md91bwb.js","assets/CupNoseGame-B9BJv74K.js","assets/Curling-CN97MQbK.js","assets/CurlingDev-DfMmez_r.js","assets/DailyPay-vLWBGjvH.js","assets/DangCard-B-4jQXTR.js","assets/Decorate-DuXnYyo3.js","assets/DiaryScreen-BOOvPVjd.js","assets/EduArt-D3xmnzHO.js","assets/EndDev-Ckf-l3qV.js","assets/Ending-Bt3V5UK4.js","assets/FestGames-B-9wA33a.js","assets/Festival-Binj5CZB.js","assets/FetchGame-BQ5X4r6A.js","assets/FirstTaste-25wGY9pL.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-CUJjYO3N.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-BkdAalKo.js","assets/HubEntry-xFaYkVER.css","assets/Joystick-Dr2eWfoh.js","assets/Marbles-CIeG6O2U.js","assets/MarblesDev-CTeoQYuR.js","assets/Maze2-BP_yWtWj.js","assets/MergeScreen-DBpRkf7v.js","assets/Missions-BpO-v-Ye.js","assets/MotionClip-V_H8JHqd.js","assets/Motions-5ZjRl2rg.js","assets/NailGame-dRhGcB2C.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-nTrZQRCx.js","assets/Nose2Dev-sHEss99h.js","assets/OmniWearDev-BsL7Vc7i.js","assets/OutingScreen-DPZkxOvD.js","assets/ParkOuting-C-4J0VGu.js","assets/PeopleDev-B-vt6tKr.js","assets/Pet-CiAQKqDX.js","assets/PetInfo-S-vFdM35.js","assets/PetSide-cWwlY02W.js","assets/PetSpin360-BuLeCQVJ.js","assets/PetTurn-B4diZ12Y.js","assets/PlacardDev-M55UWL5m.js","assets/PlacePicker-C2m5RcXL.js","assets/PlayCommonDev-BbrmpqBw.js","assets/PlayEnd-CmNdnoyT.js","assets/PlayIntro-BBdIp0vD.js","assets/PlayLevelPick-Du5fymnx.js","assets/PlayPause-ClgInQAA.js","assets/PlayReplay-Cnjlxjsr.js","assets/PlayResult-CsnGaoTQ.js","assets/PlaySheet-C7XmQLPF.js","assets/PlayVsCard-yfm8jR3v.js","assets/PostureDog-C6b-gnui.js","assets/PuzzleScreen-D0n39YO1.js","assets/Room-Bd7Riphd.js","assets/RoomPhoto-BrHDkwAH.js","assets/Senior-OyutXQzw.js","assets/Shop-I3FUPeRa.js","assets/StackGame-B4YD5SCN.js","assets/Stage-5IuU4OKa.js","assets/StageDev-CjxAUdel.js","assets/StageMap-CZ1eATYw.js","assets/StoryFull-lZf00n8H.js","assets/StoryHqCal-J7q6n5_q.js","assets/StoryHqStage-CVosunoW.js","assets/T5Row-CVLLRzpt.js","assets/TalentStage-vsJJTdiD.js","assets/Talk-CIGaTHy3.js","assets/ToastDev-BDJwU6JK.js","assets/Train-BAbVdQE_.js","assets/Train5-B_M92NaF.js","assets/TrainClass-75zftOKV.js","assets/TrainGame-CcxE36xP.js","assets/TreatTrailGame-rnx3wvQ7.js","assets/TrialDev-DdLMAFJI.js","assets/TripScreen-CzXmNBRs.js","assets/TugDev-zIObgYmi.js","assets/TugGame-NVlcdYTr.js","assets/TugPlay-Cur0JgXb.js","assets/Walk-Dn1ElL3J.js","assets/WalkDog-DZIkSg5j.js","assets/WarpLayer-BnW-BMTm.js","assets/WearDev-BXkWgLBV.js","assets/WearIcon-DKbdmewG.js","assets/WearWarpDev-CJGKUuZD.js","assets/Witch-qI5nG5Mi.js","assets/WorkshopScreen-f6GfeziJ.js","assets/Yard-C7nHjOy3.js","assets/adult-DNw4p8iH.js","assets/ageSize-DGPJYnbT.js","assets/balls-BNwK2WZH.js","assets/beat-toy-lAtdPo0q.js","assets/bounce-pose-nose-ByoqYeV3.js","assets/canvasStk-1exVVrJ5.js","assets/compat-D4eTPnqp.js","assets/cost-Z-LF7l54.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-dbR79lJ8.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/dryer-DjWqm5ly.js","assets/ending-D_09asFS.js","assets/events-T5EXaCuf.js","assets/festival-nVM7K5bq.js","assets/firstTasteApply-D7jhiryJ.js","assets/fixed-step-D9UzBWxh.js","assets/frame-U0tgqvQl.js","assets/fun-DxhxdaPD.js","assets/furn-sets-BNOmx5fw.js","assets/furnKinds-H-LgyTkg.js","assets/furnName-j6BI2ooD.js","assets/game-J8XJYMLM.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/hand-finger-CQlSwcaD.js","assets/house-DfHZR-ab.js","assets/hub-css-C69bgtwN.css","assets/hubAttend-BvP4yxwN.js","assets/index-BKbCzORr.js","assets/later-CP3am3PC.js","assets/levels-CNnjtca6.js","assets/life_vest-BNIz0hWm.js","assets/lines-BUoevVC4.js","assets/living-room-_eehgOON.js","assets/main-BDwJS4jb.css","assets/main-CjyAfecX.js","assets/marble-0-D2nqcIps.js","assets/marbles-meta-Bp2O07Yq.js","assets/maze2-TWfudCAO.css","assets/meta-BYuuJCc3.js","assets/meta-UiNrY-tw.js","assets/motion-D16a43rH.js","assets/motionArt-CV_azX-y.js","assets/omniWear-BvG-QQsX.js","assets/paper-qgUJp8UM.js","assets/petLook-B9zBN8_D.js","assets/placard-CIx6w0Bz.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-DvHRaQhi.js","assets/play-swim-rest-golden-CTif_wUO.js","assets/play-ui-Ba6uYkLK.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-6VOJeb5e.js","assets/playArt-GpPGaPZp.js","assets/playDayGift-C3VxLIws.js","assets/probe-DJNhf7pE.js","assets/puppyArt-CKIP9HDi.js","assets/puzzle-css-C_vJbVv7.css","assets/reactArt-CzrwDCSw.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-B-FWaO8c.js","assets/shared-CxCOrhhN.js","assets/spin360-7Crt7gxw.js","assets/splash-daengi-DSfXgkka.webp","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-JCBMapA9.js","assets/stageFace-D4qjv8Fk.js","assets/stickerArt-BRhufAWs.js","assets/store-CaHk2PBq.js","assets/story-firefly--RK7gAGp.js","assets/storyHq-D4clhtJE.js","assets/trainArt-6tDEdMnZ.js","assets/trip-C6xh48r4.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-G8MCD8l8.js","assets/walkFrames-CApLVxbX.js","assets/water_bowl-CIbymZZU.js"]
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
