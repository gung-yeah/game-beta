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
const VERSION = "26.1227.2 (2026-12-26)"
const CORE = ["assets/Adult-DCaZ5Har.js","assets/BackupBox-DyNMIVz1.js","assets/BackupSheet-BslXO0Oy.js","assets/BeatToyGame-B4ja7QJR.js","assets/BounceGame-BSYUCqJI.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-CiJcSdY_.js","assets/Care-D_-jVHAd.js","assets/CareDev-BGCDyu3q.js","assets/Closet-Cl-pMEH0.js","assets/Collection-D2IMmX-x.js","assets/ConceptSheet-bWHTSDhm.js","assets/CupFindGame-D4xKofVL.js","assets/CupNoseGame-DnEdjc8c.js","assets/Curling-BGAb4pxC.js","assets/CurlingDev-DL6Vhp4n.js","assets/DailyPay-Cevc1lLH.js","assets/DangCard-B9KpfzLh.js","assets/Decorate-DnIP81sc.js","assets/DiaryScreen-CqQBjlxg.js","assets/EduArt-DsIfvxO5.js","assets/EndDev-cBRVqB9p.js","assets/Ending-D3POniKS.js","assets/FestGames-CZITKCn4.js","assets/Festival-D4euetFN.js","assets/FetchGame-zQKITdVB.js","assets/FirstTaste-BCAIdzzd.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-VHFEOJtd.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-BOLWHfaD.js","assets/Joystick-D9w6bhs6.js","assets/Marbles-CjNnVF4w.js","assets/MarblesDev-7JdC3Sc_.js","assets/Maze2-DQDb0u_l.js","assets/MergeScreen-Dw18wAge.js","assets/Missions-NpScyH4D.js","assets/MotionClip-BJb61jCL.js","assets/Motions-DJ0AsvLF.js","assets/NailGame-t7qEpQwD.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-CtIm2J2D.js","assets/Nose2Dev-D9_VWSLC.js","assets/OmniWearDev-BBcTVbus.js","assets/OutingScreen-D0nAaVn7.js","assets/ParkOuting-B8CPDBXM.js","assets/ParkPhotoCard-ajKq90Td.js","assets/PeopleDev-B0hfoD1n.js","assets/Pet-DDW3_f6Y.js","assets/PetInfo-Cs3a0-TC.js","assets/PetSide-ed7fMe-X.js","assets/PetSpin360-Dism_nJs.js","assets/PetTurn-CRdfV-L6.js","assets/Phrased-Nh4j8B2n.js","assets/PlacardDev-D-9PRZRx.js","assets/PlacePicker-BYU00SJY.js","assets/PlayCommonDev-B-mljdfG.js","assets/PlayEnd-Da5wibNm.js","assets/PlayIntro-CRVhcfEV.js","assets/PlayLevelPick-klnDVOiY.js","assets/PlayPause-sa8pQsBe.js","assets/PlayReplay-DvcY0DF6.js","assets/PlayResult-Bqov9N7_.js","assets/PlaySheet-Rlh_izMI.js","assets/PlayVsCard-lOqsIJ77.js","assets/PostureDog-DNFzJJG4.js","assets/PuzzleFull-DaDr5R6j.js","assets/PuzzleScreen-D7NkeHdg.js","assets/Room-CCwgMAqb.js","assets/RoomPhoto-CfiOxqgK.js","assets/Senior-CB4gFhGk.js","assets/Shop-_gdmi6Q9.js","assets/StackGame-CM4-0gt2.js","assets/Stage-Cc-htSfD.js","assets/StageDev-Bdt5hPPF.js","assets/StageMap-CSc7kmGS.js","assets/StoryFull-CoVRpHJX.js","assets/StoryHqCal--IIQwyHu.js","assets/StoryHqStage-Dak5Bf3y.js","assets/T5Row-CWUCwBOB.js","assets/TalentStage-DUKIRj_F.js","assets/Talk-CuPHDLhJ.js","assets/ToastDev-CzsCfOJf.js","assets/Train-BZ1-t-s4.js","assets/Train5-CON99S_h.js","assets/TrainClass-CNTOk5FG.js","assets/TrainGame-DUlwMqS5.js","assets/TreatTrailGame-CEmHeb2S.js","assets/TrialDev-DuCrnIR0.js","assets/TripScreen-B3ZQtQDW.js","assets/TugDev-CW5BvqEP.js","assets/TugGame-B9eDHg0v.js","assets/TugPlay-JQvIRm2F.js","assets/Walk-wQQgz-Lr.js","assets/WalkDog-CLjNi4md.js","assets/WarpLayer-xapcJDni.js","assets/WearDev-CSwfhyfB.js","assets/WearIcon-BKsW7Jfh.js","assets/WearWarpDev-D8ZG49qC.js","assets/Witch-C8Wd9ouC.js","assets/WorkshopScreen-SU7TYpe-.js","assets/Yard-Bp_yoCRh.css","assets/Yard-DakqzWH9.js","assets/adult-BQ236eWd.js","assets/ageSize-DGPJYnbT.js","assets/balance-CisEUOXB.js","assets/balls--px-H-Df.js","assets/beat-toy-fZ5GWF4H.js","assets/boardLateParts-BgiIbH2l.js","assets/boot-Cx7WTZVX.js","assets/bounce-pose-nose-DEs9gRzL.js","assets/canvasStk-C5X0Tf8a.js","assets/compat-DhdJJnw5.js","assets/cost-D-8O6gph.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-DYbxpKWT.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/diary-ZBmKV3e4.js","assets/dryer-DjWqm5ly.js","assets/ending-VrJE1iNR.js","assets/events-Dyk7VF2B.js","assets/festival-BjIjbN5S.js","assets/firstTasteLate-B3ZQWe2L.js","assets/fixed-step-D9UzBWxh.js","assets/frame-ZHMvB8FW.js","assets/fun-DsDFc4so.js","assets/furn-sets-BNOmx5fw.js","assets/furn-ub_scale-EIwxtRLr.js","assets/furnKinds-CZR4gEp3.js","assets/furnName-j6BI2ooD.js","assets/game-BNtnJI2F.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/hand-finger-CQlSwcaD.js","assets/harness-BCq9xpbq.js","assets/house-DfHZR-ab.js","assets/hub-css-BenBBOf1.css","assets/hubAttend-DkVN2FpN.js","assets/index-e8q_nStt.js","assets/item-b_moves-CR4QbsB8.js","assets/later-BE4w8va6.js","assets/levelOne-BHceN9GD.js","assets/levelTable-CPYRP38w.js","assets/levels-BMSmJZ7d.js","assets/lines-883kA-YT.js","assets/living-room-_eehgOON.js","assets/main-DrSvFH0w.js","assets/main-u3klc5cc.css","assets/marble-0-D2nqcIps.js","assets/marbles-meta-Bpx6t0Z_.js","assets/maze2-TWfudCAO.css","assets/meta-DJVOqTj_.js","assets/meta-DdJ_kQ4L.js","assets/motion-BHXayteM.js","assets/motionArt-touEUdvH.js","assets/omniWear-CtyNX5kk.js","assets/petLook-DMlGN_Og.js","assets/placard-CUA0dSEg.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-Ci9sLCeJ.js","assets/play-swim-rest-golden-CTif_wUO.js","assets/play-ui-BUc0Uluw.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-DlDTx_9D.js","assets/playArt-DeCanN-g.js","assets/playDayGift-CebQ0gWg.js","assets/playSlots-BvK31T80.js","assets/probe-DJNhf7pE.js","assets/puppyArt-BiMaTAU4.js","assets/puzzle-css-BuLC_CzI.css","assets/rating-Bu7qZb7Y.js","assets/reactArt-BeyyMGZ1.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-ur3JnlVI.js","assets/shared-DNatVJ8I.js","assets/spin360-SIfIPfup.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-CCd7pZW3.js","assets/stageFace-BisT2MMA.js","assets/stickerArt-BRhufAWs.js","assets/store-BQIwyXZG.js","assets/story-firefly-DgOObwyO.js","assets/storyHq-DMee65No.js","assets/trainArt-CHXPJ3bq.js","assets/trip-DB4wCQ8z.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-Cw6VjJN5.js","assets/walkFrames-D6ZLTHwJ.js","assets/water_bowl-CIbymZZU.js","assets/yard-yx_stocking-UN8nAqeJ.js"]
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
