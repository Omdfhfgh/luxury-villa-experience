export type Floor = 'ground' | 'upper'

export type Room = {
  id: string
  name: string
  floor: Floor
  position: [number, number, number]
  lookAt: [number, number, number]
  description: string
}

export const rooms: Room[] = [
  { id: 'foyer', name: 'Entrance hall', floor: 'ground', position: [0, 1.65, 4.75], lookAt: [0, 1.6, 6.2], description: 'A double-height welcome, carved in pale stone.' },
  { id: 'living', name: 'Living room', floor: 'ground', position: [-5.2, 1.65, -2.65], lookAt: [-8.9, 1.5, -2.8], description: 'Sunlit lounge opening onto the garden.' },
  { id: 'kitchen', name: 'Kitchen', floor: 'ground', position: [4.3, 1.65, -3.7], lookAt: [6.2, 1.5, -3.8], description: 'A generous island in oak and honed stone.' },
  { id: 'dining', name: 'Dining room', floor: 'ground', position: [4.3, 1.65, 1.1], lookAt: [7.4, 1.5, 1.5], description: 'Intimate dinners framed by the garden.' },
  { id: 'guest', name: 'Guest suite', floor: 'ground', position: [-7.55, 1.65, 2.8], lookAt: [-9.8, 1.5, 2.55], description: 'A quiet retreat with warm timber details.' },
  { id: 'guest-bath', name: 'Guest bath', floor: 'ground', position: [-3.05, 1.65, 5.2], lookAt: [-4.5, 1.5, 6.3], description: 'Veined marble, brushed brass, and soft light.' },
  { id: 'master', name: 'Primary suite', floor: 'upper', position: [-7, 5.85, -2.8], lookAt: [-9.5, 5.6, -4.5], description: 'A private suite opening to a morning balcony.' },
  { id: 'master-bath', name: 'Primary bath', floor: 'upper', position: [-3.1, 5.85, -5.4], lookAt: [-4.3, 5.4, -6.6], description: 'A sculptural stone bath and double vanity.' },
  { id: 'bedroom-two', name: 'Bedroom two', floor: 'upper', position: [6.2, 5.85, -3.7], lookAt: [8.1, 5.5, -4.6], description: 'A calm guest room in sand and linen.' },
  { id: 'bedroom-three', name: 'Bedroom three', floor: 'upper', position: [6.1, 5.85, 3.5], lookAt: [8.1, 5.5, 4.1], description: 'An airy bedroom with garden views.' },
  { id: 'family', name: 'Family lounge', floor: 'upper', position: [-5.4, 5.85, 4], lookAt: [-8.6, 5.5, 4], description: 'A relaxed upper-floor living room.' },
  { id: 'garden', name: 'Pool & garden', floor: 'ground', position: [-1.35, 1.65, -9.2], lookAt: [3.5, 1.5, -13.5], description: 'A private resort of water, stone, and shade.' },
]
