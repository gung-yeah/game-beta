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
const VERSION = "26.1226.6 (2026-12-26)"
const CORE = ["assets/Adult-geSVKh-Y.js","assets/BackupBox-DOA7lDY4.js","assets/BackupSheet-B07Hfd4A.js","assets/BeatToyGame-C6j-MyZJ.js","assets/BounceGame-GfSzJXNy.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-B1n-za2k.js","assets/Care-BDIN343M.js","assets/CareDev-BlJJJrQn.js","assets/CareScene-BfRDMtgT.js","assets/Closet-C_8DlScw.js","assets/Collection-Cta6FJX4.js","assets/CupFindGame-aGqKDyuV.js","assets/CupNoseGame-Bc7yDcNk.js","assets/Curling-Dpkd_k-F.js","assets/CurlingDev-DuWHEt4r.js","assets/DailyPay-BC8Kooiw.js","assets/DangCard-EL--pxP4.js","assets/Decorate-Dyuh526j.js","assets/DiaryScreen-DTo_1LWF.js","assets/EduArt-BjL1n4MG.js","assets/EndDev-66PrkZ6T.js","assets/Ending-Blpt54xf.js","assets/FestGames-Nm4AdSbl.js","assets/Festival-BQ9fwrof.js","assets/FetchGame-CepqvR7X.js","assets/FirstTaste-DWohoF4s.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-mJPwfmsF.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-BhWbsvcl.js","assets/HubEntry-xFaYkVER.css","assets/Joystick-VvZGZsIS.js","assets/Marbles-B7ELv5qh.js","assets/MarblesDev-CFQKdjXE.js","assets/Maze2-CsWvYv-A.js","assets/MergeScreen-KViTcfLc.js","assets/Missions-C7BRPtYq.js","assets/MotionClip-swMd5Q5-.js","assets/Motions-C_pp6mIF.js","assets/NailGame-CH2iNqMW.js","assets/NewGameDev-CWISCaBa.css","assets/NewGameDev-DxlPIxpH.js","assets/Nose2Dev--YIHKbWG.js","assets/OmniWearDev-D9UiJDiX.js","assets/OutingScreen-ykB5EvCh.js","assets/ParkOuting-Dara-kX5.js","assets/PeopleDev-CutLAgBP.js","assets/Pet-DMzBdLzb.js","assets/PetInfo-BkwYrkkC.js","assets/PetSide-CKnFTq1M.js","assets/PetSpin360-DfRCuBc5.js","assets/PetTurn-CqJ-RprM.js","assets/PlacardDev-qhatxn-A.js","assets/PlacePicker-DbldJ2Tk.js","assets/PlayCommonDev-TzJ_016g.js","assets/PlayEnd-B__Q7mTz.js","assets/PlayIntro-rEPKloxv.js","assets/PlayLevelPick-CG4ELk_3.js","assets/PlayPause-DdUvUXiD.js","assets/PlayReplay-BwmgfHu7.js","assets/PlayResult-C59lWHlm.js","assets/PlaySheet-D0HIT5dj.js","assets/PlayVsCard-CmIro17I.js","assets/PostureDog-CsX_gV38.js","assets/PuzzleScreen-CI37YWyy.js","assets/Room-BTPIzgjj.js","assets/RoomPhoto-BtMsIwGG.js","assets/Senior-jTR7K_dQ.js","assets/Shop-DMPVkUfu.js","assets/StackGame-C9AybFUq.js","assets/Stage-Cc_8ZhAa.js","assets/StageDev-BmchzEkp.js","assets/StageMap-BFUIzqHv.js","assets/StoryFull-Bd7A6dxR.js","assets/StoryHqCal-BGSog_-y.js","assets/StoryHqStage-BHSl9vIt.js","assets/T5Row-CROs9BTf.js","assets/TalentStage-Clt8skd-.js","assets/Talk-W5HtWLYl.js","assets/ToastDev-De8r0J-o.js","assets/Train-UHo2Hv_D.js","assets/Train5-D7BnB_h6.js","assets/TrainClass-Brp0F5JX.js","assets/TrainGame-CACspn-n.js","assets/TreatTrailGame-BLL9Q4u2.js","assets/TrialDev-CBV9HGlf.js","assets/TripScreen-DFCiCUlQ.js","assets/TugDev-BLMhDZQ4.js","assets/TugGame-CRY4NPhN.js","assets/TugPlay-BhzCBREI.js","assets/Walk-3jWLvNHs.js","assets/WalkDog-BbEpQ2yx.js","assets/WarpLayer-CeByXks7.js","assets/WearDev-DsIWQDVG.js","assets/WearIcon-DQvLF75I.js","assets/WearWarpDev-XWbR41l2.js","assets/Witch-BLgt9WjR.js","assets/WorkshopScreen-Db40cMFL.js","assets/Yard-C_jl6fok.js","assets/adult-Bw6UDl9Z.js","assets/ageSize-DGPJYnbT.js","assets/balls-BNwK2WZH.js","assets/beat-toy-LhU_jMcv.js","assets/bounce-pose-nose-D-GgXj8B.js","assets/canvasStk-Cyde7ykN.js","assets/compat-YrYAiKEQ.js","assets/cost-BS3salaI.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-QsFxIcgn.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/dryer-DjWqm5ly.js","assets/ending-DMxzvwuK.js","assets/events-T5EXaCuf.js","assets/festival-CaBJpDqn.js","assets/firstTasteApply-CxgWFHR-.js","assets/fixed-step-D9UzBWxh.js","assets/frame-DcpeBhkA.js","assets/fun-CK8okIO0.js","assets/furn-sets-BNOmx5fw.js","assets/furnKinds-H-LgyTkg.js","assets/furnName-j6BI2ooD.js","assets/game-DzRLmpxb.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/hand-finger-CQlSwcaD.js","assets/house-DfHZR-ab.js","assets/hub-css-C69bgtwN.css","assets/hubAttend-DlmQuGGO.js","assets/index-mTnr1Bi8.js","assets/later-CzgP21Yf.js","assets/levels-De0aJeqt.js","assets/life_vest-BNIz0hWm.js","assets/lines-zH5-Kcx-.js","assets/living-room-_eehgOON.js","assets/main-BDwJS4jb.css","assets/main-Dtq_ksjN.js","assets/marble-0-D2nqcIps.js","assets/marbles-meta-CJbY3vgA.js","assets/maze2-TWfudCAO.css","assets/meta-NVcLV7Sz.js","assets/meta-UiNrY-tw.js","assets/motion-C1Z1j9pM.js","assets/motionArt-EBFmAtkv.js","assets/omniWear-BgvAp_0D.js","assets/paper-qgUJp8UM.js","assets/petLook-DuqtXdCU.js","assets/placard-BOnvnC4a.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-Ci9sLCeJ.js","assets/play-swim-rest-golden-CTif_wUO.js","assets/play-ui-DiI5_Hix.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-6VOJeb5e.js","assets/playArt-naC7xOv2.js","assets/playDayGift-DceLHOxZ.js","assets/probe-DJNhf7pE.js","assets/puppyArt-JLYhnLqn.js","assets/puzzle-css-C_vJbVv7.css","assets/reactArt-AZAH-yQ4.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-a8hsIo_S.js","assets/shared-DzXw4OzL.js","assets/spin360-DA_MObG_.js","assets/splash-daengi-DSfXgkka.webp","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-MwLoGSGf.js","assets/stageFace-CRakZIu7.js","assets/stickerArt-BRhufAWs.js","assets/store-DD7Kl-av.js","assets/story-firefly--RK7gAGp.js","assets/storyHq-D4clhtJE.js","assets/trainArt-BIQPvc7o.js","assets/trip-BYlx_l4w.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-CRMm4bxl.js","assets/walkFrames-D4SpGfvR.js","assets/water_bowl-CIbymZZU.js"]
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
  const r = await fetch(req)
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
