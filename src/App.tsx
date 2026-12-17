import { useCallback, useEffect, useMemo, useState } from 'react'
import { useProgress } from '@react-three/drei'
import {
  ArrowDownRight,
  ArrowLeftRight,
  ChevronRight,
  Compass,
  DoorOpen,
  Eye,
  Footprints,
  Maximize2,
  Moon,
  Move3D,
  PanelRightOpen,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react'
import { VillaScene, type CameraMode } from './components/VillaScene'
import { rooms, type Floor, type Room } from './lib/rooms'

const modes: Array<{ id: CameraMode; label: string; icon: typeof Move3D }> = [
  { id: 'orbit', label: 'Explore', icon: Move3D },
  { id: 'first-person', label: 'Walk', icon: Footprints },
  { id: 'architecture', label: 'Overview', icon: Compass },
]

function LoadingScreen({ progress, ready }: { progress: number; ready: boolean }) {
  return <div className={`loading-screen ${ready ? 'loading-screen--done' : ''}`} aria-hidden={ready}>
    <div className="loading-brand"><span className="brand-monogram">S</span><span>VILLA SOLENNE</span></div>
    <div className="loading-copy">Preparing your private tour</div>
    <div className="loading-track"><span style={{ width: `${Math.max(8, progress)}%` }} /></div>
    <div className="loading-percent">{Math.round(progress)}%</div>
  </div>
}

function WelcomeCard({ onEnter }: { onEnter: () => void }) {
  return <div className="welcome-card">
    <div className="eyebrow"><span className="eyebrow-line" /> PRIVATE RESIDENCE <span className="eyebrow-dot">·</span> MALLORCA</div>
    <h1>Villa<br /><em>Solenne.</em></h1>
    <p className="welcome-description">A study in light, stone, and stillness. Step inside a contemporary island home shaped around the Mediterranean garden.</p>
    <button className="enter-button" onClick={onEnter}>
      <span>Enter the residence</span><ArrowDownRight size={17} strokeWidth={1.7} />
    </button>
    <div className="welcome-meta"><span>01</span><span className="welcome-meta-line" /><span>PRIVATE TOUR · 3 MIN</span></div>
  </div>
}

function App() {
  const { progress, active } = useProgress()
  const [sceneReady, setSceneReady] = useState(false)
  const [entered, setEntered] = useState(false)
  const [mode, setMode] = useState<CameraMode>('orbit')
  const [floor, setFloor] = useState<Floor>('ground')
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [night, setNight] = useState(false)
  const [interfaceVisible, setInterfaceVisible] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)

  const loading = !sceneReady || (active && progress < 100)
  const visibleRooms = useMemo(() => rooms.filter((room) => room.floor === floor && room.id !== 'garden'), [floor])

  const setExperienceMode = useCallback((nextMode: CameraMode) => {
    if (nextMode === 'first-person') {
      setEntered(true)
      const canvas = document.querySelector('canvas')
      if (canvas && document.pointerLockElement !== canvas) {
        try {
          void Promise.resolve(canvas.requestPointerLock?.()).catch(() => undefined)
        } catch {
          // Drag-to-look remains available when pointer lock is restricted.
        }
      }
    }
    setSelectedRoom(null)
    setMode(nextMode)
  }, [])

  const selectRoom = useCallback((room: Room) => {
    setFloor(room.floor)
    setSelectedRoom(room)
    setEntered(true)
    if (mode === 'architecture') setMode('orbit')
  }, [mode])

  const selectFloor = useCallback((nextFloor: Floor) => {
    setFloor(nextFloor)
    const firstRoom = rooms.find((room) => room.floor === nextFloor && room.id !== 'garden')
    if (firstRoom) {
      setSelectedRoom(firstRoom)
      setEntered(true)
      if (mode === 'architecture') setMode('orbit')
    }
  }, [mode])

  const resetCamera = useCallback(() => {
    setSelectedRoom(null)
    setResetSignal((value) => value + 1)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.()
      else await document.exitFullscreen?.()
    } catch {
      // Fullscreen can be unavailable in embedded or restricted browser contexts.
    }
  }, [])

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => document.removeEventListener('fullscreenchange', onFullscreen)
  }, [])

  const activeRoomName = selectedRoom?.name ?? (mode === 'architecture' ? 'The residence' : mode === 'first-person' ? 'Entrance hall' : 'The residence')

  return <main className={`experience relative h-screen w-full overflow-hidden ${night ? 'experience--night' : ''}`}>
    <div className="scene-shell">
      <VillaScene
        mode={mode}
        room={selectedRoom}
        night={night}
        resetSignal={resetSignal}
        onModeChange={setMode}
        onReady={() => setSceneReady(true)}
      />
    </div>
    <div className={`scene-vignette ${entered ? 'scene-vignette--entered' : ''}`} />
    <LoadingScreen progress={active ? progress : 100} ready={!loading} />

    <header className={`topbar ${interfaceVisible ? '' : 'topbar--quiet'}`}>
      <button className="brand-lockup" onClick={resetCamera} aria-label="Reset camera to villa overview">
        <span className="brand-monogram">S</span>
        <span className="brand-wordmark"><b>VILLA SOLENNE</b><small>PRIVATE RESIDENCE · MALLORCA</small></span>
      </button>
      {interfaceVisible && <div className="topbar-right">
        <div className="location-note"><span className="live-dot" /><span>BALEARIC ISLANDS</span><span className="topbar-divider" /><span>39° 34′ N</span></div>
        <button className="icon-button" onClick={() => setNight((value) => !value)} aria-label={night ? 'Switch to daytime' : 'Switch to night lighting'} title={night ? 'Daylight' : 'Night lighting'}>
          {night ? <Sun size={17} strokeWidth={1.6} /> : <Moon size={17} strokeWidth={1.6} />}
          <span>{night ? 'DAY' : 'NIGHT'}</span>
        </button>
        <button className="icon-button icon-button--square" onClick={resetCamera} aria-label="Reset camera" title="Reset camera"><RotateCcw size={17} strokeWidth={1.6} /></button>
        <button className="icon-button icon-button--square" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}><Maximize2 size={17} strokeWidth={1.6} /></button>
        <button className="icon-button icon-button--square hide-interface" onClick={() => setInterfaceVisible(false)} aria-label="Hide interface" title="Hide interface"><X size={17} strokeWidth={1.6} /></button>
      </div>}
    </header>

    {!interfaceVisible && <button className="show-interface" onClick={() => setInterfaceVisible(true)} aria-label="Show interface"><PanelRightOpen size={18} /><span>SHOW TOUR CONTROLS</span></button>}

    <section className={`welcome-layer ${entered ? 'welcome-layer--closed' : ''}`} aria-hidden={entered}>
      <WelcomeCard onEnter={() => setEntered(true)} />
      <div className="welcome-side-note"><span>ARCHITECTURE / 2025</span><span className="side-note-rule" /><span>BY STUDIO SOLENNE</span></div>
    </section>

    {interfaceVisible && entered && <>
      <aside className="room-panel">
        <div className="panel-kicker"><span className="panel-index">01</span><span>THE RESIDENCE</span><span className="panel-rule" /></div>
        <div className="panel-title-row"><div><h2>Explore</h2><p>Move through the home</p></div><DoorOpen size={19} strokeWidth={1.4} /></div>
        <div className="floor-switch" role="tablist" aria-label="Choose a floor">
          <button className={floor === 'ground' ? 'floor-tab floor-tab--active' : 'floor-tab'} onClick={() => selectFloor('ground')} role="tab" aria-selected={floor === 'ground'}><span>01</span> Ground floor</button>
          <button className={floor === 'upper' ? 'floor-tab floor-tab--active' : 'floor-tab'} onClick={() => selectFloor('upper')} role="tab" aria-selected={floor === 'upper'}><span>02</span> First floor</button>
        </div>
        <div className="room-list-label"><span>{floor === 'ground' ? 'GROUND FLOOR' : 'FIRST FLOOR'}</span><span>{String(visibleRooms.length).padStart(2, '0')} SPACES</span></div>
        <div className="room-list">
          {visibleRooms.map((room, index) => <button key={room.id} className={`room-link ${selectedRoom?.id === room.id ? 'room-link--active' : ''}`} onClick={() => selectRoom(room)}>
            <span className="room-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="room-name">{room.name}</span>
            <ChevronRight className="room-chevron" size={15} strokeWidth={1.5} />
          </button>)}
        </div>
        <button className="garden-link" onClick={() => selectRoom(rooms.find((room) => room.id === 'garden')!)}><span className="garden-link-icon"><Sun size={15} /></span><span>Pool & garden</span><ArrowDownRight size={15} /></button>
      </aside>

      <div className="room-caption">
        <div className="caption-top"><span className="caption-mark" /> PRIVATE TOUR <span className="caption-separator">/</span> {floor === 'ground' ? 'GROUND FLOOR' : 'FIRST FLOOR'}</div>
        <h3>{activeRoomName}</h3>
        <p>{selectedRoom?.description ?? 'A quiet composition of natural materials, open space, and Mediterranean light.'}</p>
      </div>

      <div className="bottom-controls">
        <div className="mode-control" role="group" aria-label="Camera mode">
          {modes.map(({ id, label, icon: Icon }) => <button key={id} className={`mode-button ${mode === id ? 'mode-button--active' : ''}`} onClick={() => setExperienceMode(id)} aria-pressed={mode === id}>
            <Icon size={15} strokeWidth={1.65} /><span>{label}</span>
          </button>)}
        </div>
        <div className="control-hint">
          {mode === 'first-person' ? <><span className="keycap">W</span><span className="keycap">A</span><span className="keycap">S</span><span className="keycap">D</span><span className="hint-copy">TO WALK</span><span className="hint-separator" /><span className="hint-mouse"><ArrowLeftRight size={14} /></span><span className="hint-copy">LOOK AROUND</span><span className="hint-separator" /><span className="keycap keycap--wide">ESC</span><span className="hint-copy">EXIT</span></> : <><span className="hint-mouse"><ArrowLeftRight size={14} /></span><span className="hint-copy">DRAG TO EXPLORE</span><span className="hint-separator" /><span className="keycap">+</span><span className="keycap">−</span><span className="hint-copy">ZOOM</span></>}
        </div>
      </div>

      <div className="tour-status"><span className="status-line" /><span>{mode === 'first-person' ? 'FIRST-PERSON WALK' : mode === 'architecture' ? 'ARCHITECTURAL VIEW' : 'INTERACTIVE 3D TOUR'}</span><span className="status-separator">·</span><span>{night ? 'AFTER DARK' : 'DAYLIGHT'}</span></div>
    </>}

    {interfaceVisible && !entered && <div className="landing-utility">
      <button onClick={() => setNight((value) => !value)} aria-label="Toggle lighting mood">{night ? <Sun size={15} /> : <Moon size={15} />}<span>{night ? 'DAYLIGHT' : 'NIGHT MOOD'}</span></button>
      <button onClick={toggleFullscreen} aria-label="Toggle fullscreen"><Maximize2 size={15} /><span>{fullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN'}</span></button>
      <button onClick={() => setInterfaceVisible(false)} aria-label="Hide interface"><Eye size={15} /><span>HIDE INTERFACE</span></button>
    </div>}

    {interfaceVisible && !entered && <div className="welcome-mode-note"><span>DRAG TO EXPLORE</span></div>}
  </main>
}

export default App
