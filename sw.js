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
const VERSION = "26.1231.1 (2026-12-31)"
const CORE = ["assets/Adopt-Baekm2DV.js","assets/AdoptReveal-DnBN5m7J.js","assets/Adult-BzEZ4Cz6.js","assets/BackupBox-DBgK3wYX.js","assets/BackupSheet-B_AygKUg.js","assets/BeatToyGame-Dfb1unhr.js","assets/BounceGame-CtUix5si.js","assets/BreedArt-CI8eiB4d.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-BNq8omgt.js","assets/Care-CCMDIbte.js","assets/Care2Room-BZ01Wsmd.js","assets/CareDev-DVu8tOA4.js","assets/CareScene-BFWLlLQA.js","assets/Closet-D3LzXAhZ.js","assets/Collection-E0l9S5ry.js","assets/ConceptSheet-C9gMyQzY.js","assets/Confetti-QLebvaHd.js","assets/CupFindGame-D_c-rd7L.js","assets/CupNoseGame-D4uigyZR.js","assets/Curling-BScq9bxj.js","assets/CurlingDev-GJfPU4Tp.js","assets/DailyPay-DruVGPGm.js","assets/DangCard-C9opN4YO.js","assets/Decorate-DliZlAXX.js","assets/DiaryScreen-CM1w0YWN.js","assets/EduArt-BH6hmrz1.js","assets/EndDev-BEMK9NE1.js","assets/Ending-B5Y6D5cN.js","assets/FestGames-CxfhCJs_.js","assets/Festival--UOMQRch.js","assets/FetchGame-BOYi15p9.js","assets/FrameImg-h5UWqqtx.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-BVYDdQPC.js","assets/HomeDog-D3FDiQiV.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-C1eWy5Yt.js","assets/Joystick-ChNic6KE.js","assets/LiveDog-o26FnqaQ.js","assets/Marbles-C5X3jmJC.js","assets/MarblesDev-XIYia3ru.js","assets/Maze2-BYRgiIU2.js","assets/MergeScreen-C8waRi8h.js","assets/Missions-DZupf6bQ.js","assets/MotionClip-BRpKqmMg.js","assets/Motions-CQfC21bF.js","assets/NailGame-Dkx7QR_g.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-DH2ZI3HR.js","assets/Nose2Dev-pRzA6LLG.js","assets/OmniWearDev-Dd6Pr5z8.js","assets/OutingScreen-BCTjsavP.js","assets/ParkOuting-6HUTdbOY.js","assets/ParkPhotoCard-BOOyBcab.js","assets/PeopleDev-Chp01giu.js","assets/Pet-CaQqvsb7.js","assets/PetInfo-B15t7Cyd.js","assets/PetSide-BN6HRzzD.js","assets/PetSpin360-kBj99NT4.js","assets/PetTurn-CewnFNEr.js","assets/Phrased-CRtqjWI8.js","assets/PlacardDev-CBHBWan4.js","assets/PlacePicker-DEGe9wN9.js","assets/PlayCommonDev-DXKpGZxK.js","assets/PlayEnd-CAWuod5K.js","assets/PlayIntro--W4illFH.js","assets/PlayLevelPick-neKaTr8o.js","assets/PlayPause-BftyH7d7.js","assets/PlayReplay-Btj2Qm4M.js","assets/PlayResult-D7olepGr.js","assets/PlaySheet-CbTWFxZp.js","assets/PlayVsCard-Bzz05R2C.js","assets/PostureDog-lqc7YBqE.js","assets/PuzzleFull-DOTDc_Ep.js","assets/PuzzleScreen-B9S2FBvx.js","assets/Room-B5fRCALT.js","assets/RoomCue-C6WuICGv.js","assets/RoomPhoto-BoUlhBJk.js","assets/Senior-C4W_ntw5.js","assets/ShadePick-cQw1pB_9.js","assets/Shop-DVrcjxJK.js","assets/StackGame-HiPYxcya.js","assets/Stage-BkgsBoI2.js","assets/StageDev-KsA_8p4c.js","assets/StageMap-DBqlSb-m.js","assets/StoryHqCal-CujARnKM.js","assets/StoryHqStage-B9jc7bne.js","assets/T5Row-C7W7NFSH.js","assets/TalentStage-CciLw6jS.js","assets/Talk-aOYXolPx.js","assets/ToastDev-OFkx-Ilz.js","assets/Train-0k9nasiS.js","assets/Train5-B3KBIt0T.js","assets/TrainClass-qCtLlhur.js","assets/TrainGame-CU9tVb16.js","assets/TreatTrailGame-BKf1Zxgv.js","assets/TrialDev-H67dxeHv.js","assets/TripScreen-XHA5qI5r.js","assets/TugDev-BhgD2jPB.js","assets/TugGame-Xi-4t4LD.js","assets/TugPlay-BFqSwOO3.js","assets/Walk-rslW87n6.js","assets/WalkDog-DY_B0Qdy.js","assets/WarpLayer-DWyGaptk.js","assets/WearDev-FtpgCP6G.js","assets/WearIcon-DUXApckP.js","assets/WearWarpDev-Wx3TQIVp.js","assets/Witch-C-qpgUeJ.js","assets/WorkshopScreen-D5JxdpIz.js","assets/Yard-CbtS_LSb.css","assets/Yard-DZeAMAGz.js","assets/ageSize-DGPJYnbT.js","assets/balls-CAD-YN5C.js","assets/beach-sunset-BUiqbxTY.js","assets/beat-toy-CO_z8XO1.js","assets/bigbone-CxC4ta2v.js","assets/boot-9RT2Q8a4.js","assets/bounce-pose-nose-XPOOcUap.js","assets/canvasStk-DP_4NDjy.js","assets/care2-CRaHNrw9.js","assets/cast-6nPJKyPo.js","assets/clipFrames-DSptlqm1.js","assets/compat-B7OhDFTb.js","assets/cost-CnZC86Pl.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-CITigksX.js","assets/daily-DuC182EF.js","assets/dangsta-peach-CZhsXffe.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-Cvhx-PgK.js","assets/eduLate-CYpnKNMR.js","assets/endingBg-JEiT2AZa.js","assets/events-C-BEwcbu.js","assets/family-lines-BAqtNved.js","assets/fixed-step-D9UzBWxh.js","assets/frame-DNaRlU4P.js","assets/framePaint-DDOp-sqt.js","assets/fun-BNW1SxX4.js","assets/furn-sets-Br8bT6_y.js","assets/furn-ub_scale-CgB9V7wI.js","assets/furnKinds-DPQOr7W5.js","assets/furnName-BDk53zmo.js","assets/game-2f_BWQd1.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-BmP-99pu.js","assets/hand-finger-CQlSwcaD.js","assets/harness-DUZ5OpJ_.js","assets/home-CeIsmSc8.js","assets/house-DfHZR-ab.js","assets/hub-css-a-C8xmnBRW.css","assets/hub-css-b-e4_Ops7l.css","assets/hubAttend-B6Oh8DRZ.js","assets/hubParts-BmvGLZlZ.js","assets/hubStoryScene-D0aQc6gb.js","assets/index-DHaz65j-.js","assets/item-b_moves-DDSzBmIo.js","assets/k413Icons-DeQJ0Wu-.js","assets/later-Bk8YiXgu.js","assets/levelTable-LYiYaWJK.js","assets/levels-B66Fef8O.js","assets/life_vest-ZcwK-dDa.js","assets/lines-DewFIDWf.js","assets/living-room-_eehgOON.js","assets/main-C9d0WMeR.js","assets/main-DvmI3ZLZ.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta--vXyebb7.js","assets/maze2-TWfudCAO.css","assets/me-girl-teen-smile-ZqMCLtie.js","assets/meta-B_ast_wK.js","assets/meta-DiyQpXEQ.js","assets/park-photo-C9XBji49.js","assets/petLook-xUFUsWiD.js","assets/placard-4GsObjw_.js","assets/places-D5ef-tuf.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-css-DBMMM-2P.css","assets/play-nose-cup-DqL25wGC.js","assets/play-records-DotmawFk.js","assets/play-ui-Cz8RMOX7.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-B06dP0aW.js","assets/playArt-70R5XeKT.js","assets/playCss-DorO6FLi.js","assets/playDayGift-1RWhr3hp.js","assets/playSlots-D6HU6HM0.js","assets/poseStep-Behd0uyr.js","assets/probe-DJNhf7pE.js","assets/puppyArt-DPSP-02v.js","assets/puzzle-css-BBpN5sWP.css","assets/reactArt-D8-pre8R.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/roomGeo-fIL8m2lZ.js","assets/run-tales-BiNBCD2B.js","assets/safeInsets-D4Nji9bX.js","assets/saveTools-CnQtImsz.js","assets/scene2-65xGZbRX.js","assets/senior-dusk-room-DIKPxnV0.js","assets/shared-D2MklBDT.js","assets/shuffle-CEfGs3Fs.js","assets/spin360-C6dY-01a.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-CnE4RP7m.js","assets/stageFace-BjwP1icF.js","assets/stickerArt-BRhufAWs.js","assets/store-BdO2qtdU.js","assets/store-CMjXUcOH.js","assets/story-firefly-B9nPGn1n.js","assets/story-home-DRpwud7e.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyAge-DkS2Fm7T.js","assets/storyHqOn-DM1M3ocK.js","assets/storyScene-BozsqYso.js","assets/t5Scene-_8ghL_b7.js","assets/train5-BdaBpF3A.js","assets/trainArt-BXXdBpLR.js","assets/trip-BQV_3St5.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-gTFYpJ1K.js","assets/turnVia-DLMJMdU8.js","assets/walk-Cq6M1g2J.js","assets/walkFrames-BVwbPpyS.js","assets/water_bowl-CIbymZZU.js","assets/world-map-fUskgZKS.js","assets/yard-yx_stocking-BZsboAHC.js"]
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
