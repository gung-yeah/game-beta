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
const VERSION = "26.1228.2 (2026-12-28)"
const CORE = ["assets/Adopt-BkSh6MK_.js","assets/AdoptReveal-D8zRtJW6.js","assets/Adult-WRc9M8Q_.js","assets/BackupBox-hmpljzqD.js","assets/BackupSheet-DBM1HSiB.js","assets/BeatToyGame-lkO2e7Dc.js","assets/BounceGame-Bpb6h9aF.js","assets/BreedArt-DzoGX96f.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-CDgwhXqo.js","assets/Care-CIpeAHeT.js","assets/Care2Room-BtKbdqwV.js","assets/CareDev-DqVglodw.js","assets/CareScene-BH9Cj1de.js","assets/Closet-Bb5_Ybgs.js","assets/Collection-BCOM79UP.js","assets/ConceptSheet-CGyPtpVa.js","assets/Confetti-C8zY3tVm.js","assets/CupFindGame-DfgTez-o.js","assets/CupNoseGame-Buorv2ce.js","assets/Curling-B8jwys7s.js","assets/CurlingDev-BCjBMH4y.js","assets/DailyPay-DJefEzST.js","assets/DangCard-ChX2VRwC.js","assets/Decorate-21grkK2l.js","assets/DiaryScreen-CrHD9TiG.js","assets/EduArt-BwOZnQbq.js","assets/EndDev-CWpyR3-J.js","assets/Ending-B4v5B-Kq.js","assets/FestGames-CGtyLerx.js","assets/Festival-BsnpTjXu.js","assets/FetchGame-CJ3Ccdst.js","assets/FrameImg-DtmcRWYG.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-xKC6Nzg6.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-RS67smGB.js","assets/Joystick-B8tHWy8r.js","assets/LiveDog-DwTYMI-Y.js","assets/Marbles-a8_1mBky.js","assets/MarblesDev-BqLPpdVg.js","assets/Maze2-AYXeQ4CZ.js","assets/MergeScreen-DdOGvXV5.js","assets/Missions-BpoFUs8X.js","assets/MotionClip-gDwIZYrQ.js","assets/Motions-CMyD7Nsy.js","assets/NailGame-DIU_jgCF.js","assets/NewGameDev-CLXlAl2G.js","assets/NewGameDev-CWISCaBa.css","assets/Nose2Dev-CyWDCAxP.js","assets/OmniWearDev-DfJR8RY0.js","assets/OutingScreen-BRdvep0s.js","assets/ParkOuting-DtJ24d3x.js","assets/ParkPhotoCard-D83b4ze4.js","assets/PeopleDev-D05jAEbl.js","assets/Pet-DPl8AEar.js","assets/PetInfo-07r2svda.js","assets/PetSide-DQyrLJSD.js","assets/PetSpin360-Cr0luGq-.js","assets/PetTurn-D5nFNfE3.js","assets/Phrased-B4KmcDz2.js","assets/PlacardDev-67MmrZhD.js","assets/PlacePicker-CHzMh8u1.js","assets/PlayCommonDev-DdxC02oj.js","assets/PlayEnd-CQoMhlF_.js","assets/PlayIntro-Da4cAq5G.js","assets/PlayLevelPick-C0AqeGHf.js","assets/PlayPause-BjNxeTek.js","assets/PlayReplay-BA8lfJTI.js","assets/PlayResult-nvVr7_i7.js","assets/PlaySheet-ChGJBsy3.js","assets/PlayVsCard-Dix3QLkp.js","assets/PostureDog-BxKK0yWv.js","assets/PuzzleFull-BnU5Q1Yb.js","assets/PuzzleScreen-BLU26Kz0.js","assets/Room-BpvUXWG4.js","assets/RoomCue-DvnIwTp7.js","assets/RoomPhoto-DXc7X5RK.js","assets/Senior-BvpBSTRt.js","assets/ShadePick-x-WI2QNc.js","assets/Shop-CPokajwt.js","assets/StackGame-CMmkNjx7.js","assets/Stage-VzZeAn7Z.js","assets/StageDev-DuODuhLc.js","assets/StageMap-BJhIdRfC.js","assets/StoryFull-C0qv-ZVb.js","assets/StoryHqCal-CX5BbjQV.js","assets/StoryHqStage-CH4JF--4.js","assets/T5Row-D6hazfBA.js","assets/TalentStage-Cd7vdIRt.js","assets/Talk-Gs_4SQgd.js","assets/ToastDev-CEAfvja2.js","assets/Train-BmVyc41_.js","assets/Train5-CGP2yXcO.js","assets/TrainClass-CIW1Hms6.js","assets/TrainGame-HB6EmV0R.js","assets/TreatTrailGame-t4QRyH4c.js","assets/TrialDev-BCTMcPGu.js","assets/TripScreen-Bu5uxu6Q.js","assets/TugDev-B8UKmU8P.js","assets/TugGame-Ab2lNF0l.js","assets/TugPlay-Y_SJGrp1.js","assets/Walk-z7bcXC6G.js","assets/WalkDog-DT9S7-_r.js","assets/WarpLayer-CC80FfOf.js","assets/WearDev-C9MWzOc7.js","assets/WearIcon-qP4Xvt3e.js","assets/WearWarpDev-0m-bgMSy.js","assets/Witch-FeULq3W_.js","assets/WorkshopScreen-BVesHacG.js","assets/Yard-COEdFtCo.js","assets/Yard-CbtS_LSb.css","assets/ageSize-DGPJYnbT.js","assets/balls-C5GChWHi.js","assets/beach-sunset-BUiqbxTY.js","assets/beat-toy-CO_z8XO1.js","assets/bigbone-DF9tgH8H.js","assets/boot-D_jWzoQR.js","assets/bounce-pose-nose-Csphswh6.js","assets/canvasStk-DVcjZl6Q.js","assets/care2-DF2YiyCH.js","assets/clipFrames-BURTfrzE.js","assets/compat-DNjF1O5u.js","assets/cost-upLVvLQS.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-Bqiyftf4.js","assets/daily-DuC182EF.js","assets/dangsta-peach-CZhsXffe.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-Bcv9XdhE.js","assets/eduLate-CYpnKNMR.js","assets/endingBg-WAYwu96A.js","assets/events-AMoZ69rs.js","assets/family-lines-BAfb_eCf.js","assets/fixed-step-D9UzBWxh.js","assets/frame-hT6esPyY.js","assets/framePaint-ByqoyuUc.js","assets/fun-DQ9dge9d.js","assets/furn-sets-Br8bT6_y.js","assets/furn-ub_scale-CgB9V7wI.js","assets/furnKinds-CChuzSpC.js","assets/furnName-BDk53zmo.js","assets/game-BrJ85TH8.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-RM25a1cm.js","assets/hand-finger-CQlSwcaD.js","assets/harness-DUZ5OpJ_.js","assets/home-CxiV3y76.js","assets/house-DfHZR-ab.js","assets/hub-css-a-C8xmnBRW.css","assets/hub-css-b-C4lJurB9.css","assets/hubAttend-Ag0vbqUN.js","assets/hubParts-CdgvIAKV.js","assets/hubStoryScene-Dy87sACt.js","assets/index-CLYq1TX0.js","assets/item-b_moves-D--okyoX.js","assets/k413Icons-k81QRHVY.js","assets/later-6-bKyx4l.js","assets/levelTable-DJf3il2E.js","assets/levels-DSIgtPuL.js","assets/life_vest-CBNL1NyH.js","assets/lines-Drx7hVQe.js","assets/living-room-_eehgOON.js","assets/main-Ddu3bqM4.js","assets/main-P4nTLqzD.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-tSZ5nHuP.js","assets/maze2-TWfudCAO.css","assets/me-girl-teen-smile-CJDpT1JK.js","assets/meta-Cwj5_uKO.js","assets/meta-D34Rra6n.js","assets/park-photo-DGCwyIuj.js","assets/petLook-C6PZ4paR.js","assets/placard-DtOub18E.js","assets/places-D5ef-tuf.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-css-F7dD322l.css","assets/play-nose-cup-DqL25wGC.js","assets/play-records-DotmawFk.js","assets/play-ui-DnuEzQm-.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-DHdeV9BE.js","assets/playArt-BfgrwFuV.js","assets/playCss-DorO6FLi.js","assets/playDayGift-DCMhV7lT.js","assets/playSlots-e25LYO2x.js","assets/poseStep-B-ginTut.js","assets/probe-DJNhf7pE.js","assets/puppyArt-DErnCxmh.js","assets/puzzle-css-g1Mwk5dQ.css","assets/reactArt-BArFQfGi.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/roomGeo-BjIQbB2B.js","assets/run-tales-7IB67rak.js","assets/safeInsets-D4Nji9bX.js","assets/saveTools-CBg30IYt.js","assets/scene2-CdZEXad5.js","assets/senior-dusk-room-TGmMd_N_.js","assets/shared-Bw2vqOHn.js","assets/shuffle-CEfGs3Fs.js","assets/spin360-Bz3DrqGy.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-yi1W6AK1.js","assets/stageFace-DCJkVQk3.js","assets/stickerArt-BRhufAWs.js","assets/store-DcU4kkCF.js","assets/store-crJdnwXp.js","assets/story-firefly-DfuqGIci.js","assets/story-home-CHcjO8Qv.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyAge-DKWqHQ4U.js","assets/storyHqOn-DM1M3ocK.js","assets/storyScene-BozsqYso.js","assets/t5Scene-DCreiWv3.js","assets/train5-oJtMEwYB.js","assets/trainArt-B3ToH-bN.js","assets/trip-B3rCGSyg.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-DfeNx4mf.js","assets/turnVia-DLMJMdU8.js","assets/walk-BJvJ8hG9.js","assets/walkFrames-Cb4roDe2.js","assets/water_bowl-CIbymZZU.js","assets/world-map-fUskgZKS.js","assets/yard-yx_stocking-Dq4b0KHJ.js"]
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
