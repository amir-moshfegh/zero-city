import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Grid, Sparkles, Edges, Html } from '@react-three/drei'
import type { Mesh } from 'three'
import { DISTRICTS, district3DPos } from '../data/districts'
import type { District } from '../types'

function DistrictBlock({
  district,
  selected,
  onSelect,
}: {
  district: District
  selected: boolean
  onSelect: (id: string) => void
}) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef<Mesh>(null)
  const [x, h, z] = district3DPos(district)

  useFrame((_, delta) => {
    if (ref.current && (hovered || selected)) {
      ref.current.rotation.y += delta * 0.35
    }
  })

  return (
    <group>
      <mesh
        ref={ref}
        position={[x, h / 2, z]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(district.id)
        }}
      >
        <boxGeometry args={[district.w * 2.1, h, district.h * 2.1]} />
        <meshStandardMaterial
          color={district.color}
          emissive={district.color}
          emissiveIntensity={selected ? 0.7 : hovered ? 0.35 : 0.08}
          transparent
          opacity={selected ? 1 : 0.92}
          roughness={0.3}
          metalness={0.45}
        />
        <Edges color={selected ? '#54E6D0' : district.color} scale={1.015} />
      </mesh>
      <Html
        position={[x, h + 0.9, z]}
        center
        distanceFactor={26}
        style={{ pointerEvents: 'none' }}
        wrapperClass="select-none"
      >
        <div
          className="whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-bold backdrop-blur-md"
          style={{
            borderColor: selected ? '#54E6D0' : 'rgba(84,230,208,0.3)',
            background: 'rgba(11,19,29,0.78)',
            color: selected ? '#54E6D0' : '#F2F7FA',
          }}
          dir="rtl"
        >
          {district.name}
        </div>
      </Html>
    </group>
  )
}

export default function CityScene({
  selectedId,
  onSelect,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div className="h-[420px] w-full overflow-hidden rounded-2xl border border-accent/25 bg-navy sm:h-[520px]">
      <Canvas
        camera={{ position: [17, 15, 17], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#0B131D']} />
        <fog attach="fog" args={['#0B131D', 32, 62]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[10, 18, 8]} intensity={1.15} color="#F2F7FA" />
        <pointLight position={[-12, 8, -10]} intensity={26} color="#54E6D0" />
        <Sparkles count={90} scale={34} size={2.2} speed={0.35} color="#54E6D0" opacity={0.55} />

        {DISTRICTS.map((d) => (
          <DistrictBlock key={d.id} district={d} selected={selectedId === d.id} onSelect={onSelect} />
        ))}

        <Grid
          position={[0, -0.02, 0]}
          args={[70, 70]}
          cellSize={1.25}
          cellThickness={0.6}
          cellColor="#16303E"
          sectionSize={6.25}
          sectionThickness={1.1}
          sectionColor="#1F5A55"
          fadeDistance={46}
          fadeStrength={1.4}
          infiniteGrid
        />

        <OrbitControls
          enablePan={false}
          minDistance={10}
          maxDistance={34}
          maxPolarAngle={Math.PI / 2.15}
          minPolarAngle={0.35}
          makeDefault
        />
      </Canvas>
    </div>
  )
}
