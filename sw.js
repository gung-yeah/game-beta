/* global self, caches, fetch, Request, URL, setTimeout, clearTimeout, __GL_VERSION__, __GL_CORE__ */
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
const VERSION = "26.1228.3 (2026-12-28)"
const CORE = ["assets/Adopt-EafBdP6D.js","assets/AdoptReveal-ImQh5wGk.js","assets/Adult-BIMg98Hg.js","assets/BackupBox-BwBsxy45.js","assets/BackupSheet-CjtM3WG-.js","assets/BeatToyGame-DGTt1Up7.js","assets/BounceGame-BqL8sd8c.js","assets/BreedArt-CNBlMsVO.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-yoxIh2HJ.js","assets/Care-BwOmYHbs.js","assets/Care2Room-nGLPk2ZR.js","assets/CareDev-BqzVgrIe.js","assets/CareScene-B7R9TQSz.js","assets/Closet-D2wyPIOd.js","assets/Collection-CWTSkerA.js","assets/ConceptSheet-B_3LAviC.js","assets/Confetti-CsFkDtPM.js","assets/CupFindGame-CuuwwfBf.js","assets/CupNoseGame-mSuW7vsK.js","assets/Curling-Dp7AkzH6.js","assets/CurlingDev-BXr_A3OQ.js","assets/DailyPay-trgkdQXq.js","assets/DangCard-CqgbVJim.js","assets/Decorate-sPjIXAg_.js","assets/DiaryScreen-3Vtek7oS.js","assets/EduArt-DMPnj9U9.js","assets/EndDev-Cr1GeSGs.js","assets/Ending-CVjrPpaO.js","assets/FestGames-CWP2KwVz.js","assets/Festival-CujZWO8C.js","assets/FetchGame-5z-NOV7y.js","assets/FrameImg-BPUWsuMp.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-DLpQsMXN.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-C4zlyFxA.js","assets/Joystick-DOO4gHJd.js","assets/LiveDog-BuSNRR_L.js","assets/Marbles-DG4JwvJE.js","assets/MarblesDev-CvHafhmg.js","assets/Maze2-CYzjLna6.js","assets/MergeScreen-CqxaoWBr.js","assets/Missions-5BBt9Pk9.js","assets/MotionClip-BZrQsxA_.js","assets/Motions-1TCDyKnf.js","assets/NailGame-DtP0_qea.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-DCtn3jtE.js","assets/Nose2Dev-CY9p_85B.js","assets/OmniWearDev-DHDOjapx.js","assets/OutingScreen-DlngTIvo.js","assets/ParkOuting-BoluXFQ-.js","assets/ParkPhotoCard-BWNV1_Kl.js","assets/PeopleDev-CRVbvYO9.js","assets/Pet-CpL0TpuV.js","assets/PetInfo-DIgWjKJA.js","assets/PetSide-DnPIqvm8.js","assets/PetSpin360-BXfR23Zn.js","assets/PetTurn-BMxu_-44.js","assets/Phrased-C7DF22So.js","assets/PlacardDev-DF1MfYAA.js","assets/PlacePicker-z7jg33gH.js","assets/PlayCommonDev-C5fOVh73.js","assets/PlayEnd-DRLyYlVf.js","assets/PlayIntro-DIQtTU1B.js","assets/PlayLevelPick-BrAlv5sk.js","assets/PlayPause-6wNeL4dA.js","assets/PlayReplay-CWgVaoeI.js","assets/PlayResult-Dj63qw-Z.js","assets/PlaySheet-TvA7VosO.js","assets/PlayVsCard-BJzRE3LO.js","assets/PostureDog-BoWlQ9IV.js","assets/PuzzleFull-CG5Ns0VS.js","assets/PuzzleScreen-BH1HTHh0.js","assets/Room-kczD-AsK.js","assets/RoomCue-D3CNzg7H.js","assets/RoomPhoto-CwqYEK5c.js","assets/Senior-BVIZWDcp.js","assets/ShadePick-ByCK-_5i.js","assets/Shop-CHVdWNb_.js","assets/StackGame-CkOrSQlt.js","assets/Stage-BmFsW8eF.js","assets/StageDev-BuYq5AVf.js","assets/StageMap-GN_C_gne.js","assets/StoryFull-CjDTwGFB.js","assets/StoryHqCal-SGxXuNO3.js","assets/StoryHqStage-iR35Bpdt.js","assets/T5Row-NewzrR_k.js","assets/TalentStage-SLEGl8Pk.js","assets/Talk-BFBpByfU.js","assets/ToastDev-BkAidFl9.js","assets/Train-CpRLTDJQ.js","assets/Train5-qZWXKJcw.js","assets/TrainClass-DctByCt9.js","assets/TrainGame-kS7yj1mS.js","assets/TreatTrailGame-ClMtP5kl.js","assets/TrialDev-cGe-ZJge.js","assets/TripScreen-DP1fT0y7.js","assets/TugDev-C3DykmJH.js","assets/TugGame-x62ev-DQ.js","assets/TugPlay-GjM1wTcX.js","assets/Walk-DpHfmJ9t.js","assets/WalkDog-aiL1puUo.js","assets/WarpLayer-Dqg-EC0b.js","assets/WearDev-CFeNrxjk.js","assets/WearIcon-Bq1ZxFlh.js","assets/WearWarpDev-DEzBTMhV.js","assets/Witch-C9fT1VzC.js","assets/WorkshopScreen-DGY2imX9.js","assets/Yard-BIeDQUxQ.js","assets/Yard-CbtS_LSb.css","assets/ageSize-DGPJYnbT.js","assets/balls-Dj7H5iQn.js","assets/beach-sunset-BUiqbxTY.js","assets/beat-toy-CO_z8XO1.js","assets/bigbone-BIdJsr9L.js","assets/boot-BfJHkQwN.js","assets/bounce-pose-nose-qnjuaROb.js","assets/canvasStk-DekKTyNY.js","assets/care2-lTss_Ne9.js","assets/clipFrames-CdgNfAs-.js","assets/compat-CN74yTus.js","assets/cost-B_hwmfn-.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-BsXyhlPK.js","assets/daily-DuC182EF.js","assets/dangsta-peach-CZhsXffe.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-Cvhx-PgK.js","assets/eduLate-CYpnKNMR.js","assets/endingBg-B1qQWde3.js","assets/events-BknxyP6Q.js","assets/family-lines-1QPRaIqc.js","assets/fixed-step-D9UzBWxh.js","assets/frame-BXLRi3Aj.js","assets/framePaint-CS0eWwuL.js","assets/fun-BhjcPUcT.js","assets/furn-sets-Br8bT6_y.js","assets/furn-ub_scale-CgB9V7wI.js","assets/furnKinds-DIZrjHdV.js","assets/furnName-BDk53zmo.js","assets/game-RlYx2aMA.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-C56TNZTs.js","assets/hand-finger-CQlSwcaD.js","assets/harness-DUZ5OpJ_.js","assets/home-CeIsmSc8.js","assets/house-DfHZR-ab.js","assets/hub-css-a-C8xmnBRW.css","assets/hub-css-b-DLYsIlxa.css","assets/hubAttend-DxR1LmQO.js","assets/hubParts-BVJsXiUJ.js","assets/hubStoryScene-Cn85V0h5.js","assets/index-CPs3rkZi.js","assets/item-b_moves-ekmaAxWM.js","assets/k413Icons-5WPqSePj.js","assets/later-SmSzXAx2.js","assets/levelTable-D5_dTohH.js","assets/levels-nt-wsNOk.js","assets/life_vest-CBNL1NyH.js","assets/lines-DbPvNMPj.js","assets/living-room-_eehgOON.js","assets/main-BeL7fCam.js","assets/main-D-O2ABJ0.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-Dm6NWu7Q.js","assets/maze2-TWfudCAO.css","assets/me-girl-teen-smile-CJDpT1JK.js","assets/meta-C7cP8RLZ.js","assets/meta-CWbn1SPP.js","assets/park-photo-Cr3VW0Ri.js","assets/petLook-BOgUy97m.js","assets/placard-BVgeSkFJ.js","assets/places-D5ef-tuf.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-css-f8hy0bW9.css","assets/play-nose-cup-DqL25wGC.js","assets/play-records-DotmawFk.js","assets/play-ui-rMTQ3CgX.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-BCm2fpCJ.js","assets/playArt-EaxGMOiG.js","assets/playCss-DorO6FLi.js","assets/playDayGift-C-SmguPX.js","assets/playSlots-BiBt4dn7.js","assets/poseStep-Ca2_ruvg.js","assets/probe-DJNhf7pE.js","assets/puppyArt-06SLr9FJ.js","assets/puzzle-css-g1Mwk5dQ.css","assets/reactArt-BH0KhGHc.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/roomGeo-O8axUjsc.js","assets/run-tales-BiNBCD2B.js","assets/safeInsets-D4Nji9bX.js","assets/saveTools-r6IjOQcV.js","assets/scene2-wUXfqX7p.js","assets/senior-dusk-room-TGmMd_N_.js","assets/shared-C1Ax-3lR.js","assets/shuffle-CEfGs3Fs.js","assets/spin360-BShQUCAt.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-C-PDV9UN.js","assets/stageFace-D0mh_x0J.js","assets/stickerArt-BRhufAWs.js","assets/store-BjdDPBUc.js","assets/store-Dp4O8Cp9.js","assets/story-firefly-C43i2JZR.js","assets/story-home-R_abhtYn.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyAge-D4-ud0AP.js","assets/storyHqOn-DM1M3ocK.js","assets/storyScene-BozsqYso.js","assets/t5Scene-NDPoy3RZ.js","assets/train5-B0lEN2_r.js","assets/trainArt-BPc8yj9g.js","assets/trip-Pj47ksIP.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-CkyvdbYa.js","assets/turnVia-DLMJMdU8.js","assets/walk-CJtqedVi.js","assets/walkFrames-DdYkNXxt.js","assets/water_bowl-CIbymZZU.js","assets/world-map-fUskgZKS.js","assets/yard-yx_stocking-BZsboAHC.js"]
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

/** 게임 첫 문서: 늘 인터넷에서 새로 확인 → 안 되면 저장해 둔 것
 *  (12-27 K-878) 답이 없는 것(지하철처럼 연결만 잡힌 채 멈춤)도 「안 됨」으로 — 전: 저장해 둔 것이 다 있는데도 흰 화면이 끝없이 이어졌음(재현: scripts/k878-boot.mjs doc-hang) · 서버 오류(5xx)도 같음
 *  늦게 온 새 문서는 저장하지 않음(새 문서가 가리키는 파일은 아직 저장 전이라, 그대로 끊기면 못 열게 됨) → 다음에 열 때 새로 확인 */
const PAGE_WAIT_MS = 5000
async function page(req) {
  const kept = async () => (await caches.open(PAGE)).match(home)
  let late = false
  const net = (async () => {
    const r = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }))
    if (!late && okToKeep(r)) { const keep = r.clone(); caches.open(PAGE).then((c) => c.put(home, keep)).catch(() => {}) }   // (12-26 K-810) 복사는 내어 주기 전에 — 뒤에 하면 이미 읽힌 것이라 늘 실패했음
    return r
  })()
  let timer
  try {
    const r = await Promise.race([net, new Promise((ok) => { timer = setTimeout(ok, PAGE_WAIT_MS) })])
    if (r && r.status < 500) return r
    const hit = await kept()
    if (hit) { late = true; return hit }
    return await net   // 저장해 둔 것이 없으면(처음 온 휴대폰) 예전처럼 끝까지 기다림
  } catch (err) {
    const hit = await kept()
    if (hit) return hit
    throw err
  } finally { clearTimeout(timer) }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || req.headers.has('range')) return
  const u = new URL(req.url)
  if (!inScope(u)) return
  const p = rel(u)
  if (req.mode === 'navigate') {
    if (p === '' || p === 'index.html') {
      const r = page(req)
      e.respondWith(r)
      // (12-28 K-868) 첫 문서를 건넨 뒤 3초는 자리를 지킨다 — 새 서비스 워커가 기다리다가 「다시 열기」 바로 그 순간에 넘겨받으면
      // 건네던 첫 문서가 사라져 다시 열기가 끝없이 돌기만 했음(옛 화면은 그대로 떠 있음 · 40번에 1번쯤)
      e.waitUntil(r.then(() => new Promise((ok) => setTimeout(ok, 3000)), () => {}))
    }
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
