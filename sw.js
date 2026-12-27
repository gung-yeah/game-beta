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
const VERSION = "26.1228.1 (2026-12-27)"
const CORE = ["assets/Adopt-5O3tZYgK.js","assets/AdoptReveal-Cyplkla0.js","assets/Adult-CEV5S8PU.js","assets/BackupBox-BoeBPbxi.js","assets/BackupSheet-CKH0FzLk.js","assets/BeatToyGame-DLHRZcSi.js","assets/BounceGame-CwS041RG.js","assets/BreedArt-CiRBassO.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-QDgjP6Ab.js","assets/Care-BnNtrCUH.js","assets/CareDev-DPQx-HtT.js","assets/Closet-BWNMrwXk.js","assets/Collection-GZSbfGR-.js","assets/ConceptSheet-D44FgxD0.js","assets/Confetti-CcnWlE21.js","assets/CupFindGame-a6AzMS7O.js","assets/CupNoseGame-Cc9RIGtD.js","assets/Curling-9O52cKDY.js","assets/CurlingDev-DmxSd3T1.js","assets/DailyPay-qWR5sptI.js","assets/DangCard-BsHKQkAz.js","assets/Decorate-CMk-Kqd5.js","assets/DiaryScreen-Sj6SWAgw.js","assets/EduArt-DZBIGzwb.js","assets/EndDev-C9jKFL92.js","assets/Ending-BjfmPuA1.js","assets/FestGames-vULlqwbu.js","assets/Festival-CRd_R9Qk.js","assets/FetchGame-DCuGXwyh.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-CrqmvJtf.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-DDOCNeQL.js","assets/Joystick-NgcQ1_v8.js","assets/Marbles-BSfYjSvv.js","assets/MarblesDev-Do9rYotE.js","assets/Maze2-Cz3K5T5H.js","assets/MergeScreen-CjyKJfC0.js","assets/Missions-WiJaj6El.js","assets/MotionClip-tESVclmg.js","assets/Motions-DIwfqIIh.js","assets/NailGame-Dps04aZB.js","assets/NewGameDev-Be-9_WPd.js","assets/NewGameDev-CWISCaBa.css","assets/Nose2Dev-CddYlpfi.js","assets/OmniWearDev-PWJqZrBh.js","assets/OutingScreen-D6W4Z_Ss.js","assets/ParkOuting-3CFeoubB.js","assets/ParkPhotoCard-sMY2IsiS.js","assets/People-COM6oVZ_.js","assets/PeopleDev-B96scDJS.js","assets/Pet-Cw7tOwj-.js","assets/PetInfo-7jDqo2zo.js","assets/PetSide-CBvKkANy.js","assets/PetSpin360-BJC0wmns.js","assets/PetTurn-CSdTYZ7o.js","assets/Phrased-DZIL6NCV.js","assets/PlacardDev-jC91CiGz.js","assets/PlacePicker-B0I7Vg7T.js","assets/PlayCommonDev-DAplrcrN.js","assets/PlayEnd-DH9qGFZs.js","assets/PlayIntro-DbCaY9eT.js","assets/PlayLevelPick-De10SDWW.js","assets/PlayPause-Bo5eycjX.js","assets/PlayReplay-ZRBdBbId.js","assets/PlayResult-DxMAe9xB.js","assets/PlaySheet-C8hrJ8c4.js","assets/PlayVsCard-DZnDiMbq.js","assets/PostureDog-vXymBEiC.js","assets/PuzzleFull-CkVt5ayA.js","assets/PuzzleScreen-CkCRmukF.js","assets/Room-92UQjDaq.js","assets/RoomPhoto-CMBker7a.js","assets/Senior-CS6RoRZi.js","assets/ShadePick-CBuzF8Nr.js","assets/Shop-BZQEN6ja.js","assets/StackGame-B_WXM-pp.js","assets/Stage-DLjLKj2y.js","assets/StageDev-DYRlqMMi.js","assets/StageMap-DxRLGCyb.js","assets/StoryFull-vYUte87K.js","assets/StoryHqCal-DPJ82YhA.js","assets/StoryHqStage-BPTujp8R.js","assets/T5Row-CsqpuhL0.js","assets/TalentStage-O30b9mDC.js","assets/Talk-DPtfDMlJ.js","assets/ToastDev-DryA38XQ.js","assets/Train-D89OuL_N.js","assets/Train5-BAi1tVxJ.js","assets/TrainClass-Cu1kDmi3.js","assets/TrainGame-BmBsWAgK.js","assets/TreatTrailGame-Dl3KWP6c.js","assets/TrialDev-BT6UcJP-.js","assets/TripScreen-CFlsE8Fx.js","assets/TugDev-B5QG37P5.js","assets/TugGame-3WOAjRCK.js","assets/TugPlay-AIlyQFEm.js","assets/Walk-D1jx_FJD.js","assets/WalkDog-DeXCKcgw.js","assets/WarpLayer-D32CYk-J.js","assets/WearDev-BEzModtI.js","assets/WearIcon-DpLzSPlJ.js","assets/WearWarpDev-Q_RKefE-.js","assets/Witch-CEkU40ui.js","assets/WorkshopScreen-U-JFq3Ii.js","assets/Yard-CU6s8d1e.js","assets/Yard-CbtS_LSb.css","assets/ageSize-DGPJYnbT.js","assets/balls--px-H-Df.js","assets/beat-toy-CO_z8XO1.js","assets/boot-D2E3iFwx.js","assets/bounce-pose-nose-CBB7t-LG.js","assets/canvasStk-GpYNkuk0.js","assets/compat-DgV7I97Q.js","assets/cost-BMEhSNQM.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-CwWg8CV5.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-CRVSUH97.js","assets/dryer-BdmmNtBo.js","assets/events-BqLhzum9.js","assets/fixed-step-D9UzBWxh.js","assets/frame-gyh-UoKh.js","assets/fun-CxYANZhI.js","assets/furn-sets-Bw03H_7Q.js","assets/furn-ub_scale-EIwxtRLr.js","assets/furnKinds-DaC7vODH.js","assets/furnName-DoqVi4Fa.js","assets/game-BEdhLcav.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-BRsWdGEG.js","assets/golden-teen-front-lie-CUl7DDpk.js","assets/hand-finger-CQlSwcaD.js","assets/harness-BCq9xpbq.js","assets/home-CxiV3y76.js","assets/house-DfHZR-ab.js","assets/hub-css-BbdgQWkT.css","assets/hubAttend-jlhGHBoL.js","assets/index-_4t9XLXQ.js","assets/item-b_moves-D--okyoX.js","assets/later-CzYvr2Yk.js","assets/levelTable-Dx29onN_.js","assets/levels-B_bNDFjl.js","assets/lines-CrRJG6R2.js","assets/main-CLkAS7Xs.js","assets/main-CZlKbHZm.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-8RUPoXat.js","assets/maze2-TWfudCAO.css","assets/meta-SPPT1u3R.js","assets/meta-sW6blG3-.js","assets/motionArt-WV1DE_qI.js","assets/park-photo-CeOuV4m-.js","assets/petLook-CklKkf83.js","assets/placard-D7ftaF_C.js","assets/places-D5ef-tuf.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-DotmawFk.js","assets/play-ui-6XR67zZw.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-DlDTx_9D.js","assets/playArt-CW6uk4pq.js","assets/playDayGift-CLqPlQtD.js","assets/playSlots-BH6oztvF.js","assets/probe-DJNhf7pE.js","assets/puppyArt-COgTj6SX.js","assets/puzzle-css-DC4Q_kLJ.css","assets/reactArt-DapM6_CY.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-CQD2HDU4.js","assets/shared-Bs07YMGA.js","assets/spin360-C-OZsr6M.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-B-A-gEMn.js","assets/stageFace-DKgZ9dPl.js","assets/stickerArt-BRhufAWs.js","assets/store-CSVILb3C.js","assets/store-CWRhcZZM.js","assets/story-firefly-Emx1pBKT.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyHq-Dj9PqfLt.js","assets/trainArt-BMhCYd8B.js","assets/trip-BaQbxygd.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-8UVCul_d.js","assets/walkFrames-_O6KT7-6.js","assets/water_bowl-CIbymZZU.js","assets/yard-yx_stocking-BIsBE9I0.js"]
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
  let r
  try { r = await fetch(req) } catch (err) {
    // (12-26 K-783) 시작 그림은 크기가 둘 — 인터넷이 없을 때 화면을 돌려 다른 크기를 고르면 저장해 둔 것으로
    const n = /\/splash-daengi-[^/]*\.avif$/, k = n.test(req.url) && (await c.keys()).find((x) => n.test(x.url))
    if (k) return c.match(k)
    throw err
  }
  if (okToKeep(r)) c.put(req, r.clone()).catch(() => {})
  return r
}

/** 게임 첫 문서: 늘 인터넷에서 새로 확인 → 안 되면 저장해 둔 것 */
async function page(req) {
  try {
    const r = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }))
    if (okToKeep(r)) { const keep = r.clone(); caches.open(PAGE).then((c) => c.put(home, keep)).catch(() => {}) }   // (12-26 K-810) 복사는 내어 주기 전에 — 뒤에 하면 이미 읽힌 것이라 늘 실패했음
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
