import { useMemo } from 'react'
import { Box, Cylinder, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const stone = new THREE.MeshStandardMaterial({ color: '#dedbd3', roughness: 0.76 })
const floorStone = new THREE.MeshStandardMaterial({ color: '#b9b5ab', roughness: 0.31, metalness: 0.03 })
const paleConcrete = new THREE.MeshStandardMaterial({ color: '#d7d2c7', roughness: 0.66 })
const darkMetal = new THREE.MeshStandardMaterial({ color: '#252a29', roughness: 0.28, metalness: 0.72 })
const glass = new THREE.MeshPhysicalMaterial({ color: '#d9e7e4', roughness: 0.12, metalness: 0.1, transmission: 0.32, transparent: true, opacity: 0.35, thickness: 0.12, envMapIntensity: 0.8 })
const warmWood = new THREE.MeshStandardMaterial({ color: '#755339', roughness: 0.55 })

type WallPiece = { x: number; z: number; width: number; depth: number; y: number; height: number; level: 'ground' | 'upper'; tone?: 'stone' | 'concrete' }

const walls: WallPiece[] = [
  // Ground floor partitions; the openings form a continuous central circulation route.
  { x: -2.5, z: -4.5, width: 0.2, depth: 5, y: 1.75, height: 3.5, level: 'ground' },
  { x: -2.5, z: 1.2, width: 0.2, depth: 2.4, y: 1.75, height: 3.5, level: 'ground' },
  { x: -2.5, z: 6.4, width: 0.2, depth: 1.2, y: 1.75, height: 3.5, level: 'ground' },
  { x: 2.5, z: -5.5, width: 0.2, depth: 3, y: 1.75, height: 3.5, level: 'ground' },
  { x: 2.5, z: 0.5, width: 0.2, depth: 3.2, y: 1.75, height: 3.5, level: 'ground' },
  { x: 2.5, z: 6, width: 0.2, depth: 2, y: 1.75, height: 3.5, level: 'ground' },
  { x: -9.7, z: 4.15, width: 4.6, depth: 0.18, y: 1.75, height: 3.5, level: 'ground' },
  { x: -5.6, z: 4.15, width: 1.2, depth: 0.18, y: 1.75, height: 3.5, level: 'ground' },
  { x: -6.2, z: 1.75, width: 0.18, depth: 1.1, y: 1.75, height: 3.5, level: 'ground' },
  { x: -6.2, z: 3.65, width: 0.18, depth: 0.9, y: 1.75, height: 3.5, level: 'ground' },
  { x: -10.2, z: 1.15, width: 3.6, depth: 0.18, y: 1.75, height: 3.5, level: 'ground' },
  { x: -5.5, z: 1.15, width: 1.8, depth: 0.18, y: 1.75, height: 3.5, level: 'ground' },
  { x: 4.3, z: -1.15, width: 3.8, depth: 0.18, y: 1.75, height: 3.5, level: 'ground' },
  { x: 10, z: -1.15, width: 4, depth: 0.18, y: 1.75, height: 3.5, level: 'ground' },
  // Upper floor suite divisions.
  { x: -2.5, z: -4.5, width: 0.2, depth: 5, y: 5.95, height: 3.5, level: 'upper' },
  { x: -2.5, z: 1.2, width: 0.2, depth: 2.4, y: 5.95, height: 3.5, level: 'upper' },
  { x: -2.5, z: 6.4, width: 0.2, depth: 1.2, y: 5.95, height: 3.5, level: 'upper' },
  { x: 2.5, z: -5.5, width: 0.2, depth: 3, y: 5.95, height: 3.5, level: 'upper' },
  { x: 2.5, z: 0.5, width: 0.2, depth: 3.2, y: 5.95, height: 3.5, level: 'upper' },
  { x: 2.5, z: 6, width: 0.2, depth: 2, y: 5.95, height: 3.5, level: 'upper' },
  { x: -10.1, z: 0.65, width: 3.8, depth: 0.18, y: 5.95, height: 3.5, level: 'upper' },
  { x: -5.3, z: 0.65, width: 1.8, depth: 0.18, y: 5.95, height: 3.5, level: 'upper' },
  { x: 4.3, z: 0.65, width: 3.8, depth: 0.18, y: 5.95, height: 3.5, level: 'upper' },
  { x: 10, z: 0.65, width: 4, depth: 0.18, y: 5.95, height: 3.5, level: 'upper' },
  { x: -6.1, z: -6.55, width: 0.18, depth: 0.9, y: 5.95, height: 3.5, level: 'upper' },
  { x: -6.1, z: -4.4, width: 0.18, depth: 0.7, y: 5.95, height: 3.5, level: 'upper' },
  { x: -5.4, z: -4.15, width: 1.2, depth: 0.18, y: 5.95, height: 3.5, level: 'upper' },
  { x: -3.1, z: -4.15, width: 1.2, depth: 0.18, y: 5.95, height: 3.5, level: 'upper' },
]

function FloorPlate({ x, z, width, depth, y, material = floorStone }: { x: number; z: number; width: number; depth: number; y: number; material?: THREE.Material }) {
  return <Box args={[width, 0.24, depth]} position={[x, y, z]} material={material} castShadow receiveShadow />
}

function Wall({ piece }: { piece: WallPiece }) {
  const material = piece.tone === 'concrete' ? paleConcrete : stone
  return <Box args={[piece.width, piece.height, piece.depth]} position={[piece.x, piece.y, piece.z]} material={material} castShadow receiveShadow />
}

function CurtainWall({ x, z, width, depth, height, y }: { x: number; z: number; width: number; depth: number; height: number; y: number }) {
  const vertical = depth > width
  const count = Math.max(2, Math.round((vertical ? depth : width) / 2.4))
  return (
    <group>
      <Box args={[width, height, depth]} position={[x, y, z]} material={glass} />
      {Array.from({ length: count + 1 }, (_, index) => {
        const offset = -((vertical ? depth : width) / 2) + (index / count) * (vertical ? depth : width)
        return <Box key={index} args={vertical ? [0.055, height, 0.09] : [0.07, height, 0.055]} position={vertical ? [x, y, z + offset] : [x + offset, y, z]} material={darkMetal} castShadow />
      })}
      <Box args={[width, 0.08, depth]} position={[x, y - height / 2 + 0.15, z]} material={darkMetal} />
      <Box args={[width, 0.08, depth]} position={[x, y + height / 2 - 0.15, z]} material={darkMetal} />
    </group>
  )
}

function Staircase() {
  const steps = useMemo(() => Array.from({ length: 24 }, (_, index) => ({
    y: 0.32 + index * 0.164,
    z: 1.9 - index * 0.207,
  })), [])
  return (
    <group>
      {steps.map((step, index) => <Box key={index} args={[1.85, 0.17, 0.31]} position={[0, step.y, step.z]} material={index % 3 === 0 ? paleConcrete : floorStone} castShadow receiveShadow />)}
      {[-1.1, 1.1].map((x) => <group key={x}>
        <Box args={[0.07, 3.9, 0.07]} position={[x, 2.15, -0.55]} rotation={[0.67, 0, 0]} material={darkMetal} />
        {Array.from({ length: 13 }, (_, i) => <Box key={i} args={[0.055, 0.055, 0.055]} position={[x, 0.65 + i * 0.28, 1.55 - i * 0.42]} material={darkMetal} />)}
      </group>)}
      <Box args={[2.35, 0.18, 0.45]} position={[0, 0.28, 2.2]} material={warmWood} castShadow />
      <Box args={[2.35, 0.18, 0.45]} position={[0, 4.23, -3.25]} material={warmWood} castShadow />
    </group>
  )
}

function ExteriorFrame() {
  return (
    <group>
      {/* Floating limestone bands */}
      <Box args={[25.1, 0.32, 0.42]} position={[0, 3.73, -7.1]} material={paleConcrete} castShadow />
      <Box args={[25.1, 0.32, 0.42]} position={[0, 3.73, 7.1]} material={paleConcrete} castShadow />
      <Box args={[0.42, 0.32, 14.2]} position={[-12.35, 3.73, 0]} material={paleConcrete} castShadow />
      <Box args={[0.42, 0.32, 14.2]} position={[12.35, 3.73, 0]} material={paleConcrete} castShadow />
      <Box args={[25.1, 0.36, 0.42]} position={[0, 7.75, -7.1]} material={paleConcrete} castShadow />
      <Box args={[25.1, 0.36, 0.42]} position={[0, 7.75, 7.1]} material={paleConcrete} castShadow />
      <Box args={[0.42, 0.36, 14.2]} position={[-12.35, 7.75, 0]} material={paleConcrete} castShadow />
      <Box args={[0.42, 0.36, 14.2]} position={[12.35, 7.75, 0]} material={paleConcrete} castShadow />
      {/* Ground floor glass: the wide openings connect directly to the garden and entry */}
      <CurtainWall x={-6.8} z={-7.02} width={10.4} depth={0.075} height={3.25} y={1.92} />
      <CurtainWall x={6.8} z={-7.02} width={10.4} depth={0.075} height={3.25} y={1.92} />
      <CurtainWall x={-12.02} z={0} width={0.075} depth={13.8} height={3.25} y={1.92} />
      <CurtainWall x={12.02} z={0} width={0.075} depth={13.8} height={3.25} y={1.92} />
      <CurtainWall x={-6.1} z={7.02} width={9.8} depth={0.075} height={3.25} y={1.92} />
      <CurtainWall x={6.1} z={7.02} width={9.8} depth={0.075} height={3.25} y={1.92} />
      {/* Upper glazing */}
      <CurtainWall x={-6.8} z={-7.02} width={10.4} depth={0.075} height={3.1} y={5.95} />
      <CurtainWall x={6.8} z={-7.02} width={10.4} depth={0.075} height={3.1} y={5.95} />
      <CurtainWall x={-12.02} z={0} width={0.075} depth={13.8} height={3.1} y={5.95} />
      <CurtainWall x={12.02} z={0} width={0.075} depth={13.8} height={3.1} y={5.95} />
      <CurtainWall x={-6.1} z={7.02} width={9.8} depth={0.075} height={3.1} y={5.95} />
      <CurtainWall x={6.1} z={7.02} width={9.8} depth={0.075} height={3.1} y={5.95} />
      {/* Framed entrance portal and pivot door */}
      <Box args={[0.22, 4.5, 0.25]} position={[-1.7, 2.05, 7.2]} material={darkMetal} />
      <Box args={[0.22, 4.5, 0.25]} position={[1.7, 2.05, 7.2]} material={darkMetal} />
      <RoundedBox args={[2.95, 3.55, 0.22]} radius={0.045} smoothness={3} position={[0.14, 1.84, 7.11]} material={warmWood} castShadow />
      <Box args={[0.055, 0.7, 0.06]} position={[1.25, 1.7, 6.98]} material={darkMetal} />
      {/* Structural corner piers */}
      {[-11.8, 11.8].map((x) => [-6.8, 6.8].map((z) => <Box key={`${x}-${z}`} args={[0.48, 7.65, 0.48]} position={[x, 3.9, z]} material={paleConcrete} castShadow receiveShadow />))}
      <Box args={[25.4, 0.25, 0.3]} position={[0, 4.05, -7.15]} material={darkMetal} />
    </group>
  )
}

function LightingDetails({ night }: { night: boolean }) {
  return (
    <group>
      {[-9, -4, 4, 9].map((x) => [-5.2, 5.4].map((z) => <group key={`${x}-${z}`} position={[x, 3.35, z]}>
        <Cylinder args={[0.075, 0.075, 0.08, 16]} position={[0, 0, 0]} material={darkMetal} />
        <mesh position={[0, -0.045, 0]}><sphereGeometry args={[0.08, 16, 10]} /><meshStandardMaterial color={night ? '#ffc985' : '#fff1d7'} emissive="#ffc780" emissiveIntensity={night ? 2.4 : 0.2} /></mesh>
        <pointLight color="#ffd3a0" intensity={night ? 0.55 : 0.08} distance={4} />
      </group>))}
      {/* Entry chandelier */}
      <group position={[0, 6.9, 4.5]}>
        <Cylinder args={[0.035, 0.035, 1.2, 10]} position={[0, 0.58, 0]} material={darkMetal} />
        <Cylinder args={[0.42, 0.18, 0.12, 8]} position={[0, -0.06, 0]} material={darkMetal} />
        {Array.from({ length: 8 }, (_, i) => {
          const angle = (i / 8) * Math.PI * 2
          return <group key={i} position={[Math.cos(angle) * 0.55, -0.18, Math.sin(angle) * 0.55]}>
            <Cylinder args={[0.012, 0.012, 0.5, 8]} rotation={[0, 0, -Math.cos(angle) * 0.3]} position={[0, -0.23, 0]} material={darkMetal} />
            <mesh position={[0, -0.5, 0]}><sphereGeometry args={[0.08, 12, 10]} /><meshStandardMaterial color="#fff1d7" emissive="#ffd19a" emissiveIntensity={night ? 3 : 0.35} /></mesh>
          </group>
        })}
        <pointLight color="#ffd19a" intensity={night ? 1.6 : 0.28} distance={8} />
      </group>
      {/* Fine brass inlay around the double-height hall */}
      <Box args={[4.7, 0.025, 0.045]} position={[0, 0.34, 2.75]} material={new THREE.MeshStandardMaterial({ color: '#9b805a', metalness: 0.65, roughness: 0.3 })} />
      <Box args={[0.045, 0.025, 4.6]} position={[-2.35, 0.34, 5.05]} material={darkMetal} />
    </group>
  )
}

export function Architecture({ night }: { night: boolean }) {
  const upperPieces = walls.filter((piece) => piece.level === 'upper')
  const groundPieces = walls.filter((piece) => piece.level === 'ground')
  return (
    <group>
      <FloorPlate x={0} z={0} width={24} depth={14} y={0.12} />
      {/* Upper slab frames an open stairwell and the double-height entrance. */}
      <FloorPlate x={-6.75} z={0} width={10.5} depth={14} y={4.28} />
      <FloorPlate x={6.75} z={0} width={10.5} depth={14} y={4.28} />
      <FloorPlate x={0} z={-5.2} width={2.8} depth={3.6} y={4.28} />
      <FloorPlate x={0} z={4.9} width={2.8} depth={4.2} y={4.28} />
      {groundPieces.map((piece, index) => <Wall key={`g-${index}`} piece={piece} />)}
      {upperPieces.map((piece, index) => <Wall key={`u-${index}`} piece={piece} />)}
      <ExteriorFrame />
      <Staircase />
      <LightingDetails night={night} />
      {/* Slim balcony decks and glass balustrades */}
      <FloorPlate x={0} z={-8.45} width={13.8} depth={2.1} y={4.45} material={paleConcrete} />
      <Box args={[13.8, 0.07, 0.08]} position={[0, 5.15, -9.45]} material={darkMetal} />
      {Array.from({ length: 15 }, (_, index) => <Box key={index} args={[0.035, 0.72, 0.045]} position={[-6.7 + index * 0.96, 4.78, -9.45]} material={glass} />)}
      <FloorPlate x={0} z={8.35} width={8.4} depth={1.8} y={4.45} material={paleConcrete} />
      <Box args={[8.4, 0.07, 0.08]} position={[0, 5.15, 9.22]} material={darkMetal} />
      {Array.from({ length: 9 }, (_, index) => <Box key={index} args={[0.035, 0.72, 0.045]} position={[-4 + index * 1, 4.78, 9.22]} material={glass} />)}
    </group>
  )
}

export const interiorWallPieces = walls
