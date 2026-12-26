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
const VERSION = "26.1227.1 (2026-12-26)"
const CORE = ["assets/Adult-Cq3ryj-e.js","assets/BackupBox-Bc9oyEwK.js","assets/BackupSheet-Dh-E6Gh5.js","assets/BeatToyGame-JuwzrbCj.js","assets/BounceGame-CRPVvX6t.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-ML7fOO5c.js","assets/Care-DdnAGT7I.js","assets/CareDev-COFvrMx_.js","assets/Closet-DOWRSq-8.js","assets/Collection-CJsdxYYw.js","assets/ConceptSheet-B4ZBMPSf.js","assets/CupFindGame-ZWNFbYGr.js","assets/CupNoseGame-CVnLIFLC.js","assets/Curling-DkCxM1cv.js","assets/CurlingDev-DsbLGYTH.js","assets/DailyPay-C8KbByZ8.js","assets/DangCard-BScSAq6z.js","assets/Decorate-BFievDwv.js","assets/DiaryScreen-BAiDTjxz.js","assets/EduArt-CoLZoMuX.js","assets/EndDev-NyOHzVv-.js","assets/Ending-DVxz_Rgw.js","assets/FestGames-DLxnFVvX.js","assets/Festival-DdavDuf0.js","assets/FetchGame-D9aJiv5g.js","assets/FirstTaste-C7kvUuhx.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-rrVCuWox.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-cQ46b-PQ.js","assets/Joystick-DbKfhuTb.js","assets/Marbles-DJ8GVozX.js","assets/MarblesDev-BAiEXzk8.js","assets/Maze2-CJyvTpzf.js","assets/MergeScreen-Du66GFif.js","assets/Missions-CUidaWxK.js","assets/MotionClip-qCRIQlGE.js","assets/Motions-B4xG0oDA.js","assets/NailGame-CZRU6SZD.js","assets/NewGameDev-BM_tEUd4.js","assets/NewGameDev-CWISCaBa.css","assets/Nose2Dev-BaW2y1iV.js","assets/OmniWearDev-LQ4y18YA.js","assets/OutingScreen-CUAy5aI2.js","assets/ParkOuting-CsB_7tpr.js","assets/ParkPhotoCard-CaWDr-hX.js","assets/PeopleDev-DnM8E7O1.js","assets/Pet-DPTfL1vq.js","assets/PetInfo-Cls1lWFy.js","assets/PetSide-BWI_eRcA.js","assets/PetSpin360-a8vyFyhA.js","assets/PetTurn-DrHD7-JQ.js","assets/Phrased-Br7yl8sH.js","assets/PlacardDev-wX3Ipg0Q.js","assets/PlacePicker-BT3N9apy.js","assets/PlayCommonDev-D3n2fEpc.js","assets/PlayEnd-DRMqEyIq.js","assets/PlayIntro-CzdfWbUM.js","assets/PlayLevelPick-BiSIbW0c.js","assets/PlayPause-Dvoccs9m.js","assets/PlayReplay-CwGjRwZO.js","assets/PlayResult-B_vqi8Wc.js","assets/PlaySheet-CJiKSUYp.js","assets/PlayVsCard-DQ9zAJdV.js","assets/PostureDog-BPm6i_si.js","assets/PuzzleFull-MGtpbTWf.js","assets/PuzzleScreen-QFJBbadR.js","assets/Room-4sqmiWHa.js","assets/RoomPhoto-CttrkxIX.js","assets/Senior-CC67Wun-.js","assets/Shop-BVlAIRbO.js","assets/StackGame-JGjLJGoY.js","assets/Stage-p-fIoOm5.js","assets/StageDev-D52PsjfC.js","assets/StageMap-BdcBLnRl.js","assets/StoryFull-BzTCn64f.js","assets/StoryHqCal-CxhI-e1e.js","assets/StoryHqStage-CtCpY48B.js","assets/T5Row-FLNqpXpn.js","assets/TalentStage-BF0dJWcW.js","assets/Talk-DFYuU5nF.js","assets/ToastDev-AGTmeQrc.js","assets/Train-BXkJg8pc.js","assets/Train5-D5IfnUhs.js","assets/TrainClass-CI_Kegis.js","assets/TrainGame-Cw9jG8oz.js","assets/TreatTrailGame-BkxBgtEN.js","assets/TrialDev-K-iGCHeV.js","assets/TripScreen-C0qRNcDm.js","assets/TugDev-CT9Wh16M.js","assets/TugGame-sWiG9fKG.js","assets/TugPlay-dEYzFRrc.js","assets/Walk-BBRVPNIQ.js","assets/WalkDog-CIv3Ong7.js","assets/WarpLayer-DVSUywHr.js","assets/WearDev-DzV8xBf3.js","assets/WearIcon-BUisQmpS.js","assets/WearWarpDev-DBHc1a5M.js","assets/Witch-3Bx4MSBG.js","assets/WorkshopScreen-Cgd26ZMl.js","assets/Yard-J3rAYbUP.js","assets/Yard-xFaYkVER.css","assets/adult-C1QwSwVf.js","assets/ageSize-DGPJYnbT.js","assets/balance-pJtVqjV6.js","assets/balls--px-H-Df.js","assets/beat-toy-fZ5GWF4H.js","assets/boardLateParts-B1FcoRRq.js","assets/boot-BUiw4igR.js","assets/bounce-pose-nose-CWp7i2sd.js","assets/canvasStk-CBl4EOnV.js","assets/compat-CQYOkJqD.js","assets/cost-Bij-j691.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-v0yJs4Mr.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-ZBmKV3e4.js","assets/dryer-DjWqm5ly.js","assets/ending-DW1phN2v.js","assets/events-CffTJuoR.js","assets/festival-Il5hlu24.js","assets/firstTasteLate-DxG6BPpa.js","assets/fixed-step-D9UzBWxh.js","assets/frame-B1P22dQ9.js","assets/fun-97cGWb66.js","assets/furn-sets-BNOmx5fw.js","assets/furn-ub_scale-EIwxtRLr.js","assets/furnKinds-C4LvCgd6.js","assets/furnName-j6BI2ooD.js","assets/game-6-4znetX.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/hand-finger-CQlSwcaD.js","assets/harness-BCq9xpbq.js","assets/house-DfHZR-ab.js","assets/hub-css-ByDa1LNZ.css","assets/hubAttend-Ds1TzeUH.js","assets/index-BkVe7A15.js","assets/item-b_moves-CR4QbsB8.js","assets/later-DMx0N0us.js","assets/levelOne-BHceN9GD.js","assets/levelTable-DwQhNn2N.js","assets/levels-CoyQX7zX.js","assets/lines-883kA-YT.js","assets/living-room-_eehgOON.js","assets/main-BYF9lgeL.css","assets/main-CMpao7Pr.js","assets/marble-0-D2nqcIps.js","assets/marbles-meta-BtGAT_Tn.js","assets/maze2-TWfudCAO.css","assets/meta--7b770MN.js","assets/meta-CznbZfzQ.js","assets/motion-BHXayteM.js","assets/motionArt-D_pwsjte.js","assets/omniWear-DUY7E0fV.js","assets/petLook-DQPUftUT.js","assets/placard-D4BcxNvS.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-Ci9sLCeJ.js","assets/play-swim-rest-golden-CTif_wUO.js","assets/play-ui-BPWOsC23.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-6VOJeb5e.js","assets/playArt-v0drYa-7.js","assets/playDayGift-DXY2N4pO.js","assets/playSlots-D1CwGSCy.js","assets/probe-DJNhf7pE.js","assets/puppyArt-Gla26A3W.js","assets/puzzle-css-BuLC_CzI.css","assets/rating-Bu7qZb7Y.js","assets/reactArt-DKkp8Vhs.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-4TfcV3wo.js","assets/shared-c4t1C6RF.js","assets/spin360-CScpKUVW.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-CCd7pZW3.js","assets/stageFace-OEZMhrze.js","assets/stickerArt-BRhufAWs.js","assets/store-B_dRqzWj.js","assets/story-firefly-DDbRLrfi.js","assets/storyHq-D4clhtJE.js","assets/trainArt-BZcayo2T.js","assets/trip-CElxEnpc.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-C6CPXp--.js","assets/walkFrames-zXTl-LXf.js","assets/water_bowl-CIbymZZU.js","assets/yard-yx_stocking-UN8nAqeJ.js"]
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
