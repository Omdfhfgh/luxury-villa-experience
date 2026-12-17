import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sky } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { Architecture, interiorWallPieces } from './Architecture'
import { Interiors } from './Interiors'
import { Landscape } from './Landscape'
import type { Room } from '../lib/rooms'

export type CameraMode = 'orbit' | 'first-person' | 'architecture'

type VillaSceneProps = {
  mode: CameraMode
  room: Room | null
  night: boolean
  resetSignal: number
  onModeChange: (mode: CameraMode) => void
  onReady: () => void
}

type Transition = {
  position: THREE.Vector3
  target: THREE.Vector3
  destination: THREE.Vector3
  destinationTarget: THREE.Vector3
}

const furnitureColliders = [
  // Ground floor: primary furniture footprints.
  { x: -8.1, z: -1.3, w: 3.8, d: 1.25, floor: 'ground' },
  { x: -10.3, z: -4.05, w: 1.1, d: 2.7, floor: 'ground' },
  { x: -7.55, z: -3.2, w: 1.8, d: 1.05, floor: 'ground' },
  { x: 6.25, z: -3.85, w: 3.05, d: 1.65, floor: 'ground' },
  { x: 10.9, z: -4.25, w: 0.9, d: 5.9, floor: 'ground' },
  { x: 7.35, z: 1.5, w: 4.2, d: 3.4, floor: 'ground' },
  { x: -9.6, z: 2.55, w: 3.4, d: 3.4, floor: 'ground' },
  { x: -4.5, z: 6.8, w: 1.6, d: 1.6, floor: 'ground' },
  // Upper floor.
  { x: -9.3, z: -3.55, w: 3.7, d: 3.2, floor: 'upper' },
  { x: 8.2, z: -3.55, w: 3.2, d: 3.2, floor: 'upper' },
  { x: 8.1, z: 3.85, w: 3.1, d: 3.3, floor: 'upper' },
  { x: -8.1, z: 3.7, w: 3.8, d: 1.3, floor: 'upper' },
  { x: -7.7, z: 5.45, w: 1.9, d: 1.05, floor: 'upper' },
  // Garden furnishings and pool basin.
  { x: 5.2, z: -13.25, w: 11.9, d: 6.8, floor: 'ground' },
  { x: -4.8, z: -12.9, w: 6.0, d: 5.2, floor: 'ground' },
  { x: 11.8, z: -9.2, w: 3.8, d: 3.1, floor: 'ground' },
]

function expandedRectCollision(x: number, z: number, radius: number, cx: number, cz: number, width: number, depth: number) {
  const closestX = THREE.MathUtils.clamp(x, cx - width / 2, cx + width / 2)
  const closestZ = THREE.MathUtils.clamp(z, cz - depth / 2, cz + depth / 2)
  return (x - closestX) ** 2 + (z - closestZ) ** 2 < radius ** 2
}

function canOccupy(x: number, z: number, level: 'ground' | 'upper') {
  const radius = 0.34
  if (x < -19.3 || x > 19.3 || z < -20.3 || z > 18.9) return false

  // Solid glass elevations have only one walk-through opening on each long side.
  if (x < -11.45 && z > -7.25 && z < 7.25) return false
  if (x > 11.45 && z > -7.25 && z < 7.25) return false
  if (z < -6.55 && Math.abs(x) > 1.72 && Math.abs(x) < 12.2) return false
  if (z > 6.55 && Math.abs(x) > 1.42 && Math.abs(x) < 12.2) return false

  for (const wall of interiorWallPieces) {
    if (wall.level !== level) continue
    if (expandedRectCollision(x, z, radius, wall.x, wall.z, wall.width, wall.depth)) return false
  }
  for (const obstacle of furnitureColliders) {
    if (obstacle.floor !== level) continue
    if (expandedRectCollision(x, z, radius, obstacle.x, obstacle.z, obstacle.w, obstacle.d)) return false
  }
  return true
}

function CameraRig({ mode, room, onModeChange, resetSignal }: Pick<VillaSceneProps, 'mode' | 'room' | 'resetSignal' | 'onModeChange'>) {
  const { camera, gl } = useThree()
  const orbit = useRef<OrbitControlsImpl>(null)
  const transition = useRef<Transition | null>(null)
  const keys = useRef(new Set<string>())
  const yaw = useRef(0)
  const pitch = useRef(0)
  const pointerDragging = useRef(false)
  const previousPointer = useRef({ x: 0, y: 0 })
  const moveSpeed = useRef(4.2)

  const cameraDestination = useMemo(() => {
    if (room) return {
      position: new THREE.Vector3(...room.position),
      target: new THREE.Vector3(...room.lookAt),
    }
    if (mode === 'architecture') return {
      position: new THREE.Vector3(30, 28, -35),
      target: new THREE.Vector3(0, 1.8, -3),
    }
    if (mode === 'first-person') return {
      position: new THREE.Vector3(0, 1.65, 5.2),
      target: new THREE.Vector3(0, 1.65, 0),
    }
    return {
      position: new THREE.Vector3(25, 19, 26),
      target: new THREE.Vector3(0, 1.3, -1),
    }
  }, [mode, room])

  useEffect(() => {
    const direction = cameraDestination.target.clone().sub(cameraDestination.position).normalize()
    yaw.current = Math.atan2(direction.x, -direction.z)
    pitch.current = Math.asin(THREE.MathUtils.clamp(direction.y, -0.9, 0.9))
    transition.current = {
      position: camera.position.clone(),
      target: orbit.current?.target?.clone() ?? cameraDestination.target.clone(),
      destination: cameraDestination.position,
      destinationTarget: cameraDestination.target,
    }
  }, [camera, cameraDestination, resetSignal])

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(event.code)) {
        event.preventDefault()
        keys.current.add(event.code)
      }
      if (event.code === 'Escape' && mode === 'first-person') onModeChange('orbit')
    }
    const keyUp = (event: KeyboardEvent) => keys.current.delete(event.code)
    const pointerDown = (event: PointerEvent) => {
      if (mode !== 'first-person' || event.target !== gl.domElement) return
      pointerDragging.current = true
      previousPointer.current = { x: event.clientX, y: event.clientY }
    }
    const pointerUp = () => { pointerDragging.current = false }
    const mouseMove = (event: MouseEvent) => {
      if (mode !== 'first-person') return
      const locked = document.pointerLockElement === gl.domElement
      if (!locked && !pointerDragging.current) return
      const deltaX = locked ? event.movementX : event.clientX - previousPointer.current.x
      const deltaY = locked ? event.movementY : event.clientY - previousPointer.current.y
      previousPointer.current = { x: event.clientX, y: event.clientY }
      yaw.current -= deltaX * 0.0022
      pitch.current = THREE.MathUtils.clamp(pitch.current - deltaY * 0.0018, -1.28, 1.28)
    }
    const pointerChange = () => {
      if (mode === 'first-person' && document.pointerLockElement !== gl.domElement) onModeChange('orbit')
    }
    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('pointerdown', pointerDown)
    window.addEventListener('pointerup', pointerUp)
    window.addEventListener('mousemove', mouseMove)
    document.addEventListener('pointerlockchange', pointerChange)
    return () => {
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('pointerdown', pointerDown)
      window.removeEventListener('pointerup', pointerUp)
      window.removeEventListener('mousemove', mouseMove)
      document.removeEventListener('pointerlockchange', pointerChange)
    }
  }, [gl, mode, onModeChange])

  useEffect(() => {
    pointerDragging.current = false
    if (mode === 'first-person') moveSpeed.current = 4.2
    else if (document.pointerLockElement === gl.domElement) {
      document.exitPointerLock?.()
    }
  }, [gl, mode])

  useEffect(() => {
    if (orbit.current) orbit.current.enabled = mode === 'orbit'
  }, [mode])

  useFrame((_, delta) => {
    const activeTransition = transition.current
    if (activeTransition) {
      const alpha = 1 - Math.exp(-delta * 2.35)
      camera.position.lerp(activeTransition.destination, alpha)
      if (orbit.current) orbit.current.target.lerp(activeTransition.destinationTarget, alpha)
      if (mode !== 'orbit') {
        const look = activeTransition.destinationTarget.clone().lerp(camera.position, 0)
        camera.lookAt(look)
      }
      if (camera.position.distanceTo(activeTransition.destination) < 0.035) {
        camera.position.copy(activeTransition.destination)
        if (orbit.current) orbit.current.target.copy(activeTransition.destinationTarget)
        camera.lookAt(activeTransition.destinationTarget)
        transition.current = null
      }
    }

    if (mode === 'first-person' && !transition.current) {
      const input = keys.current
      const forwardInput = Number(input.has('KeyW') || input.has('ArrowUp')) - Number(input.has('KeyS') || input.has('ArrowDown'))
      const sideInput = Number(input.has('KeyD') || input.has('ArrowRight')) - Number(input.has('KeyA') || input.has('ArrowLeft'))
      if (forwardInput || sideInput) {
        const forward = new THREE.Vector3(Math.sin(yaw.current), 0, -Math.cos(yaw.current))
        const right = new THREE.Vector3(Math.cos(yaw.current), 0, Math.sin(yaw.current))
        const movement = forward.multiplyScalar(forwardInput).add(right.multiplyScalar(sideInput)).normalize().multiplyScalar(moveSpeed.current * delta)
        const nextX = camera.position.x + movement.x
        const nextZ = camera.position.z + movement.z
        const inStair = Math.abs(nextX) < 1.18 && nextZ > -3.55 && nextZ < 2.28
        const currentLevel = camera.position.y > 3.45 ? 'upper' : 'ground'
        const nextLevel = inStair ? (nextZ < -1.0 ? 'upper' : 'ground') : currentLevel
        if (canOccupy(nextX, camera.position.z, nextLevel)) camera.position.x = nextX
        if (canOccupy(camera.position.x, nextZ, nextLevel)) camera.position.z = nextZ

        if (Math.abs(camera.position.x) < 1.18 && camera.position.z > -3.55 && camera.position.z < 2.28) {
          const progress = THREE.MathUtils.clamp((2.0 - camera.position.z) / 5.35, 0, 1)
          camera.position.y = 1.65 + progress * 4.2
        } else {
          camera.position.y = camera.position.y > 3.45 ? 5.85 : 1.65
        }
      }
      camera.rotation.order = 'YXZ'
      camera.rotation.y = yaw.current
      camera.rotation.x = pitch.current
    }
    if (orbit.current && mode === 'orbit') orbit.current.update()
  })

  return <OrbitControls ref={orbit} makeDefault enabled={mode === 'orbit'} enableDamping dampingFactor={0.07} minDistance={8} maxDistance={58} maxPolarAngle={Math.PI / 2.02} target={[0, 1.3, -1]} />
}

function SceneContent({ mode, room, night, resetSignal, onModeChange, onReady }: VillaSceneProps) {
  useEffect(() => { onReady() }, [onReady])
  return <>
    <color attach="background" args={[night ? '#172027' : '#d7e0de']} />
    {!night && <Sky distance={450000} sunPosition={[32, 24, 18]} inclination={0.48} azimuth={0.24} turbidity={7} rayleigh={0.45} mieCoefficient={0.004} mieDirectionalG={0.84} />}
    <ambientLight intensity={night ? 0.3 : 0.78} color={night ? '#a9bfd0' : '#fff5e9'} />
    <hemisphereLight intensity={night ? 0.3 : 0.72} color={night ? '#8298b0' : '#fff6e9'} groundColor={night ? '#29352f' : '#736c5d'} />
    <directionalLight
      position={night ? [-10, 18, 6] : [22, 28, 15]}
      intensity={night ? 0.55 : 3.2}
      color={night ? '#a8c6ff' : '#fff2dc'}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-26}
      shadow-camera-right={26}
      shadow-camera-top={26}
      shadow-camera-bottom={-26}
      shadow-bias={-0.00018}
      shadow-normalBias={0.025}
    />
    <fog attach="fog" args={[night ? '#172027' : '#d7e0de', night ? 48 : 75, 140]} />
    <Architecture night={night} />
    <Interiors night={night} />
    <Landscape night={night} />
    <CameraRig mode={mode} room={room} resetSignal={resetSignal} onModeChange={onModeChange} />
  </>
}

export function VillaScene({ mode, room, night, resetSignal, onModeChange, onReady }: VillaSceneProps) {
  return <Canvas
    shadows
    dpr={[1, 1.55]}
    camera={{ position: [25, 19, 26], fov: 42, near: 0.1, far: 200 }}
    gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
    onCreated={({ gl }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping
      gl.toneMappingExposure = 1.06
      gl.outputColorSpace = THREE.SRGBColorSpace
    }}
  >
    <Suspense fallback={null}>
      <SceneContent mode={mode} room={room} night={night} resetSignal={resetSignal} onModeChange={onModeChange} onReady={onReady} />
    </Suspense>
  </Canvas>
}
