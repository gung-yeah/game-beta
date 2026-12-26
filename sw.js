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
const VERSION = "26.1226.8 (2026-12-26)"
const CORE = ["assets/Adult-gGw9DWdR.js","assets/BackupBox-CPZCFPbo.js","assets/BackupSheet-yp-R-chJ.js","assets/BeatToyGame-BIS1kgzQ.js","assets/BounceGame-CjDMI259.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-MWfhm35S.js","assets/Care-j10Zq4UZ.js","assets/CareDev-KSLyYbVB.js","assets/CareScene-DuvpB20-.js","assets/Closet-BcX_6oJJ.js","assets/Collection-mHE-ifqX.js","assets/CupFindGame-Osuw3IiZ.js","assets/CupNoseGame-B6fk4QV7.js","assets/Curling-PdmOLSH7.js","assets/CurlingDev-h9eCtKq0.js","assets/DailyPay-DgxCC_2U.js","assets/DangCard-Dxo4fA_n.js","assets/Decorate-Bxw36YNv.js","assets/DiaryScreen-_yUaVCNa.js","assets/EduArt-DhIJk-bq.js","assets/EndDev-CN0zHPf6.js","assets/Ending-Df5fDp19.js","assets/FestGames-DEwkt5XJ.js","assets/Festival--ewHthLp.js","assets/FetchGame-CA4z50Br.js","assets/FirstTaste-BgZOVab_.js","assets/FreeNote-P4J83gTR.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-p1VWPwd8.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-YheA4xMm.js","assets/HubEntry-xFaYkVER.css","assets/Joystick-Dj5xUqDt.js","assets/Marbles-Bv6Dh5qi.js","assets/MarblesDev-Dbg52PSi.js","assets/Maze2-y0zcBqLe.js","assets/MergeScreen-C28l2HtI.js","assets/Missions-BpuaL30E.js","assets/MotionClip-Cvb4FrKU.js","assets/Motions-_xTp-om2.js","assets/NailGame-gZ9fFxFS.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-DWfy80KB.js","assets/Nose2Dev-HNDFl4fa.js","assets/OmniWearDev-Dcdt7lUk.js","assets/OutingScreen-KpEliHw9.js","assets/ParkOuting-BJgHeoEW.js","assets/ParkPhotoCard-CEjF249D.js","assets/People-CAMb8ZYo.js","assets/PeopleDev-BfQPNPyV.js","assets/Pet-B638SBhx.js","assets/PetInfo-BIv2EsXB.js","assets/PetSide-9cWBRYB3.js","assets/PetSpin360-BihpeY1S.js","assets/PetTurn-DHvquJda.js","assets/Phrased-wqhd6d2s.js","assets/PlacardDev-DvTNP155.js","assets/PlacePicker-DpfIzqlT.js","assets/PlayCommonDev-C4lrjZb2.js","assets/PlayEnd-BeTvw9j1.js","assets/PlayIntro-B0oAtJCA.js","assets/PlayLevelPick-COvjXS5B.js","assets/PlayPause-CIPAnD1b.js","assets/PlayReplay-D4m5yG58.js","assets/PlayResult-BJSIwqOM.js","assets/PlaySheet-DEbjt72A.js","assets/PlayVsCard-CHcs9a9r.js","assets/PostureDog-BXTAIscx.js","assets/PuzzleFull-RvM5DfCE.js","assets/PuzzleScreen-CtHBwirK.js","assets/Room-D1JRqjZt.js","assets/RoomPhoto-CpmiNOWn.js","assets/Senior-C6UtidI9.js","assets/Shop-CU34Pfy6.js","assets/StackGame-Cud4SYcG.js","assets/Stage-CyBMtnMa.js","assets/StageDev-DZij3zRh.js","assets/StageMap-DWGkDPRL.js","assets/StoryFull-DOC5iQ0z.js","assets/StoryHqCal-ChvKFwpR.js","assets/StoryHqStage-DRNr39bG.js","assets/T5Row-Doabs3kf.js","assets/TalentStage-DhofIFlY.js","assets/Talk-CMir93Tl.js","assets/ToastDev-J6liVzE7.js","assets/Train-7CA0lQfG.js","assets/Train5-QrsM5Q-1.js","assets/TrainClass-C3gyDPoe.js","assets/TrainGame-CQ_PcScL.js","assets/TreatTrailGame-BPDJxflL.js","assets/TrialDev-DQDxaS17.js","assets/TripScreen-MKA1X5bP.js","assets/TugDev-Cra-aTM4.js","assets/TugGame-BZFJe_S3.js","assets/TugPlay-CYRtzyLW.js","assets/Walk-8vXl3JJu.js","assets/WalkDog-D0wELcbF.js","assets/WarpLayer-Cj_fXGhs.js","assets/WearDev-Cgn-l-XB.js","assets/WearIcon-DZpIjK8B.js","assets/WearWarpDev-C2-Z8Tjg.js","assets/Witch-D3i21W4y.js","assets/WorkshopScreen-6c49W4I2.js","assets/Yard-CzpY5--N.js","assets/adult-DlwHprk7.js","assets/ageSize-DGPJYnbT.js","assets/balance-pJtVqjV6.js","assets/balls-BNwK2WZH.js","assets/beat-toy-fZ5GWF4H.js","assets/boardLateParts-Dk_P780N.js","assets/boot-CC-nV2B0.js","assets/bounce-pose-nose-BpI5_Lsb.js","assets/canvasStk-D4LvvEmz.js","assets/compat-DiIE4j8H.js","assets/cost-CRIWL8Xy.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-DTteTkOW.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-ZBmKV3e4.js","assets/dryer-DjWqm5ly.js","assets/ending-C-MJMRC0.js","assets/events-CffTJuoR.js","assets/festival-DNMTqlPF.js","assets/firstTasteLate-CzgxtQlX.js","assets/fixed-step-D9UzBWxh.js","assets/frame-4Hvrqyxv.js","assets/fun-BWkRDUWB.js","assets/furn-sets-BNOmx5fw.js","assets/furnKinds-H-LgyTkg.js","assets/furnName-j6BI2ooD.js","assets/game-BM8TgvfC.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/hand-finger-CQlSwcaD.js","assets/harness-BCq9xpbq.js","assets/house-DfHZR-ab.js","assets/hub-css-D1dOUYhj.css","assets/hubAttend-CSxnOREh.js","assets/index-B5blS3VB.js","assets/item-b_moves-CR4QbsB8.js","assets/later-C1t3v_i1.js","assets/levelOne-BHceN9GD.js","assets/levelTable-DrIL-U-y.js","assets/levels-BSp1HXRe.js","assets/lines-883kA-YT.js","assets/living-room-_eehgOON.js","assets/main-CsKMUpdE.js","assets/main-qS-n0Gbq.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-W0X1aov4.js","assets/maze2-TWfudCAO.css","assets/meta-CHbtwczE.js","assets/meta-oOW-9Lgy.js","assets/motion-BHXayteM.js","assets/motionArt-CSRVNeq0.js","assets/omniWear-d_PgPZM9.js","assets/petLook-BdgsT9VV.js","assets/placard-CPU4SFO-.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-Ci9sLCeJ.js","assets/play-swim-rest-golden-CTif_wUO.js","assets/play-ui-dClSR422.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-6VOJeb5e.js","assets/playArt-D8dv8l4n.js","assets/playDayGift-Ci4FBu-R.js","assets/playSlots-ARSi7MtA.js","assets/probe-DJNhf7pE.js","assets/puppyArt-NTehuZ59.js","assets/puzzle-css-BuLC_CzI.css","assets/rating-Bu7qZb7Y.js","assets/reactArt-BAbpu9-N.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-Cun9Tuyg.js","assets/shared-CMRBFOJh.js","assets/spin360-h-tEDaee.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-CCd7pZW3.js","assets/stageFace-D9Q9V9Gl.js","assets/stickerArt-BRhufAWs.js","assets/store-ChAMxNlJ.js","assets/story-firefly--RK7gAGp.js","assets/storyHq-D4clhtJE.js","assets/trainArt-BrNKTcOx.js","assets/trip-Dq6WYp0Q.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-ClsbCqr0.js","assets/walkFrames-CxO0CH7k.js","assets/water_bowl-CIbymZZU.js","assets/yard-yx_stocking-9168nyeI.js"]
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
