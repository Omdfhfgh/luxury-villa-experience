import { Box, Cylinder, RoundedBox, Sphere } from '@react-three/drei'
import * as THREE from 'three'

const oak = new THREE.MeshStandardMaterial({ color: '#77583e', roughness: 0.48 })
const walnut = new THREE.MeshStandardMaterial({ color: '#49392e', roughness: 0.42 })
const ivory = new THREE.MeshStandardMaterial({ color: '#e7e1d6', roughness: 0.82 })
const linen = new THREE.MeshStandardMaterial({ color: '#c7b9a4', roughness: 0.9 })
const dark = new THREE.MeshStandardMaterial({ color: '#282a28', roughness: 0.32, metalness: 0.4 })
const brass = new THREE.MeshStandardMaterial({ color: '#aa895c', roughness: 0.3, metalness: 0.72 })
const marble = new THREE.MeshStandardMaterial({ color: '#dad4ca', roughness: 0.22, metalness: 0.04 })
const glowMat = new THREE.MeshStandardMaterial({ color: '#ffedcf', emissive: '#ffc989', emissiveIntensity: 1.2, roughness: 0.3 })
const glass = new THREE.MeshPhysicalMaterial({ color: '#d9e7e4', roughness: 0.12, metalness: 0.08, transmission: 0.3, transparent: true, opacity: 0.34, thickness: 0.1 })

function Cushion({ position, width = 0.58, color = '#d1c5b3' }: { position: [number, number, number]; width?: number; color?: string }) {
  return <RoundedBox args={[width, 0.18, 0.53]} radius={0.08} smoothness={3} position={position} material={new THREE.MeshStandardMaterial({ color, roughness: 0.95 })} castShadow />
}

function Sofa({ position, rotation = 0, width = 2.8, color = '#e2dbd0' }: { position: [number, number, number]; rotation?: number; width?: number; color?: string }) {
  const cushionCount = Math.max(2, Math.round(width / 0.82))
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RoundedBox args={[width, 0.45, 0.92]} radius={0.11} smoothness={4} position={[0, 0.47, 0]} material={new THREE.MeshStandardMaterial({ color, roughness: 0.93 })} castShadow receiveShadow />
      <RoundedBox args={[width - 0.12, 0.72, 0.28]} radius={0.1} smoothness={4} position={[0, 0.88, -0.32]} material={new THREE.MeshStandardMaterial({ color, roughness: 0.93 })} castShadow />
      {[-width / 2 + 0.12, width / 2 - 0.12].map((x) => <RoundedBox key={x} args={[0.26, 0.55, 0.82]} radius={0.1} smoothness={4} position={[x, 0.56, 0]} material={new THREE.MeshStandardMaterial({ color, roughness: 0.9 })} castShadow />)}
      {Array.from({ length: cushionCount }, (_, index) => {
        const gap = (width - 0.56) / cushionCount
        return <Cushion key={index} position={[-width / 2 + 0.28 + gap * index + gap / 2, 0.76, 0.02]} width={Math.min(0.66, gap - 0.08)} />
      })}
      {[-width / 2 + 0.32, width / 2 - 0.32].map((x) => [-0.28, 0.28].map((z) => <Cylinder key={`${x}-${z}`} args={[0.035, 0.045, 0.32, 10]} position={[x, 0.16, z]} material={oak} castShadow />))}
    </group>
  )
}

function CoffeeTable({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <RoundedBox args={[1.55, 0.12, 0.78]} radius={0.09} smoothness={4} position={[0, 0.55, 0]} material={marble} castShadow receiveShadow />
    <Cylinder args={[0.26, 0.32, 0.42, 24]} position={[0, 0.28, 0]} material={oak} castShadow />
    <Cylinder args={[0.09, 0.09, 0.04, 20]} position={[0.36, 0.64, 0]} material={brass} />
    <Sphere args={[0.09, 16, 12]} position={[-0.37, 0.68, -0.08]} material={new THREE.MeshStandardMaterial({ color: '#8d9a83', roughness: 0.8 })} />
  </group>
}

function MediaWall({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <Box args={[3.9, 2.5, 0.22]} position={[0, 1.4, 0]} material={new THREE.MeshStandardMaterial({ color: '#b9b2a7', roughness: 0.75 })} castShadow />
    <Box args={[2.9, 1.38, 0.12]} position={[0, 1.65, 0.18]} material={dark} />
    <Box args={[3.6, 0.22, 0.55]} position={[0, 0.56, 0.12]} material={oak} castShadow />
    {[-1.4, -0.9, 0.9, 1.4].map((x) => <Box key={x} args={[0.035, 0.76, 0.05]} position={[x, 1.45, 0.34]} material={brass} />)}
    <Box args={[0.42, 0.06, 0.05]} position={[1.15, 1.1, 0.3]} material={glowMat} />
  </group>
}

function DiningSet({ position, rotation = 0, seats = 6 }: { position: [number, number, number]; rotation?: number; seats?: number }) {
  const chairs = Array.from({ length: seats }, (_, index) => {
    const angle = (index / seats) * Math.PI * 2
    return [Math.cos(angle) * 1.52, Math.sin(angle) * 0.9] as const
  })
  return <group position={position} rotation={[0, rotation, 0]}>
    <RoundedBox args={[2.65, 0.15, 1.55]} radius={0.07} smoothness={3} position={[0, 0.84, 0]} material={oak} castShadow receiveShadow />
    {[-1.02, 1.02].map((x) => [-0.48, 0.48].map((z) => <Cylinder key={`${x}-${z}`} args={[0.045, 0.06, 0.74, 10]} position={[x, 0.41, z]} material={brass} castShadow />))}
    {chairs.map(([x, z], index) => <group key={index} position={[x, 0, z]} rotation={[0, Math.atan2(-x, -z), 0]}>
      <RoundedBox args={[0.6, 0.14, 0.58]} radius={0.08} smoothness={3} position={[0, 0.49, 0]} material={linen} castShadow />
      <RoundedBox args={[0.58, 0.65, 0.12]} radius={0.07} smoothness={3} position={[0, 0.81, -0.22]} material={linen} castShadow />
      {[-0.2, 0.2].map((leg) => <Cylinder key={leg} args={[0.025, 0.03, 0.48, 8]} position={[leg, 0.25, 0.18]} material={dark} />)}
      <Cylinder args={[0.025, 0.03, 0.48, 8]} position={[0, 0.25, -0.2]} material={dark} />
    </group>)}
    <Cylinder args={[0.13, 0.12, 0.24, 18]} position={[0.1, 1.03, 0]} material={brass} />
    <Sphere args={[0.1, 16, 12]} position={[0.1, 1.18, 0]} material={new THREE.MeshStandardMaterial({ color: '#818e78', roughness: 0.8 })} />
  </group>
}

function Bed({ position, rotation = 0, size = 'queen', accent = '#c8bba9' }: { position: [number, number, number]; rotation?: number; size?: 'queen' | 'king'; accent?: string }) {
  const width = size === 'king' ? 2.25 : 1.9
  return <group position={position} rotation={[0, rotation, 0]}>
    <RoundedBox args={[width + 0.22, 0.48, 2.75]} radius={0.1} smoothness={3} position={[0, 0.31, 0]} material={oak} castShadow />
    <RoundedBox args={[width, 0.3, 2.55]} radius={0.12} smoothness={4} position={[0, 0.65, 0]} material={ivory} castShadow receiveShadow />
    <RoundedBox args={[width - 0.08, 0.17, 1.75]} radius={0.1} smoothness={4} position={[0, 0.83, 0.35]} material={new THREE.MeshStandardMaterial({ color: accent, roughness: 0.96 })} castShadow />
    <RoundedBox args={[width + 0.2, 1.55, 0.18]} radius={0.08} smoothness={3} position={[0, 1.05, -1.36]} material={walnut} castShadow />
    {[-0.52, 0.52].map((x) => <RoundedBox key={x} args={[0.7, 0.2, 0.48]} radius={0.08} smoothness={4} position={[x, 0.93, -0.62]} material={ivory} castShadow />)}
    <Box args={[width * 0.52, 0.025, 0.85]} position={[0, 0.94, 1.08]} material={new THREE.MeshStandardMaterial({ color: '#e9e2d7', roughness: 1 })} />
    {[-width / 2 + 0.15, width / 2 - 0.15].map((x) => <Cylinder key={x} args={[0.045, 0.05, 0.28, 10]} position={[x, 0.15, 1.05]} material={oak} />)}
  </group>
}

function Nightstand({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <RoundedBox args={[0.62, 0.62, 0.58]} radius={0.06} smoothness={3} position={[0, 0.36, 0]} material={oak} castShadow />
    <Box args={[0.44, 0.025, 0.02]} position={[0, 0.42, 0.3]} material={brass} />
    <Cylinder args={[0.16, 0.2, 0.26, 20]} position={[0, 0.82, 0]} material={brass} />
    <Cylinder args={[0.22, 0.28, 0.28, 24]} position={[0, 1.08, 0]} material={glowMat} />
    <pointLight position={[0, 1.05, 0]} color="#ffd3a1" intensity={0.25} distance={2.8} />
  </group>
}

function Kitchen() {
  return <group>
    {/* Tall oak cabinetry and stone worktop */}
    <Box args={[0.65, 2.45, 5.6]} position={[10.95, 1.35, -4.25]} material={oak} castShadow receiveShadow />
    {Array.from({ length: 6 }, (_, i) => <group key={i} position={[10.59, 1.48, -6.65 + i * 0.91]}>
      <Box args={[0.025, 1.68, 0.79]} position={[0, 0, 0]} material={i % 2 === 0 ? oak : walnut} />
      <Box args={[0.06, 0.13, 0.035]} position={[-0.025, 0.05, 0.25]} material={brass} />
    </group>)}
    <Box args={[0.76, 0.13, 5.82]} position={[10.87, 2.59, -4.25]} material={marble} castShadow />
    {/* Island */}
    <RoundedBox args={[2.6, 0.92, 1.18]} radius={0.06} smoothness={3} position={[6.25, 0.72, -3.85]} material={oak} castShadow receiveShadow />
    <RoundedBox args={[2.85, 0.13, 1.42]} radius={0.07} smoothness={3} position={[6.25, 1.25, -3.85]} material={marble} castShadow />
    <Box args={[1.12, 0.025, 0.42]} position={[6.1, 1.34, -3.77]} material={dark} />
    <Cylinder args={[0.025, 0.025, 0.16, 12]} position={[6.75, 1.25, -3.78]} material={brass} />
    {/* Induction hob and wall oven */}
    <Box args={[0.02, 0.66, 0.75]} position={[10.53, 1.1, -5.95]} material={dark} />
    <Box args={[0.035, 0.035, 0.62]} position={[10.5, 1.31, -5.95]} material={brass} />
    {[-0.19, 0, 0.19].map((z) => <Cylinder key={z} args={[0.08, 0.08, 0.015, 20]} rotation={[0, 0, Math.PI / 2]} position={[10.47, 2.67, -5.95 + z]} material={dark} />)}
    {/* Three upholstered counter stools */}
    {[-4.95, -3.82, -2.69].map((z) => <group key={z} position={[6.35, 0, z]}>
      <Cylinder args={[0.34, 0.34, 0.16, 24]} position={[0, 0.8, 0]} material={linen} castShadow />
      <Cylinder args={[0.055, 0.075, 0.75, 12]} position={[0, 0.39, 0]} material={dark} />
      <Cylinder args={[0.3, 0.3, 0.035, 20]} position={[0, 0.06, 0]} material={dark} />
      <Cylinder args={[0.2, 0.2, 0.035, 16]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.35, 0.12]} material={brass} />
    </group>)}
    {/* Pendant trio */}
    {[-4.8, -3.7, -2.6].map((z) => <group key={z} position={[6.25, 3.18, z]}>
      <Cylinder args={[0.012, 0.012, 0.48, 8]} position={[0, 0.24, 0]} material={dark} />
      <Cylinder args={[0.2, 0.34, 0.16, 24, 1, true]} position={[0, 0, 0]} material={brass} />
      <mesh position={[0, -0.07, 0]}><sphereGeometry args={[0.065, 12, 10]} /><meshStandardMaterial color="#fff1db" emissive="#ffd19b" emissiveIntensity={1.4} /></mesh>
      <pointLight position={[0, -0.1, 0]} color="#ffd1a0" intensity={0.25} distance={3.4} />
    </group>)}
  </group>
}

function Bathroom({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {/* Floating double vanity */}
    <Box args={[2.55, 0.56, 0.66]} position={[0, 0.66, -1.55]} material={oak} castShadow />
    <Box args={[2.7, 0.13, 0.76]} position={[0, 1.01, -1.55]} material={marble} castShadow />
    {[-0.72, 0.72].map((x) => <group key={x} position={[x, 1.1, -1.55]}>
      <Cylinder args={[0.28, 0.28, 0.07, 32]} material={ivory} />
      <Cylinder args={[0.13, 0.13, 0.12, 20]} position={[0, 0.12, -0.25]} material={brass} />
      <Box args={[0.03, 0.38, 0.03]} position={[0, 0.25, -0.3]} material={brass} />
    </group>)}
    {/* Oval freestanding bath */}
    <RoundedBox args={[1.7, 0.68, 0.88]} radius={0.33} smoothness={8} position={[0, 0.42, 1]} material={ivory} castShadow receiveShadow />
    <RoundedBox args={[1.43, 0.1, 0.66]} radius={0.22} smoothness={8} position={[0, 0.73, 1]} material={marble} />
    <Cylinder args={[0.04, 0.04, 0.48, 12]} position={[1.05, 0.6, 0.7]} material={brass} />
    <Cylinder args={[0.17, 0.17, 0.05, 20]} position={[1.05, 0.86, 0.7]} material={brass} />
    {/* Walk-in shower with clear glass screen */}
    <Box args={[1.45, 0.06, 1.55]} position={[1.25, 0.12, -0.55]} material={marble} />
    <Box args={[0.045, 2.45, 1.58]} position={[0.52, 1.35, -0.55]} material={glass} />
    <Box args={[1.5, 0.045, 0.045]} position={[1.25, 2.52, -1.32]} material={dark} />
    <Cylinder args={[0.09, 0.09, 0.06, 20]} position={[1.15, 2.24, -1.19]} material={dark} />
    <Cylinder args={[0.025, 0.025, 1.4, 10]} position={[1.15, 1.58, -1.19]} material={brass} />
    <Box args={[0.85, 2.25, 0.05]} position={[-1.36, 1.32, -1.55]} material={new THREE.MeshStandardMaterial({ color: '#817d76', roughness: 0.3, metalness: 0.2 })} />
  </group>
}

function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <Cylinder args={[0.28, 0.2, 0.44, 24]} position={[0, 0.22, 0]} material={new THREE.MeshStandardMaterial({ color: '#b6a994', roughness: 0.85 })} castShadow />
    <Cylinder args={[0.22, 0.22, 0.045, 20]} position={[0, 0.44, 0]} material={new THREE.MeshStandardMaterial({ color: '#55483a', roughness: 1 })} />
    {Array.from({ length: 7 }, (_, i) => {
      const angle = (i / 7) * Math.PI * 2
      return <group key={i} rotation={[0, angle, 0]}>
        <Cylinder args={[0.025, 0.035, 0.72, 8]} position={[0, 0.82, 0]} material={new THREE.MeshStandardMaterial({ color: '#66735d', roughness: 0.9 })} />
        <Sphere args={[0.22, 12, 8]} scale={[0.55, 1.45, 0.62]} position={[0, 1.2, 0.06]} material={new THREE.MeshStandardMaterial({ color: i % 2 ? '#657763' : '#7b896d', roughness: 0.88 })} />
      </group>
    })}
  </group>
}

function WallSconce({ position, night }: { position: [number, number, number]; night: boolean }) {
  return <group position={position}>
    <Box args={[0.16, 0.35, 0.1]} material={brass} />
    <Sphere args={[0.13, 16, 12]} position={[0, -0.22, 0]} material={new THREE.MeshStandardMaterial({ color: '#fff2db', emissive: '#ffc881', emissiveIntensity: night ? 2.2 : 0.25 })} />
    <pointLight color="#ffcf93" intensity={night ? 0.45 : 0.06} distance={3.5} />
  </group>
}

export function Interiors({ night }: { night: boolean }) {
  return (
    <group>
      {/* Ground floor lounge */}
      <Sofa position={[-8.2, 0.18, -1.35]} rotation={Math.PI} width={3.35} />
      <Sofa position={[-10.3, 0.18, -4.05]} rotation={Math.PI / 2} width={2.15} color="#c9bca9" />
      <CoffeeTable position={[-7.55, 0.18, -3.2]} />
      <MediaWall position={[-11.45, 0.1, -3.25]} rotation={Math.PI / 2} />
      <PottedPlant position={[-3.7, 0.18, -5.8]} scale={1.1} />
      {/* Dining room */}
      <DiningSet position={[7.35, 0.18, 1.5]} rotation={Math.PI / 2} seats={8} />
      <PottedPlant position={[11, 0.18, 2.8]} scale={0.92} />
      {/* Kitchen */}
      <Kitchen />
      {/* Guest bedroom + bath */}
      <Bed position={[-9.6, 0.18, 2.55]} rotation={0} />
      <Nightstand position={[-10.85, 0.18, 1.9]} />
      <Nightstand position={[-8.4, 0.18, 1.9]} />
      <Box args={[1.8, 2.3, 0.55]} position={[-11.15, 1.35, 6.25]} material={oak} castShadow />
      <Box args={[0.08, 2.15, 0.61]} position={[-10.55, 1.35, 6.25]} material={brass} />
      <Bathroom position={[-4.4, 0.18, 6]} />
      {/* Double-height foyer console, art, and planters */}
      <RoundedBox args={[2.1, 0.14, 0.62]} radius={0.05} smoothness={3} position={[0, 0.94, 5.82]} material={oak} castShadow />
      <Box args={[0.06, 0.82, 0.06]} position={[-0.8, 0.47, 5.82]} material={brass} />
      <Box args={[0.06, 0.82, 0.06]} position={[0.8, 0.47, 5.82]} material={brass} />
      <Box args={[0.02, 1.8, 1.3]} position={[-2.29, 2.1, 5.2]} material={new THREE.MeshStandardMaterial({ color: '#4c514c', roughness: 0.75 })} />
      <Box args={[0.035, 1.96, 1.46]} position={[-2.25, 2.1, 5.2]} material={brass} />
      <PottedPlant position={[1.55, 0.18, 5.75]} scale={1.45} />
      {/* Upper primary suite */}
      <Bed position={[-9.3, 4.38, -3.55]} rotation={Math.PI} size="king" accent="#c1b3a0" />
      <Nightstand position={[-10.7, 4.38, -5.2]} />
      <Nightstand position={[-7.9, 4.38, -5.2]} />
      <RoundedBox args={[2.2, 2.25, 0.58]} radius={0.06} smoothness={3} position={[-10.6, 5.55, -6.05]} material={oak} castShadow />
      <Box args={[1.7, 0.055, 0.08]} position={[-10.6, 5.72, -5.73]} material={brass} />
      <Bathroom position={[-4.3, 4.38, -5.35]} />
      {/* Secondary suites */}
      <Bed position={[8.2, 4.38, -3.55]} rotation={Math.PI} />
      <Nightstand position={[6.85, 4.38, -5.2]} />
      <Nightstand position={[9.55, 4.38, -5.2]} />
      <Box args={[1.7, 2.25, 0.55]} position={[11.15, 5.5, -6.2]} material={oak} castShadow />
      <Bed position={[8.1, 4.38, 3.85]} rotation={0} />
      <Nightstand position={[6.75, 4.38, 5.45]} />
      <Nightstand position={[9.45, 4.38, 5.45]} />
      <Box args={[1.65, 2.2, 0.55]} position={[11.18, 5.48, 6.15]} material={oak} castShadow />
      {/* Family lounge */}
      <Sofa position={[-8.1, 4.38, 3.7]} rotation={Math.PI} width={3.1} color="#d5cbbd" />
      <CoffeeTable position={[-7.7, 4.38, 5.45]} />
      <MediaWall position={[-11.45, 4.28, 4.15]} rotation={Math.PI / 2} />
      <PottedPlant position={[-3.7, 4.38, 5.75]} scale={1.05} />
      {/* Architectural sconces */}
      {[-2.38, 2.38].map((x) => <WallSconce key={x} position={[x, 2.45, 0.1]} night={night} />)}
      {[-2.38, 2.38].map((x) => <WallSconce key={`u-${x}`} position={[x, 6.5, 0.1]} night={night} />)}
      {/* Display books and curated objects */}
      {[-0.52, -0.27, -0.02, 0.23].map((x, index) => <Box key={x} args={[0.18, 0.29 + (index % 2) * 0.07, 0.22]} position={[x, 0.18 + 0.2, 5.83]} rotation={[0, 0, (index - 1.5) * 0.025]} material={index % 2 ? walnut : new THREE.MeshStandardMaterial({ color: '#b7a890', roughness: 0.85 })} />)}
    </group>
  )
}
