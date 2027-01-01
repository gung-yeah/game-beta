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
const VERSION = "27.102.1 (2027-01-02)"
const CORE = ["assets/Adopt-DlJuB-ZX.js","assets/AdoptReveal-wzGlYk_o.js","assets/Adult-C2ivWqHQ.js","assets/BackupBox-CIVADkHx.js","assets/BackupSheet-JWVeeDf-.js","assets/BeatToyGame-ixLGi8Mp.js","assets/BounceGame-DafBaH2M.js","assets/BreedArt-MAimI1xn.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-BytvTGCy.js","assets/Care-ClOT53T6.js","assets/Care2Room-BgH8DCFO.js","assets/CareDev-C2kKiB4Q.js","assets/CareScene-Cap_xNUE.js","assets/Closet-BHylOECi.js","assets/Collection-csSVoj39.js","assets/ConceptSheet-BaVLNNSr.js","assets/Confetti-BKA1hK4h.js","assets/CupFindGame-D5UA_3BI.js","assets/CupNoseGame-C1QhHVeR.js","assets/Curling-DTL8S6e1.js","assets/CurlingDev-D6jg4Krg.js","assets/DailyPay-CcmsMfy-.js","assets/DangCard-CDW2X2NC.js","assets/Decorate-BH5T1win.js","assets/DiaryScreen-CBID7TtQ.js","assets/EduArt-MRk2jO52.js","assets/EndDev-v0OHR8ij.js","assets/Ending-DikVFA-1.js","assets/FestGames-kXHIBgfu.js","assets/Festival-B-9n6k1-.js","assets/FetchGame-BlWCgfI9.js","assets/FrameImg-D_UNl7Rm.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-C-n9WQPT.js","assets/HomeDog-YfRyF4ei.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-fJ6XR9YA.js","assets/Joystick-gNsThwm6.js","assets/LiveDog-BT0cEN6b.js","assets/Marbles-DX3OlyFF.js","assets/MarblesDev-LMGZFA-i.js","assets/Maze2-DLJR2iBQ.js","assets/MergeScreen-pV-Zey1l.js","assets/Missions-BjE3nS7h.js","assets/MotionClip-CtocF81V.js","assets/Motions-CjJYloSp.js","assets/NailGame-Ccct7t_h.js","assets/NewGameDev-3jrFv5ms.js","assets/NewGameDev-CWISCaBa.css","assets/Nose2Dev-DmUSWU4B.js","assets/OmniWearDev-CThkfv-e.js","assets/OutingScreen-BdjFmKAR.js","assets/ParkOuting-BWIm7Eyu.js","assets/ParkPhotoCard-BAyDCwuE.js","assets/PeopleDev-CWYACEl7.js","assets/Pet-WpDL9dV-.js","assets/PetInfo-B-cyyydH.js","assets/PetSide-DhyNlAo9.js","assets/PetSpin360-C_bQrobO.js","assets/PetTurn-Bb0iv36q.js","assets/Phrased-8Y6QuS54.js","assets/PlacardDev-CUhZvsip.js","assets/PlacePicker-tbR6uqyR.js","assets/PlayCommonDev-B4iMtA2b.js","assets/PlayEnd-Cw5_HqBM.js","assets/PlayIntro-DYZZjTTA.js","assets/PlayLevelPick-WX9esKYe.js","assets/PlayPause-CIcviDUH.js","assets/PlayReplay-BbKguecV.js","assets/PlayResult-C0IoSqAF.js","assets/PlaySheet-CSAJo_KF.js","assets/PlayVsCard-CWOyi9hY.js","assets/PostureDog-_pFVvo0S.js","assets/PuzzleFull-C7UwBwNG.js","assets/PuzzleScreen-anuZvx9q.js","assets/Room-DtAe4qLq.js","assets/RoomCue-Cmz9Go1c.js","assets/RoomPhoto-DC0eGXnw.js","assets/Senior-OGt6Aafj.js","assets/ShadePick-D7UFusOn.js","assets/Shop-DWX56YEE.js","assets/StackGame-DhgQeiL2.js","assets/Stage-C6UTrbQg.js","assets/StageDev-Cxjm3jLV.js","assets/StageMap-D0saEdau.js","assets/StoryHqCal-CQuZub14.js","assets/StoryHqStage-CkJ7RtVG.js","assets/T5Row-D6GPiXO3.js","assets/TalentStage-TK7GAOzB.js","assets/Talk-DRjvC8qv.js","assets/ToastDev-NsP8PUQM.js","assets/Train-CMToYyVV.js","assets/Train5-0uR1gdpX.js","assets/TrainClass-BZ555iH-.js","assets/TrainGame-CHT24JML.js","assets/TreatTrailGame-BJYZUX34.js","assets/TrialDev-DfTjkQNA.js","assets/TripScreen-Doeed5qw.js","assets/TugDev-hDALDfPb.js","assets/TugGame-BCxrlbVf.js","assets/TugPlay-BtmVEp-S.js","assets/Walk-DmHxNSTQ.js","assets/WalkDog-CK4zc_DB.js","assets/WarpLayer-CrAJMc0J.js","assets/WearDev-D5EhAeKN.js","assets/WearIcon-Brg6R3FJ.js","assets/WearWarpDev-DURCui_9.js","assets/Witch-BZWLN8Ky.js","assets/WorkshopScreen-xU3cbmUS.js","assets/Yard-B2b39YsV.js","assets/Yard-CbtS_LSb.css","assets/ageSize-DGPJYnbT.js","assets/balls-Cdd7XYXT.js","assets/beach-sunset-BUiqbxTY.js","assets/beat-toy-CO_z8XO1.js","assets/bigbone-BIpJmAue.js","assets/boot-B7rgJBxG.js","assets/bounce-pose-nose-aKUbIMfZ.js","assets/canvasStk-C6LxrPes.js","assets/care2-CKRaOVpi.js","assets/cast-DunvOR52.js","assets/clipFrames-CmN4pbeH.js","assets/compat-D5kRHv5n.js","assets/cost-Bl8h4273.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-r6CEXblT.js","assets/daily-DuC182EF.js","assets/dangsta-peach-CZhsXffe.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-Cvhx-PgK.js","assets/eduLate-CYpnKNMR.js","assets/endingBg-mnz_KVta.js","assets/events-C-BEwcbu.js","assets/family-lines-Bw6-JXWc.js","assets/fixed-step-D9UzBWxh.js","assets/frame-BOGuXHSU.js","assets/framePaint-D49TQGoQ.js","assets/fun-BQEIXOpP.js","assets/furn-sets-Br8bT6_y.js","assets/furn-ub_scale-CgB9V7wI.js","assets/furnKinds-CKCjdgHu.js","assets/furnName-BDk53zmo.js","assets/game-BM-vLw1f.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/golden-puppy-play-yay-B6GzRHOs.js","assets/hand-finger-CQlSwcaD.js","assets/harness-DUZ5OpJ_.js","assets/home-CeIsmSc8.js","assets/house-DfHZR-ab.js","assets/hub-css-a-C8xmnBRW.css","assets/hub-css-b-LnvhkWk5.css","assets/hubAttend-BA83emAZ.js","assets/hubParts-hPIZwV_4.js","assets/hubStoryScene-BQmjidM4.js","assets/index-BstLuzF9.js","assets/item-b_moves-DDSzBmIo.js","assets/k413Icons-BubBv4W8.js","assets/later-T7wHcWQS.js","assets/levelTable-BuAb_yJ2.js","assets/levels-DACBqObF.js","assets/life_vest-ZcwK-dDa.js","assets/lines-u7Fl5n5X.js","assets/living-room-_eehgOON.js","assets/main-C3OyrHT0.js","assets/main-DvYGW5o6.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-Cl2aM9ba.js","assets/maze2-TWfudCAO.css","assets/me-girl-teen-smile-ZqMCLtie.js","assets/meta-BqbtA_e7.js","assets/meta-DvY0rbCo.js","assets/park-photo-4RuhkiXJ.js","assets/petLook-dSljhk78.js","assets/placard-Bm8uGxRz.js","assets/places-D5ef-tuf.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-css-B1vH-eRO.css","assets/play-nose-cup-DqL25wGC.js","assets/play-records-DotmawFk.js","assets/play-ui-BeSGDQUo.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-CD4oHRoz.js","assets/playArt-Bk7SbCkG.js","assets/playCss-DorO6FLi.js","assets/playDayGift-Dj97PQbe.js","assets/playSlots-DU-N71rv.js","assets/poseStep-QEtBDg8J.js","assets/probe-DJNhf7pE.js","assets/puppyArt-CjHz_xpc.js","assets/puzzle-css-BBpN5sWP.css","assets/reactArt-CNbNohPD.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/roomGeo-GqLEP6Z8.js","assets/run-tales-BiNBCD2B.js","assets/safeInsets-D4Nji9bX.js","assets/saveTools-BlS71IuX.js","assets/scene2-ChfKotdk.js","assets/senior-dusk-room-DIKPxnV0.js","assets/shared-DnzjRltO.js","assets/shuffle-CEfGs3Fs.js","assets/spin360-zsypLraw.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-B1dBKxc4.js","assets/stageFace-DR42_Oc7.js","assets/stickerArt-BRhufAWs.js","assets/store-C2w5_1lZ.js","assets/store-Ccwj7DWQ.js","assets/story-firefly-Cawm_oIb.js","assets/story-home-BGe0zyq9.js","assets/story-living-9x16-5R-XdmYt.js","assets/storyAge-2LeIc--T.js","assets/storyHqOn-DM1M3ocK.js","assets/storyScene-BozsqYso.js","assets/t5Scene-D_E40lNg.js","assets/train5-BP-UT69C.js","assets/trainArt-D1VTqxmE.js","assets/trip-DMEE-O2m.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-CC2VmNNR.js","assets/turnVia-DLMJMdU8.js","assets/walk-XU_JQ2Qq.js","assets/walkFrames-Dxb1oDEm.js","assets/water_bowl-CIbymZZU.js","assets/world-map-fUskgZKS.js","assets/yard-yx_stocking-BZsboAHC.js"]
const ASSETS = 'gl-assets'
const PAGE = 'gl-page'
const FILES = `gl-files-${VERSION}`
// (K-993) 둘째 저장소(사람 영상 · 옷 입은 모션)의 자리 — 나누지 않는 빌드는 빈 글. 사람 영상(people/ · 이름에 내용 지문)만 저장해 두고,
//   옷 묶음은 나누기 전처럼 저장하지 않음(이름이 그대로라 옛것이 남으면 안 됨)
const MEDIA = "../game-beta-media/"
const CLIPS = 'gl-media'
const scope = new URL(self.registration.scope)
const home = new URL('./', scope).href
const media = MEDIA ? new URL(MEDIA, scope) : null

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
    // (K-993) 지금 배포에 없는 옛 사람 영상 지우기 — 둘째 저장소가 안 열리면 그대로 둠
    if (media) try {
      const r = await fetch(new Request(new URL('media-list.txt', media).href, { cache: 'no-cache' }))
      if (r.ok) {
        const keep = new Set((await r.text()).split('\n').map((s) => new URL(s.trim(), media).href))
        if (keep.size > 1) {
          const c = await caches.open(CLIPS)
          for (const req of await c.keys()) if (!keep.has(req.url)) await c.delete(req)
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
  if (media && u.origin === media.origin && u.pathname.startsWith(media.pathname + 'people/')) { e.respondWith(cacheFirst(CLIPS, req)); return }   // (K-993)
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
