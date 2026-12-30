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
const VERSION = "26.1230.1 (2026-12-30)"
const CORE = ["assets/Adopt-DwIdxtIx.js","assets/AdoptReveal-tp32NGc0.js","assets/Adult-JHQlfv7g.js","assets/BackupBox-DIAO-Hxf.js","assets/BackupSheet-CVcGgZOA.js","assets/BeatToyGame-C9Y-n5H6.js","assets/BounceGame-Cqc-T0g_.js","assets/BreedArt-DqWV8E3o.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-CKyQ3JiD.js","assets/Care-3CZer9ex.js","assets/Care2Room-BLZQEXnS.js","assets/CareDev-CN-4qBR8.js","assets/CareScene-DB5U_aXn.js","assets/Closet-B9UTTz4O.js","assets/Collection-Dc4bEBiN.js","assets/ConceptSheet-DErWxEaj.js","assets/Confetti-CHpdw2U3.js","assets/CupFindGame-BVd536LA.js","assets/CupNoseGame-OVEc-fPQ.js","assets/Curling-BdfnrJal.js","assets/CurlingDev-DiyrrBx0.js","assets/DailyPay-D8UqZWWL.js","assets/DangCard-B-A_W-lK.js","assets/Decorate-BZ1Q12mR.js","assets/DiaryScreen-DOxN0bfc.js","assets/EduArt-BVtz149_.js","assets/EndDev-COZHwqQZ.js","assets/Ending-DBQ8JGNb.js","assets/FestGames-D9tdGKTx.js","assets/Festival-Gjoi2xfr.js","assets/FetchGame-Bdd2Wj-E.js","assets/FrameImg-DUqH0r1A.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-C2POmvJt.js","assets/HomeDog-DkL9NvjL.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-DoK8fDUu.js","assets/Joystick-bn907g6r.js","assets/LiveDog-BeXH_B0D.js","assets/Marbles-Di91RHKA.js","assets/MarblesDev-CpeyBqXZ.js","assets/Maze2-BsGKsHI9.js","assets/MergeScreen-Bm0USA2V.js","assets/Missions-B_ssoKta.js","assets/MotionClip-CNPNR1mc.js","assets/Motions-CAA2n6vm.js","assets/NailGame-3ElHIC4g.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-Cmrgha08.js","assets/Nose2Dev-COd8SgQJ.js","assets/OmniWearDev-EYTXjAyd.js","assets/OutingScreen-BvxlHcgC.js","assets/ParkOuting-bd0qCWk_.js","assets/ParkPhotoCard-DAleh3gh.js","assets/PeopleDev-B8ahfooh.js","assets/Pet-Dm7bPR8X.js","assets/PetInfo-C4WqwUmh.js","assets/PetSide-BqsPjRnK.js","assets/PetSpin360-DpVSeFUv.js","assets/PetTurn-dE8vPTRo.js","assets/Phrased-DmK_EyDG.js","assets/PlacardDev-DRD8fsUQ.js","assets/PlacePicker-EfxI4p_6.js","assets/PlayCommonDev-DMNzQG5e.js","assets/PlayEnd-CXuNvXRO.js","assets/PlayIntro-BBKRYytb.js","assets/PlayLevelPick-H61Y9t65.js","assets/PlayPause-BL3kwstM.js","assets/PlayReplay-BewPSPZn.js","assets/PlayResult-CQOuSJ6o.js","assets/PlaySheet-BT_zowZG.js","assets/PlayVsCard-C-TLB4hl.js","assets/PostureDog-D9TtqQZg.js","assets/PuzzleFull-CCr32EHW.js","assets/PuzzleScreen-CxhUdJkR.js","assets/Room-BGHzEW5b.js","assets/RoomCue-Ckn_jlI4.js","assets/RoomPhoto-CZgYMwpt.js","assets/Senior-TN7rihxn.js","assets/ShadePick-D6sAT2zl.js","assets/Shop-DYFHQ6R9.js","assets/StackGame-MH3BYO-a.js","assets/Stage-BzGcjT1e.js","assets/StageDev-D96PcOsD.js","assets/StageMap-CkQ46PIS.js","assets/StoryHqCal-Bjs1t5ov.js","assets/StoryHqStage-Pg9xAtv9.js","assets/T5Row-CkfN82Cb.js","assets/TalentStage-BnCCKy4f.js","assets/Talk-CtmJFxxX.js","assets/ToastDev-DBGI_EMe.js","assets/Train-WjtKdUsO.js","assets/Train5-JB5xHwme.js","assets/TrainClass-CMseb0GJ.js","assets/TrainGame-oaQV1kda.js","assets/TreatTrailGame-Fh2BDUCZ.js","assets/TrialDev-D_P8yLmf.js","assets/TripScreen-Cxh_8UVL.js","assets/TugDev-CZi7h_7R.js","assets/TugGame-BL-1Ij2S.js","assets/TugPlay-retPip2x.js","assets/Walk-7U5weIKw.js","assets/WalkDog-Ca-yK9Hn.js","assets/WarpLayer-YgcVQBo-.js","assets/WearDev-BTHgShch.js","assets/WearIcon-fmhSabl1.js","assets/WearWarpDev-ChGFGADE.js","assets/Witch-D_07zTS3.js","assets/WorkshopScreen-u5DKtSfn.js","assets/Yard-Bs84rVQ4.js","assets/Yard-CbtS_LSb.css","assets/ageSize-DGPJYnbT.js","assets/balls-Bm1MQVm3.js","assets/beach-sunset-BUiqbxTY.js","assets/beat-toy-CO_z8XO1.js","assets/bigbone-G02QWbVT.js","assets/boot-xLxBtG8c.js","assets/bounce-pose-nose-Bw_iePLf.js","assets/canvasStk-IPJg9SY4.js","assets/care2-B0LYmik6.js","assets/cast-BwZ5H2eZ.js","assets/clipFrames-CVT3UeoA.js","assets/compat-DbhSp1zk.js","assets/cost-DnHzGAt2.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-CghKe6vv.js","assets/daily-DuC182EF.js","assets/dangsta-peach-CZhsXffe.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-Cvhx-PgK.js","assets/eduLate-CYpnKNMR.js","assets/endingBg-CJ3eE9m1.js","assets/events-DyquTLL6.js","assets/family-lines-Di54cGdj.js","assets/fixed-step-D9UzBWxh.js","assets/frame-Da5IaBJo.js","assets/framePaint-CpKkWPZI.js","assets/fun-BGPZoCvl.js","assets/furn-sets-Br8bT6_y.js","assets/furn-ub_scale-CgB9V7wI.js","assets/furnKinds-Ck7n43K6.js","assets/furnName-BDk53zmo.js","assets/game-vMywDbvI.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-Dn8eHQHS.js","assets/hand-finger-CQlSwcaD.js","assets/harness-DUZ5OpJ_.js","assets/home-CeIsmSc8.js","assets/house-DfHZR-ab.js","assets/hub-css-a-C8xmnBRW.css","assets/hub-css-b-BzjCUEwH.css","assets/hubAttend-C1Rh1f6B.js","assets/hubParts-CV0TUfdl.js","assets/hubStoryScene-br75Ajo3.js","assets/index-K5KQ2tRY.js","assets/item-b_moves-DDSzBmIo.js","assets/k413Icons-xFNmAe8F.js","assets/later-ZVnvPkpv.js","assets/levelTable-Bvu8vwLc.js","assets/levels-DT3BCPVz.js","assets/life_vest-ZcwK-dDa.js","assets/lines-CBkyNdLP.js","assets/living-room-_eehgOON.js","assets/main-C-abfrIY.js","assets/main-vfaPGgpU.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-BBNkuXik.js","assets/maze2-TWfudCAO.css","assets/me-girl-teen-smile-ZqMCLtie.js","assets/meta-BGUcxE2v.js","assets/meta-DbNb3fmM.js","assets/park-photo-DhRnindU.js","assets/petLook-rXHd-IhO.js","assets/placard-BsgeeNzy.js","assets/places-D5ef-tuf.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-css-DBMMM-2P.css","assets/play-nose-cup-DqL25wGC.js","assets/play-records-DotmawFk.js","assets/play-ui-BkGXJVRa.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-B06dP0aW.js","assets/playArt-MaUchMhW.js","assets/playCss-DorO6FLi.js","assets/playDayGift-CBmc40em.js","assets/playSlots-nbkum2KT.js","assets/poseStep-Cl8Qd1wp.js","assets/probe-DJNhf7pE.js","assets/puppyArt-04gtxY6u.js","assets/puzzle-css-DenF4_-9.css","assets/reactArt-DLWeXZ-Y.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/roomGeo-IRS1WWvg.js","assets/run-tales-BiNBCD2B.js","assets/safeInsets-D4Nji9bX.js","assets/saveTools-CYiHDfXM.js","assets/scene2--N-iuB6a.js","assets/senior-dusk-room-DIKPxnV0.js","assets/shared-B7gkoeDF.js","assets/shuffle-CEfGs3Fs.js","assets/spin360-BLbyUFjU.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-CgvhL3ws.js","assets/stageFace-D_yArL69.js","assets/stickerArt-BRhufAWs.js","assets/store-DCO1YciP.js","assets/store-xka9U6IG.js","assets/story-firefly-B5l1F9Lq.js","assets/story-home-CXjt-ukT.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyAge-BD1qVx2x.js","assets/storyHqOn-DM1M3ocK.js","assets/storyScene-BozsqYso.js","assets/t5Scene-D2dAYoaT.js","assets/train5-DCrEACVO.js","assets/trainArt-CAb2Vky7.js","assets/trip-BtagS1mX.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-D08rP0ks.js","assets/turnVia-DLMJMdU8.js","assets/walk-DmrEhfva.js","assets/walkFrames-Dj3e85ep.js","assets/water_bowl-CIbymZZU.js","assets/world-map-fUskgZKS.js","assets/yard-yx_stocking-BZsboAHC.js"]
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
