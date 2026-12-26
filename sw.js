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
const VERSION = "26.1226.7 (2026-12-26)"
const CORE = ["assets/Adult-BygjxQbT.js","assets/BackupBox-D5FPW8jB.js","assets/BackupSheet-BuYwI8zz.js","assets/BeatToyGame-BjzoHKwi.js","assets/BounceGame-DLtdxUM4.js","assets/BufferGeometryUtils-D1Zuc_k6.js","assets/BuildStory-CA03Ig5G.js","assets/Care-ZeX4cv19.js","assets/CareDev-7A1I6bDs.js","assets/CareScene-DqMo8ayx.js","assets/Closet-habB4BQo.js","assets/Collection-v_DI94bX.js","assets/CupFindGame-BszkBb7P.js","assets/CupNoseGame-m0ZZCLfl.js","assets/Curling-BkbTiKfn.js","assets/CurlingDev-CVkxbu7_.js","assets/DailyPay-SxeoijrO.js","assets/DangCard-rGM_sj5A.js","assets/Decorate-DF_b34A0.js","assets/DiaryScreen-DkHL0rh1.js","assets/EduArt-CQRLqIQH.js","assets/EndDev-Bo_bVcOO.js","assets/Ending-AJDZ0On7.js","assets/FestGames-DyBeUgQO.js","assets/Festival-wksP6zUl.js","assets/FetchGame-BM6NPmmE.js","assets/FirstTaste-CaSeB3KC.js","assets/FreeNote-CIWXoswr.js","assets/GLTFLoader-DaOnOE-2.js","assets/HockeyGame-C-hYuLvC.js","assets/Hoodie3dDev-BdJjMVNy.js","assets/HubEntry-CAwlXYTs.js","assets/HubEntry-xFaYkVER.css","assets/Joystick-C_YIUyx0.js","assets/Marbles-CL5oInmJ.js","assets/MarblesDev-BVO9Smlg.js","assets/Maze2-Dxndsg8O.js","assets/MergeScreen-XdIk15GT.js","assets/Missions-CjW9jzZE.js","assets/MotionClip-CTs8Lvpq.js","assets/Motions-DPKEtKkZ.js","assets/NailGame-DAP-nNmQ.js","assets/NewGameDev-CBEBXCpN.js","assets/NewGameDev-CWISCaBa.css","assets/Nose2Dev-DAOF3E40.js","assets/OmniWearDev--SU_5f2E.js","assets/OutingScreen-clp091b5.js","assets/ParkOuting-CpM9zAvE.js","assets/ParkPhotoCard-DGakLquR.js","assets/People-CcbuyOCJ.js","assets/PeopleDev-JoS3fviq.js","assets/Pet-VxxKgtbS.js","assets/PetInfo-R_QHdGVs.js","assets/PetSide-DEgROTQT.js","assets/PetSpin360-BsKROW3H.js","assets/PetTurn-i0FlMo1u.js","assets/PlacardDev-D9NVVJke.js","assets/PlacePicker-C12rq2g-.js","assets/PlayCommonDev-CxTyj2n7.js","assets/PlayEnd-C9MuxT9m.js","assets/PlayIntro-Dnge65VE.js","assets/PlayLevelPick-myukGEAY.js","assets/PlayPause-Do3In6TC.js","assets/PlayReplay-PGZGUi0X.js","assets/PlayResult-gUDRr9Yz.js","assets/PlaySheet-CLzAqy4L.js","assets/PlayVsCard-DTD7Bz3d.js","assets/PostureDog-k5WntoU-.js","assets/PuzzleFull-DnOdA1dE.js","assets/PuzzleScreen-BydwLAtb.js","assets/Room-CPIbRYBz.js","assets/RoomPhoto-3wk3Dh12.js","assets/Senior-BKQCdUgI.js","assets/Shop-CelgkjZk.js","assets/StackGame-BCjBR9Ly.js","assets/Stage-CkUlOyRJ.js","assets/StageDev-DmEMGQBA.js","assets/StageMap-DAQS9TbH.js","assets/StoryFull-DK4BD03r.js","assets/StoryHqCal-CR8My8-r.js","assets/StoryHqStage-BwcB4yy8.js","assets/T5Row-Cg5RsB-1.js","assets/TalentStage-K4ao_HGi.js","assets/Talk-C_stRcil.js","assets/ToastDev-PK0uY0Vv.js","assets/Train-BzTZcEga.js","assets/Train5-Cpm_dYaH.js","assets/TrainClass-orTgCH9g.js","assets/TrainGame-DQTh3Bzw.js","assets/TreatTrailGame-DcXKo0YO.js","assets/TrialDev-BcPkTUhb.js","assets/TripScreen-Bx9KWdMw.js","assets/TugDev-BK1hQ4Jk.js","assets/TugGame-DGEMr_YW.js","assets/TugPlay-CQskaZWe.js","assets/Walk-DxZP0p4O.js","assets/WalkDog-CC0ES1t3.js","assets/WarpLayer-Bm3hDHQT.js","assets/WearDev-CDsmRjye.js","assets/WearIcon-C0uBJvvu.js","assets/WearWarpDev-CjkbWLeK.js","assets/Witch-tbw8DZQ5.js","assets/WorkshopScreen--HZYOJWJ.js","assets/Yard-BKPX3arL.js","assets/adult-Dx2i_CHp.js","assets/ageSize-DGPJYnbT.js","assets/balance-pJtVqjV6.js","assets/balls-BNwK2WZH.js","assets/beat-toy-fZ5GWF4H.js","assets/boardLateParts-C8-qzpBY.js","assets/boot-DRs4yA8l.js","assets/bounce-pose-nose-kTBYzkUA.js","assets/canvasStk-DLEZiW8P.js","assets/compat-B9CwQowY.js","assets/cost-De2U2v-Z.js","assets/cup-find-l5Y48Wmq.js","assets/cup-nose-_Tm94K2a.js","assets/curling-meta-Cy671UvL.js","assets/daily-DuC182EF.js","assets/darktest-hubCLaF7.js","assets/deco-cat-C-HVFL_H.js","assets/dryer-DjWqm5ly.js","assets/ending-j56sHVxw.js","assets/events-T5EXaCuf.js","assets/festival-Bb3r8ZP8.js","assets/firstTasteLate-BuiCNPqf.js","assets/fixed-step-D9UzBWxh.js","assets/frame-kHojU5jB.js","assets/fun-BUHZQXQX.js","assets/furn-sets-BNOmx5fw.js","assets/furnKinds-H-LgyTkg.js","assets/furnName-j6BI2ooD.js","assets/game-sa82AGk-.js","assets/golden-motion-clap-1-CwDLKwh6.js","assets/golden-motion-hoodie_pink-spin-BjtBGZiJ.js","assets/hand-finger-CQlSwcaD.js","assets/harness-BCq9xpbq.js","assets/house-DfHZR-ab.js","assets/hub-css-C69bgtwN.css","assets/hubAttend-fFT_nmNX.js","assets/index-Ddn-TtlN.js","assets/item-b_moves-CR4QbsB8.js","assets/later-D6w8mS1B.js","assets/levelOne-BHceN9GD.js","assets/levelTable-BNoBbdv2.js","assets/levels-D8T983Ww.js","assets/lines-883kA-YT.js","assets/living-room-_eehgOON.js","assets/main-D7EfY0PN.css","assets/main-nmNIQsAu.js","assets/marble-0-D2nqcIps.js","assets/marbles-meta-dftOfcVL.js","assets/maze2-TWfudCAO.css","assets/meta-Bv3qUwGB.js","assets/meta-CZptaTuX.js","assets/motion-BHXayteM.js","assets/motionArt-D4d6Uv3C.js","assets/omniWear-DfptcGa1.js","assets/petLook-Dm6cq0CO.js","assets/placard-DeI0kHOx.js","assets/places-rNcD306A.js","assets/play-beat-special-BqUN2mHi.js","assets/play-bounce-ball-tennis-BFfFsMGb.js","assets/play-records-Ci9sLCeJ.js","assets/play-swim-rest-golden-CTif_wUO.js","assets/play-ui-CvUNcoy5.js","assets/play-walk-beach-crab-B3bA1dzn.js","assets/play-walk-sparrow-6VOJeb5e.js","assets/playArt-8d3KcokW.js","assets/playDayGift-m1GKcCKE.js","assets/probe-DJNhf7pE.js","assets/puppyArt-BD60pGz2.js","assets/puzzle-css-C_vJbVv7.css","assets/rating-Bu7qZb7Y.js","assets/reactArt-BhuM9fGy.js","assets/rolldown-runtime-DK3Fl9T5.js","assets/saveTools-Du8Ll9Po.js","assets/shared-CF1ky2nY.js","assets/spin360-XjwetLtI.js","assets/squeaky-Bz-vQ48c.js","assets/squish-hockey-CCd7pZW3.js","assets/stageFace-CAVQrRTU.js","assets/stickerArt-BRhufAWs.js","assets/store-x3PMmcdq.js","assets/story-firefly--RK7gAGp.js","assets/storyHq-D4clhtJE.js","assets/trainArt-DViDCY2G.js","assets/trip-BoWw5j3N.js","assets/tug-mouth-CcEcEy1Q.js","assets/tug2-4oL9Va8X.js","assets/walkFrames-DbmX5M9X.js","assets/water_bowl-CIbymZZU.js","assets/yard-yx_stocking-9168nyeI.js"]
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
