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
const VERSION = "26.1229.1 (2026-12-29)"
const CORE = ["assets/Adopt-BQ0kt6Ly.js","assets/AdoptReveal-BWpWyalu.js","assets/Adult-4jHb8gNe.js","assets/BackupBox-DZvau6qP.js","assets/BackupSheet-BYC5gJSf.js","assets/BeatToyGame-CxIwYToO.js","assets/BounceGame-5P8Rpf7k.js","assets/BreedArt-MLOAyjyX.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-3DMPZO8X.js","assets/Care-CSJ-k9yH.js","assets/Care2Room-B2cuCcSt.js","assets/CareDev-D1OoPAME.js","assets/CareScene-C4JwTMAR.js","assets/Closet-CFUWOT6q.js","assets/Collection-CcOkFWVf.js","assets/ConceptSheet-D4rIfSpL.js","assets/Confetti-Ug_pr56v.js","assets/CupFindGame-Dyi7OGbl.js","assets/CupNoseGame-D9QS4Hpw.js","assets/Curling-CLeOMVj3.js","assets/CurlingDev-lCZNIMPE.js","assets/DailyPay-sueBtbTD.js","assets/DangCard-Di5sVU97.js","assets/Decorate-Bjl471m0.js","assets/DiaryScreen-BpX9HAiY.js","assets/EduArt-EGBJIDMm.js","assets/EndDev-DQePsX6b.js","assets/Ending-BSf1mTaJ.js","assets/FestGames-BztvEFWT.js","assets/Festival-XXYKTEbI.js","assets/FetchGame-CcL3y3kd.js","assets/FrameImg-onOhPH1j.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-DvTttWDa.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-Dx_lszPL.js","assets/Joystick-ha9-WUHM.js","assets/LiveDog-5pLoisLx.js","assets/Marbles-DKWcCEpp.js","assets/MarblesDev-CIK61WiP.js","assets/Maze2-DJbpUPc_.js","assets/MergeScreen-3RJU-E48.js","assets/Missions-DDT5nyuO.js","assets/MotionClip-D--IvYjl.js","assets/Motions-CK7Wfu4g.js","assets/NailGame-Cr5E3Mw7.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-dXgevPBX.js","assets/Nose2Dev-DBsutMP4.js","assets/OmniWearDev-C7C5F0GY.js","assets/OutingScreen-Dc2l1ZLc.js","assets/ParkOuting-D8iZlwp3.js","assets/ParkPhotoCard-DKa0xhqD.js","assets/PeopleDev-DcPm9dnA.js","assets/Pet-t1KxMWQ3.js","assets/PetInfo-DFSbc9XW.js","assets/PetSide-yfQC6T6c.js","assets/PetSpin360-Dtk7Xy3x.js","assets/PetTurn-CvhicjkP.js","assets/Phrased-BGWu83Jf.js","assets/PlacardDev-C5jOXyQM.js","assets/PlacePicker-CTQskN4J.js","assets/PlayCommonDev-CvcqvTfj.js","assets/PlayEnd-d5ZAmNZF.js","assets/PlayIntro-C1gScWIr.js","assets/PlayLevelPick-Bm863_Sc.js","assets/PlayPause-D6BN9gUd.js","assets/PlayReplay-_6rtVFOi.js","assets/PlayResult-D3wkVW5o.js","assets/PlaySheet-CbEWlzJd.js","assets/PlayVsCard-C1X5WQlS.js","assets/PostureDog-HURFqgnt.js","assets/PuzzleFull-LwjyQR76.js","assets/PuzzleScreen-G_TBsPeQ.js","assets/Room-C3sjYmMh.js","assets/RoomCue-P9rX0wr4.js","assets/RoomPhoto-Chsq7uSm.js","assets/Senior-BGbDpXQz.js","assets/ShadePick-CiNR0W6k.js","assets/Shop-BfOr_PZQ.js","assets/StackGame-CwDxz0-o.js","assets/Stage-dclolKZZ.js","assets/StageDev-CQwqSBpB.js","assets/StageMap-CesbPnNs.js","assets/StoryFull-CIGs0xYn.js","assets/StoryHqCal-h6HMoe1c.js","assets/StoryHqStage-Ch_zdxkc.js","assets/T5Row-BMCf9ns5.js","assets/TalentStage-OeWe6Cjg.js","assets/Talk-BLo_Gio3.js","assets/ToastDev-BOoG-Y7x.js","assets/Train-kVDQt5f3.js","assets/Train5-DlnVGfMF.js","assets/TrainClass-BbVgf6Ko.js","assets/TrainGame-Dl49ijGC.js","assets/TreatTrailGame-BCooFVjB.js","assets/TrialDev-B1_S2crd.js","assets/TripScreen-fOqE2czm.js","assets/TugDev-2cWDzPHE.js","assets/TugGame-CoKBAATz.js","assets/TugPlay-NslUUUuy.js","assets/Walk-CRPwmgCo.js","assets/WalkDog-JHmeE_3H.js","assets/WarpLayer-BUN70JQ6.js","assets/WearDev-BijNoNhf.js","assets/WearIcon-y-Kn0NQj.js","assets/WearWarpDev-D1BC1R9o.js","assets/Witch-1Uj1nyNg.js","assets/WorkshopScreen-DB5XAP5A.js","assets/Yard-CbtS_LSb.css","assets/Yard-D6Wip5CB.js","assets/ageSize-DGPJYnbT.js","assets/balls-_voAu_t1.js","assets/beach-sunset-BUiqbxTY.js","assets/beat-toy-CO_z8XO1.js","assets/bigbone-CfwwFIiN.js","assets/boot-DftPt4SV.js","assets/bounce-pose-nose-eqkI1zH9.js","assets/canvasStk-BS4_rdyV.js","assets/care2-DFQbaHnQ.js","assets/cast-Dc52Kve_.js","assets/clipFrames-BpW9iXSh.js","assets/compat-BztqkRKO.js","assets/cost-DPI0X8ay.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-BXESFoDS.js","assets/daily-DuC182EF.js","assets/dangsta-peach-CZhsXffe.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-Cvhx-PgK.js","assets/eduLate-CYpnKNMR.js","assets/endingBg-CDSBbaH1.js","assets/events-DyquTLL6.js","assets/family-lines-Di6RA8tE.js","assets/fixed-step-D9UzBWxh.js","assets/frame-DkBDaAjF.js","assets/framePaint-BOGTzHAC.js","assets/fun-BHwHPrHd.js","assets/furn-sets-Br8bT6_y.js","assets/furn-ub_scale-CgB9V7wI.js","assets/furnKinds-wTV6V1BL.js","assets/furnName-BDk53zmo.js","assets/game-B0WrDW1P.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-DBp7KI1u.js","assets/hand-finger-CQlSwcaD.js","assets/harness-DUZ5OpJ_.js","assets/home-CeIsmSc8.js","assets/house-DfHZR-ab.js","assets/hub-css-a-C8xmnBRW.css","assets/hub-css-b-CM1lwGwp.css","assets/hubAttend-unszPUBK.js","assets/hubParts-DzGfEru_.js","assets/hubStoryScene-BAIkvN0q.js","assets/index-3CQgX1oa.js","assets/item-b_moves-ekmaAxWM.js","assets/k413Icons-CeF3V185.js","assets/later-C1T5XX3v.js","assets/levelTable-BBYxjqqL.js","assets/levels-Dhsaqd_E.js","assets/life_vest-CBNL1NyH.js","assets/lines-Bc3p_x-C.js","assets/living-room-_eehgOON.js","assets/main-BwAg5gu2.css","assets/main-kA3HaRD5.js","assets/marble-0-D2nqcIps.js","assets/marbles-meta-Dp2210mh.js","assets/maze2-TWfudCAO.css","assets/me-girl-teen-smile-ZqMCLtie.js","assets/meta-C6ZY2Rwx.js","assets/meta-CBLkxdk1.js","assets/park-photo-DZxl1A-Q.js","assets/petLook-DQHKzGK0.js","assets/placard-BGmKYTcx.js","assets/places-D5ef-tuf.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-css-DBMMM-2P.css","assets/play-nose-cup-DqL25wGC.js","assets/play-records-DotmawFk.js","assets/play-ui-HZqQgAuc.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-B06dP0aW.js","assets/playArt-CWW84bAj.js","assets/playCss-DorO6FLi.js","assets/playDayGift-DQ42Q8NV.js","assets/playSlots-yd3UeuSY.js","assets/poseStep-ePdElT9M.js","assets/probe-DJNhf7pE.js","assets/puppyArt-CDs75qZt.js","assets/puzzle-css-g1Mwk5dQ.css","assets/reactArt-BQOEkj7u.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/roomGeo-DhCGJJnJ.js","assets/run-tales-BiNBCD2B.js","assets/safeInsets-D4Nji9bX.js","assets/saveTools-djvi_sEY.js","assets/scene2-TQwCvPyz.js","assets/senior-dusk-room-TGmMd_N_.js","assets/shared-DkWvv0Lz.js","assets/shuffle-CEfGs3Fs.js","assets/spin360-DUwDy9SB.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-BVm-UP7T.js","assets/stageFace-fSXdWiOH.js","assets/stickerArt-BRhufAWs.js","assets/store-BZKBygbK.js","assets/store-qwb7CWUP.js","assets/story-firefly-i0yHMeiK.js","assets/story-home-s0dwHwUW.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyAge-IMJVqAIp.js","assets/storyHqOn-DM1M3ocK.js","assets/storyScene-BozsqYso.js","assets/t5Scene-CbcLjrid.js","assets/train5-DcSc-Kjc.js","assets/trainArt-rUyDL9_m.js","assets/trip-C-CwAHOd.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-asAJ-NSI.js","assets/turnVia-DLMJMdU8.js","assets/walk-ByQHDHlI.js","assets/walkFrames-BVf8ClaU.js","assets/water_bowl-CIbymZZU.js","assets/world-map-fUskgZKS.js","assets/yard-yx_stocking-BZsboAHC.js"]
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
