import { useLayoutEffect, useMemo, useRef } from 'react'
import { Box, Cylinder, MeshReflectorMaterial, RoundedBox, Sphere } from '@react-three/drei'
import * as THREE from 'three'

const grass = new THREE.MeshStandardMaterial({ color: '#4c6349', roughness: 1 })
const tile = new THREE.MeshStandardMaterial({ color: '#c8c1b4', roughness: 0.72 })
const timber = new THREE.MeshStandardMaterial({ color: '#76583e', roughness: 0.6 })
const metal = new THREE.MeshStandardMaterial({ color: '#303734', roughness: 0.34, metalness: 0.62 })
const leafMats = [
  new THREE.MeshStandardMaterial({ color: '#52684e', roughness: 0.9 }),
  new THREE.MeshStandardMaterial({ color: '#687b5d', roughness: 0.92 }),
  new THREE.MeshStandardMaterial({ color: '#425842', roughness: 0.9 }),
]

function PalmTree({ position, scale = 1, seed = 0 }: { position: [number, number, number]; scale?: number; seed?: number }) {
  const fronds = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ angle: (i / 9) * Math.PI * 2 + seed, length: 1.8 + ((i + seed * 2) % 3) * 0.16 })), [seed])
  return <group position={position} scale={scale}>
    <Cylinder args={[0.18, 0.33, 5.4, 12, 8]} position={[0, 2.65, 0]} rotation={[0.03, 0, -0.04]} material={new THREE.MeshStandardMaterial({ color: '#8c765c', roughness: 0.94 })} castShadow receiveShadow />
    {Array.from({ length: 8 }, (_, index) => <Cylinder key={index} args={[0.337 - index * 0.022, 0.337 - index * 0.022, 0.07, 12]} position={[0, 0.4 + index * 0.62, 0]} material={new THREE.MeshStandardMaterial({ color: index % 2 ? '#89745b' : '#a38b6e', roughness: 1 })} />)}
    {fronds.map((frond, index) => <group key={index} position={[0, 5.25, 0]} rotation={[0.25 + (index % 3) * 0.08, frond.angle, 0.13]}>
      <Cylinder args={[0.026, 0.045, frond.length, 7]} rotation={[0, 0, Math.PI / 2]} position={[frond.length * 0.42, -0.38, 0]} material={leafMats[index % leafMats.length]} castShadow />
    </group>)}
    <PalmLeaves fronds={fronds} />
  </group>
}

function PalmLeaves({ fronds }: { fronds: Array<{ angle: number; length: number }> }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const leaves = useMemo(() => {
    const instances: Array<{ matrix: THREE.Matrix4; color: THREE.Color }> = []
    const object = new THREE.Object3D()
    for (let index = 0; index < fronds.length; index += 1) {
      const frond = fronds[index]
      const baseRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25 + (index % 3) * 0.08, frond.angle, 0.13))
      for (let leaf = 0; leaf < 8; leaf += 1) {
        const x = 0.25 + leaf * (frond.length - 0.35) / 8
        for (const side of [-1, 1]) {
          const leafRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(side * 0.18, 0, -0.4 - leaf * 0.04))
          object.position.set(x + 0.12, -0.27 - leaf * 0.035, side * 0.17).applyQuaternion(baseRotation).add(new THREE.Vector3(0, 5.25, 0))
          object.quaternion.copy(baseRotation).multiply(leafRotation)
          object.scale.set(0.52 - leaf * 0.025, 0.025, 0.1)
          object.updateMatrix()
          instances.push({ matrix: object.matrix.clone(), color: leafMats[(index + leaf) % leafMats.length].color.clone() })
        }
      }
    }
    return instances
  }, [fronds])

  useLayoutEffect(() => {
    if (!mesh.current) return
    leaves.forEach((leaf, index) => {
      mesh.current!.setMatrixAt(index, leaf.matrix)
      mesh.current!.setColorAt(index, leaf.color)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [leaves])

  return <instancedMesh ref={mesh} args={[undefined, undefined, leaves.length]} castShadow receiveShadow>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial color="#ffffff" roughness={0.9} />
  </instancedMesh>
}

function Shrub({ position, scale = 1, tone = 0 }: { position: [number, number, number]; scale?: number; tone?: number }) {
  return <group position={position} scale={scale}>
    <Cylinder args={[0.42, 0.55, 0.42, 18]} position={[0, 0.21, 0]} material={new THREE.MeshStandardMaterial({ color: '#82725e', roughness: 0.95 })} />
    {[
      [-0.22, 0.54, 0], [0.2, 0.62, 0.08], [0, 0.78, -0.18], [0.1, 0.48, 0.24], [-0.1, 0.54, -0.24],
    ].map(([x, y, z], index) => <Sphere key={index} args={[0.37, 12, 10]} position={[x, y, z]} scale={[1.05, 0.82, 1]} material={leafMats[(tone + index) % leafMats.length]} castShadow receiveShadow />)}
  </group>
}

function GardenLight({ position, night }: { position: [number, number, number]; night: boolean }) {
  return <group position={position}>
    <Cylinder args={[0.06, 0.1, 0.85, 12]} position={[0, 0.43, 0]} material={metal} castShadow />
    <Sphere args={[0.095, 12, 10]} position={[0, 0.88, 0]} material={new THREE.MeshStandardMaterial({ color: '#ffebc9', emissive: '#ffd19a', emissiveIntensity: night ? 3 : 0.18 })} />
    {night && <pointLight color="#ffcf91" intensity={0.55} distance={4} position={[0, 0.9, 0]} />}
  </group>
}

function Pool() {
  return <group>
    {/* Four limestone deck runs leave the water basin open above the coping. */}
    <Box args={[1.7, 0.22, 9.2]} position={[-1.35, -0.02, -13.25]} material={tile} receiveShadow />
    <Box args={[1.7, 0.22, 9.2]} position={[11.75, -0.02, -13.25]} material={tile} receiveShadow />
    <Box args={[11.4, 0.22, 1.45]} position={[5.2, -0.02, -17.125]} material={tile} receiveShadow />
    <Box args={[11.4, 0.22, 1.45]} position={[5.2, -0.02, -9.375]} material={tile} receiveShadow />
    <Box args={[11.4, 0.5, 6.3]} position={[5.2, -0.27, -13.25]} material={new THREE.MeshStandardMaterial({ color: '#303c3b', roughness: 0.24, metalness: 0.3 })} castShadow receiveShadow />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.2, 0.005, -13.25]}>
      <planeGeometry args={[11.05, 5.95, 1, 1]} />
      <MeshReflectorMaterial
        color="#6faaa9"
        roughness={0.14}
        metalness={0.23}
        mirror={0.62}
        blur={[420, 100]}
        mixBlur={0.86}
        mixStrength={0.95}
        resolution={512}
        depthScale={0.18}
        minDepthThreshold={0.28}
        maxDepthThreshold={1.2}
        reflectorOffset={0.02}
      />
    </mesh>
    {/* Sun shelf, submerged steps and underwater lights */}
    <Box args={[2.3, 0.12, 1.25]} position={[1.15, 0.0, -15.65]} material={new THREE.MeshStandardMaterial({ color: '#93b9b4', roughness: 0.2 })} />
    {[0, 1, 2].map((i) => <Box key={i} args={[0.55, 0.1, 0.45]} position={[9.8 - i * 0.17, -0.16 + i * 0.13, -15.25 + i * 0.42]} material={tile} />)}
    {[-15.4, -11.1].map((z) => <group key={z} position={[10.82, -0.05, z]}>
      <Sphere args={[0.13, 12, 10]} material={new THREE.MeshStandardMaterial({ color: '#bce4db', emissive: '#87d4d1', emissiveIntensity: 1.3 })} />
      <pointLight color="#83d8d5" intensity={0.7} distance={5} />
    </group>)}
    {/* Two submerged loungers */}
    {[-0.8, 0.7].map((x) => <group key={x} position={[x, 0.05, -15.65]} rotation={[-0.1, -0.14, -0.08]}>
      <RoundedBox args={[0.76, 0.12, 1.75]} radius={0.09} smoothness={3} material={new THREE.MeshStandardMaterial({ color: '#e6dfd4', roughness: 0.82 })} castShadow />
      <Box args={[0.76, 0.12, 0.62]} position={[0, 0.23, -0.48]} rotation={[-0.35, 0, 0]} material={new THREE.MeshStandardMaterial({ color: '#e6dfd4', roughness: 0.84 })} castShadow />
    </group>)}
  </group>
}

function Pergola() {
  return <group position={[-4.8, 0, -12.9]}>
    {[-2.6, 2.6].map((x) => [-1.8, 1.8].map((z) => <Box key={`${x}-${z}`} args={[0.2, 3.15, 0.2]} position={[x, 1.57, z]} material={timber} castShadow receiveShadow />))}
    <Box args={[5.45, 0.22, 0.24]} position={[0, 3.15, -1.8]} material={timber} castShadow />
    <Box args={[5.45, 0.22, 0.24]} position={[0, 3.15, 1.8]} material={timber} castShadow />
    {Array.from({ length: 9 }, (_, i) => <Box key={i} args={[0.18, 0.18, 3.75]} position={[-2.3 + i * 0.575, 3.23, 0]} material={timber} castShadow />)}
    {/* Deep lounge seating */}
    <RoundedBox args={[3.1, 0.45, 0.88]} radius={0.12} smoothness={4} position={[0, 0.53, 0.2]} material={new THREE.MeshStandardMaterial({ color: '#c6b8a5', roughness: 0.93 })} castShadow />
    <RoundedBox args={[3.05, 0.75, 0.25]} radius={0.1} smoothness={4} position={[0, 0.92, -0.12]} material={new THREE.MeshStandardMaterial({ color: '#c6b8a5', roughness: 0.93 })} castShadow />
    {[-0.9, 0, 0.9].map((x) => <RoundedBox key={x} args={[0.75, 0.18, 0.55]} radius={0.08} smoothness={3} position={[x, 0.82, 0.35]} material={new THREE.MeshStandardMaterial({ color: '#e4dacc', roughness: 0.98 })} />)}
    <Box args={[1.45, 0.12, 0.75]} position={[0, 0.62, 1.42]} material={tile} castShadow />
    {[-1.18, 1.18].map((x) => <Box key={x} args={[0.08, 0.42, 0.08]} position={[x, 0.28, 1.42]} material={metal} />)}
    <Cylinder args={[0.2, 0.2, 0.32, 20]} position={[2.15, 0.22, 1.2]} material={new THREE.MeshStandardMaterial({ color: '#b9a486', roughness: 0.83 })} castShadow />
    <Sphere args={[0.13, 16, 12]} position={[2.15, 0.5, 1.2]} material={new THREE.MeshStandardMaterial({ color: '#8d987f', roughness: 0.9 })} />
  </group>
}

function OutdoorDining() {
  return <group position={[11.8, 0, -9.2]}>
    <RoundedBox args={[2.5, 0.13, 1.42]} radius={0.08} smoothness={3} position={[0, 0.82, 0]} material={timber} castShadow />
    {[-0.95, 0.95].map((x) => [-0.45, 0.45].map((z) => <Cylinder key={`${x}-${z}`} args={[0.04, 0.05, 0.75, 10]} position={[x, 0.42, z]} material={metal} />))}
    {[-1.05, 1.05].map((x) => <group key={x} position={[x, 0, 0]}>
      <RoundedBox args={[0.62, 0.14, 0.62]} radius={0.08} smoothness={3} position={[0, 0.48, 0.55]} material={new THREE.MeshStandardMaterial({ color: '#ded6ca', roughness: 0.9 })} />
      <RoundedBox args={[0.62, 0.62, 0.12]} radius={0.07} smoothness={3} position={[0, 0.79, 0.82]} material={new THREE.MeshStandardMaterial({ color: '#ded6ca', roughness: 0.9 })} />
      {[-0.2, 0.2].map((leg) => <Cylinder key={leg} args={[0.025, 0.03, 0.47, 8]} position={[leg, 0.24, 0.74]} material={metal} />)}
    </group>)}
  </group>
}

function Boundary() {
  return <group>
    {[-20, 20].map((x) => <group key={x}>
      <Box args={[0.18, 1.9, 38]} position={[x, 0.95, -2]} material={new THREE.MeshStandardMaterial({ color: '#b8b2a6', roughness: 0.88 })} castShadow />
      {Array.from({ length: 25 }, (_, i) => <Box key={i} args={[0.2, 1.25, 0.07]} position={[x, 0.66, -20 + i * 1.5]} material={metal} />)}
    </group>)}
    <Box args={[40, 1.65, 0.2]} position={[0, 0.82, -21]} material={new THREE.MeshStandardMaterial({ color: '#b8b2a6', roughness: 0.88 })} />
    {/* Private gate */}
    <Box args={[6.4, 2.45, 0.18]} position={[0, 1.23, 20]} material={metal} castShadow />
    {Array.from({ length: 28 }, (_, i) => <Box key={i} args={[0.045, 2.2, 0.25]} position={[-3.1 + i * 0.23, 1.22, 19.9]} material={metal} />)}
    {[-3.45, 3.45].map((x) => <Box key={x} args={[0.45, 3.2, 0.45]} position={[x, 1.6, 20]} material={new THREE.MeshStandardMaterial({ color: '#aaa395', roughness: 0.7 })} castShadow />)}
  </group>
}

function Driveway() {
  return <group>
    <Box args={[8.6, 0.12, 10.8]} position={[0, -0.015, 13.5]} material={new THREE.MeshStandardMaterial({ color: '#aaa69c', roughness: 0.74 })} receiveShadow />
    {Array.from({ length: 11 }, (_, i) => <Box key={i} args={[0.035, 0.015, 10.5]} position={[-4 + i * 0.8, 0.05, 13.5]} material={new THREE.MeshStandardMaterial({ color: '#88867f', roughness: 0.9 })} />)}
    {/* Entry walk, floating limestone pads */}
    {Array.from({ length: 6 }, (_, i) => <RoundedBox key={i} args={[2.3, 0.1, 0.78]} radius={0.07} smoothness={3} position={[0, 0.03, 7.9 + i * 1.72]} material={tile} castShadow receiveShadow />)}
    {[-3.8, 3.8].map((x) => <Box key={x} args={[0.22, 0.3, 0.55]} position={[x, 0.14, 18.5]} material={new THREE.MeshStandardMaterial({ color: '#d6cdbb', roughness: 0.78 })} />)}
  </group>
}

export function Landscape({ night }: { night: boolean }) {
  const palms: Array<[number, number, number, number]> = [
    [-15.5, 0, -11, 1.1], [-15, 0, 3, 0.9], [15.6, 0, -15.2, 1.12], [16, 0, 3, 0.95],
    [-8.5, 0, -17.4, 0.75], [2.2, 0, -19.4, 0.82], [15.1, 0, -5, 0.8], [-15.4, 0, -5.6, 0.82],
  ]
  return (
    <group>
      <Box args={[46, 0.18, 48]} position={[0, -0.2, -1]} material={grass} receiveShadow />
      {/* Garden planting beds */}
      <Box args={[3.6, 0.2, 13]} position={[-14.2, -0.02, -1.5]} material={new THREE.MeshStandardMaterial({ color: '#8b806e', roughness: 0.9 })} />
      <Box args={[3.6, 0.2, 13]} position={[14.2, -0.02, -1.5]} material={new THREE.MeshStandardMaterial({ color: '#8b806e', roughness: 0.9 })} />
      {palms.map(([x, y, z, scale], index) => <PalmTree key={index} position={[x, y, z]} scale={scale} seed={index * 0.47} />)}
      {[-13, -11, -9, -7, 7, 9, 11, 13].map((x, i) => <Shrub key={x} position={[x, 0, -4.8 + (i % 2) * 1.7]} scale={0.8 + (i % 3) * 0.12} tone={i} />)}
      {[-17, -13, -9, -5, 5, 9, 13, 17].map((x, i) => <Shrub key={`back-${x}`} position={[x, 0, -19.2]} scale={0.8 + (i % 2) * 0.18} tone={i + 1} />)}
      <Pool />
      <Pergola />
      <OutdoorDining />
      <Boundary />
      <Driveway />
      {/* Stepping stones from the garden doors to pool deck */}
      {Array.from({ length: 7 }, (_, i) => <RoundedBox key={i} args={[1.5, 0.1, 1.12]} radius={0.08} smoothness={3} position={[0.8 + i * 1.08, 0.02, -7.8 - i * 0.48]} rotation={[0, -0.08, 0]} material={tile} castShadow receiveShadow />)}
      {/* Low landscape lights trace the pool and arrival path */}
      {[[-1.8, 0, -8.9], [-1.5, 0, -13], [12.2, 0, -11], [12.4, 0, -16], [-3.4, 0, -15.5], [4.5, 0, 8.3], [-4.2, 0, 8.3], [4.2, 0, 17.4], [-4.2, 0, 17.4]].map((position, index) => <GardenLight key={index} position={position as [number, number, number]} night={night} />)}
    </group>
  )
}
