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
const VERSION = "26.1227.3 (2026-12-27)"
const CORE = ["assets/Adopt-D1PeijFo.js","assets/AdoptReveal-Bd1xETw1.js","assets/Adult-CxIlLeW7.js","assets/BackupBox-BWGPc6ss.js","assets/BackupSheet-D3CPviOW.js","assets/BeatToyGame-DJnztlrB.js","assets/BounceGame-8Ybz8HxH.js","assets/BreedArt-CJ1XdgiX.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-42_FMPQ8.js","assets/Care-2M_Pp8Cr.js","assets/CareDev-DCY1IiY8.js","assets/Closet-CjG7E30t.js","assets/Collection-B8YvYsby.js","assets/ConceptSheet-BVy8xEnX.js","assets/Confetti-CP4xk1Oj.js","assets/CupFindGame-DXRSZiY_.js","assets/CupNoseGame-Zitv7jqW.js","assets/Curling-BV_P0Xir.js","assets/CurlingDev-MvHnG4fa.js","assets/DailyPay-C5YYnubb.js","assets/DangCard-DbAaGddW.js","assets/Decorate-DBvqu5D8.js","assets/DiaryScreen-D7fA2C3w.js","assets/EduArt-W22pFOoI.js","assets/EndDev-NSXr4uKs.js","assets/Ending-jWfbyacJ.js","assets/FestGames-4TvNMHdj.js","assets/Festival-DQBobrcP.js","assets/FetchGame-C8pHbaLA.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-JK-w-R5w.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-BG7fMelj.js","assets/Joystick-BuqRcC1w.js","assets/Marbles-U6tSFNk3.js","assets/MarblesDev-BoXzSbQK.js","assets/Maze2-DJGxrt_9.js","assets/MergeScreen-Cel6068m.js","assets/Missions-CjgHdM5V.js","assets/MotionClip-B5L0G7rR.js","assets/Motions-D2TRnx0q.js","assets/NailGame-DQsY7SE5.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-FYuu6iCz.js","assets/Nose2Dev-DhwouqsJ.js","assets/OmniWearDev-CYFAmpt-.js","assets/OutingScreen-Dno0BJ9B.js","assets/ParkOuting-0VaAuu-P.js","assets/ParkPhotoCard-kVXoV_9G.js","assets/People-CXW7w4cJ.js","assets/PeopleDev-DITULfxw.js","assets/Pet-DWZ_6-5p.js","assets/PetInfo-B2ZUJ97h.js","assets/PetSide-YSwoDTrP.js","assets/PetSpin360-CCIZwyK3.js","assets/PetTurn-Cb5zwdvU.js","assets/Phrased-SgqkHlhv.js","assets/PlacardDev-Bj6qviO-.js","assets/PlacePicker-DhAr508A.js","assets/PlayCommonDev-Cl4Yu8dC.js","assets/PlayEnd-BTP52jdm.js","assets/PlayIntro-tlREYDFW.js","assets/PlayLevelPick-Un-pdf78.js","assets/PlayPause-t2o76OIq.js","assets/PlayReplay-C6wnyYoX.js","assets/PlayResult-DDv1_Nlg.js","assets/PlaySheet-CR3eAyzE.js","assets/PlayVsCard-B4_33TGF.js","assets/PostureDog-CS4VB-HN.js","assets/PuzzleFull-kg5kgGHp.js","assets/PuzzleScreen-ekyvAFyq.js","assets/Room-Da0fYBWL.js","assets/RoomPhoto-BjWMSFL1.js","assets/Senior-D_SUrsYd.js","assets/ShadePick-BDhHxhJX.js","assets/Shop-ChIdIJDQ.js","assets/StackGame-BrJxaCe8.js","assets/Stage-BlFMROvN.js","assets/StageDev-Cdf4_Lyx.js","assets/StageMap-BA9inU6h.js","assets/StoryFull-GbeJ0GGE.js","assets/StoryHqCal-2ubcdC5u.js","assets/StoryHqStage-Bl0b9IHf.js","assets/T5Row-CvStDzky.js","assets/TalentStage-GNnJnakM.js","assets/Talk-DHtCPxYg.js","assets/ToastDev-mEj_uT6_.js","assets/Train-C-5YmXYN.js","assets/Train5-DwqPNSP7.js","assets/TrainClass-BhmPRASc.js","assets/TrainGame-CJh4oqKR.js","assets/TreatTrailGame-CryrPfEv.js","assets/TrialDev-DXz45TfR.js","assets/TripScreen-B2cd_ICl.js","assets/TugDev-Bn27Egjn.js","assets/TugGame-SpGthGzj.js","assets/TugPlay-CKjRYIkw.js","assets/Walk-Dz0F0Dfx.js","assets/WalkDog-DaGd55tw.js","assets/WarpLayer-BCe1xK5X.js","assets/WearDev-CZmM6jee.js","assets/WearIcon-DWfMRAM2.js","assets/WearWarpDev-D-Caustx.js","assets/Witch-jvqGrwTZ.js","assets/WorkshopScreen-BbVyGtHV.js","assets/Yard-Bp_yoCRh.css","assets/Yard-hYGI01ke.js","assets/ageSize-DGPJYnbT.js","assets/balls--px-H-Df.js","assets/beat-toy-CO_z8XO1.js","assets/boot-3ZS6vEc4.js","assets/bounce-pose-nose-7zhsaGvz.js","assets/canvasStk-DOhx7-hA.js","assets/compat-Bp8w2FDz.js","assets/cost-l26IoMk-.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-CzyV3r19.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-ZBmKV3e4.js","assets/dryer-BdmmNtBo.js","assets/events-BdsU9Ay9.js","assets/fixed-step-D9UzBWxh.js","assets/frame-QeZhdkD3.js","assets/fun-Cvzo0S8a.js","assets/furn-sets-BNOmx5fw.js","assets/furn-ub_scale-EIwxtRLr.js","assets/furnKinds-B6CtYnfG.js","assets/furnName-j6BI2ooD.js","assets/game-D7YOQ0_n.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-teen-front-lie-Blud868D.js","assets/hand-finger-CQlSwcaD.js","assets/harness-BCq9xpbq.js","assets/home-Bke9PuBp.js","assets/house-DfHZR-ab.js","assets/hub-css-abmaRN_d.css","assets/hubAttend-D4HfUwGV.js","assets/index-BRgUqVhy.js","assets/item-b_moves-D--okyoX.js","assets/later-DGbF_NEC.js","assets/levelTable-CYXl_hYt.js","assets/levels-DPrrbT6u.js","assets/lines-DR41K0E-.js","assets/main-Be8ZuZ14.js","assets/main-CH1bM17S.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-DIvx_SPp.js","assets/maze2-TWfudCAO.css","assets/meta-CwC4fcKP.js","assets/meta-DY58WguO.js","assets/motionArt-QfwPWfv2.js","assets/park-photo-C_p2ZMhN.js","assets/petLook-Cfbhy8c_.js","assets/placard-HGbjcAbf.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-DotmawFk.js","assets/play-swim-rest-golden-CTif_wUO.js","assets/play-ui-COmXGeWN.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-DlDTx_9D.js","assets/playArt-Cg0VgfjL.js","assets/playDayGift-Dwqwm2Ul.js","assets/playSlots-Bb9JoPb9.js","assets/probe-DJNhf7pE.js","assets/puppyArt-ByjAipnd.js","assets/puzzle-css-BuLC_CzI.css","assets/reactArt-C_a2vuCO.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-zI2SbuFz.js","assets/shared-CjDnPMgK.js","assets/spin360-Bam0Cfxz.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-BES5irA2.js","assets/stageFace-Dh6WEOnr.js","assets/stickerArt-BRhufAWs.js","assets/store-BmR0nknS.js","assets/story-firefly-Emx1pBKT.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyHq-BigyMsjq.js","assets/trainArt-CNW7LzZc.js","assets/trip-BZZfIeDW.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-DaXU6hzk.js","assets/walkFrames-DYfmbbFK.js","assets/water_bowl-CIbymZZU.js","assets/yard-yx_stocking-BIsBE9I0.js"]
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
