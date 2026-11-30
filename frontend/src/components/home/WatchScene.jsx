import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox, Sparkles, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { WATCHES } from './watches'

/* ================================================================== */
/* Layout constants (watch face looks toward +Z)                       */
/* ================================================================== */
const DIAL_R = 1.3 // dial radius in world units
const DIAL_Z = 0.24
const TAU = Math.PI * 2

/* ================================================================== */
/* Dial texture                                                        */
/* ================================================================== */
const S = 1536
const R = S / 2
const U = R / DIAL_R // pixels per world unit

function drawSubdial(g, cx, cy, rad, w) {
  const grad = g.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, rad * 0.1, cx, cy, rad)
  grad.addColorStop(0, 'rgba(255,255,255,0.10)')
  grad.addColorStop(1, 'rgba(0,0,0,0.38)')
  g.fillStyle = grad
  g.beginPath()
  g.arc(cx, cy, rad, 0, TAU)
  g.fill()

  // fine concentric lines
  g.strokeStyle = 'rgba(255,255,255,0.05)'
  g.lineWidth = 1
  for (let r = 6; r < rad; r += 6) {
    g.beginPath()
    g.arc(cx, cy, r, 0, TAU)
    g.stroke()
  }

  g.strokeStyle = w.accent
  g.lineWidth = 3
  g.beginPath()
  g.arc(cx, cy, rad, 0, TAU)
  g.stroke()

  g.save()
  g.translate(cx, cy)
  for (let i = 0; i < 60; i++) {
    g.fillStyle = w.accent
    const major = i % 5 === 0
    g.fillRect(-1.5, -rad + 6, 3, major ? 22 : 10)
    g.rotate(TAU / 60)
  }
  g.restore()
}

function makeDialTexture(w) {
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')

  // base
  const base = g.createRadialGradient(R * 0.8, R * 0.7, 60, R, R, R)
  base.addColorStop(0, w.dial[0])
  base.addColorStop(1, w.dial[1])
  g.fillStyle = base
  g.fillRect(0, 0, S, S)

  // surface pattern
  g.save()
  g.beginPath()
  g.arc(R, R, R, 0, TAU)
  g.clip()

  if (w.pattern === 'clous') {
    const step = 20
    for (let k = -S; k < S * 2; k += step) {
      g.strokeStyle = 'rgba(255,255,255,0.075)'
      g.lineWidth = 1.5
      g.beginPath()
      g.moveTo(k, 0)
      g.lineTo(k + S, S)
      g.stroke()
      g.beginPath()
      g.moveTo(k, S)
      g.lineTo(k + S, 0)
      g.stroke()
      g.strokeStyle = 'rgba(0,0,0,0.28)'
      g.beginPath()
      g.moveTo(k + 2, 0)
      g.lineTo(k + S + 2, S)
      g.stroke()
      g.beginPath()
      g.moveTo(k + 2, S)
      g.lineTo(k + S + 2, 0)
      g.stroke()
    }
  } else if (w.pattern === 'sunburst') {
    g.translate(R, R)
    for (let i = 0; i < 360; i++) {
      g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(0, R)
      g.stroke()
      g.rotate(TAU / 360)
    }
  } else {
    for (let r = 10; r < R; r += 8) {
      g.strokeStyle = r % 16 ? 'rgba(255,255,255,0.22)' : 'rgba(80,50,30,0.12)'
      g.lineWidth = 2
      g.beginPath()
      g.arc(R, R, r, 0, TAU)
      g.stroke()
    }
  }
  g.restore()

  // minute track
  g.strokeStyle = w.accent
  g.globalAlpha = 0.7
  g.lineWidth = 3
  g.beginPath()
  g.arc(R, R, 1.265 * U, 0, TAU)
  g.stroke()
  g.beginPath()
  g.arc(R, R, 1.185 * U, 0, TAU)
  g.stroke()
  g.globalAlpha = 1
  g.save()
  g.translate(R, R)
  for (let i = 0; i < 60; i++) {
    g.fillStyle = w.accent
    g.fillRect(-1.5, -1.265 * U, 3, 0.08 * U)
    g.rotate(TAU / 60)
  }
  g.restore()

  // subdials
  const subHands = []
  if (w.subdials === 'chrono') {
    for (const [x, y] of [[-0.5, 0], [0.5, 0], [0, -0.5]]) {
      drawSubdial(g, R + x * U, R - y * U, 0.28 * U, w)
    }
  } else if (w.subdials === 'small') {
    drawSubdial(g, R, R + 0.5 * U, 0.26 * U, w)
  } else if (w.subdials === 'date') {
    const cx = R + 0.8 * U
    g.fillStyle = '#f7f7f4'
    g.fillRect(cx - 0.15 * U, R - 0.1 * U, 0.3 * U, 0.2 * U)
    g.strokeStyle = w.accent
    g.lineWidth = 5
    g.strokeRect(cx - 0.15 * U, R - 0.1 * U, 0.3 * U, 0.2 * U)
    g.fillStyle = '#111'
    g.textAlign = 'center'
    g.font = `600 ${0.15 * U}px Georgia, serif`
    g.fillText('27', cx, R + 0.055 * U)
  }

  // text
  g.fillStyle = w.accent
  g.textAlign = 'center'
  const spacing = (px) => {
    if ('letterSpacing' in g) g.letterSpacing = px
  }
  spacing('0px')
  g.font = `600 ${0.15 * U}px Georgia, serif`
  g.fillText('MS', R, R - 0.66 * U)
  g.font = `500 ${0.052 * U}px Georgia, serif`
  spacing('10px')
  g.fillText('WATCHES', R, R - 0.52 * U)
  g.font = `500 ${0.04 * U}px Georgia, serif`
  spacing('6px')
  g.fillText(w.dialText || '', R, R - 0.34 * U)
  if (w.dialText2) g.fillText(w.dialText2, R, R + 0.46 * U)
  spacing('0px')

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 16
  return tex
}

/* Diver bezel insert texture (ring) */
function makeBezelInsertTexture(w) {
  const size = 1024
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const h = size / 2
  const outer = 1.5
  const px = (r) => (r / outer) * h

  g.fillStyle = w.bezelInsert || '#0a2a55'
  g.fillRect(0, 0, size, size)
  g.translate(h, h)
  g.textAlign = 'center'
  for (let i = 0; i < 60; i++) {
    g.save()
    g.rotate((i / 60) * TAU)
    g.fillStyle = '#f2f5f9'
    if (i % 5 === 0) {
      g.fillRect(-4, -px(1.485), 8, px(0.07))
      if (i > 0 && i <= 45) {
        g.font = `600 ${px(0.075)}px Georgia, serif`
        g.fillText(String(i), 0, -px(1.37))
      }
    } else {
      g.fillRect(-2, -px(1.485), 4, px(0.04))
    }
    g.restore()
  }
  // triangle at 12
  g.fillStyle = '#f2f5f9'
  g.beginPath()
  g.moveTo(-px(0.04), -px(1.485))
  g.lineTo(px(0.04), -px(1.485))
  g.lineTo(0, -px(1.38))
  g.fill()

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 16
  return tex
}

/* Leather texture with stitching */
function makeLeatherTexture(w) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = w.strap
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.12)'
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2)
  }
  // edge darkening
  const edge = g.createLinearGradient(0, 0, 512, 0)
  edge.addColorStop(0, 'rgba(0,0,0,0.45)')
  edge.addColorStop(0.05, 'rgba(0,0,0,0)')
  edge.addColorStop(0.95, 'rgba(0,0,0,0)')
  edge.addColorStop(1, 'rgba(0,0,0,0.45)')
  g.fillStyle = edge
  g.fillRect(0, 0, 512, 512)
  // stitching
  g.strokeStyle = w.stitch || '#ddd'
  g.lineWidth = 5
  g.lineCap = 'round'
  g.setLineDash([22, 14])
  for (const x of [34, 478]) {
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x, 512)
    g.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/* ================================================================== */
/* Geometry helpers                                                    */
/* ================================================================== */
const lathe = (pts) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    128
  )

function handGeo(style, len, w, tail) {
  const shapes = {
    baton: [[-w, -tail], [w, -tail], [w, len - w * 2.6], [0, len], [-w, len - w * 2.6]],
    sword: [
      [-w * 0.5, -tail], [w * 0.5, -tail], [w * 0.5, len * 0.25],
      [w * 1.2, len * 0.42], [0, len], [-w * 1.2, len * 0.42], [-w * 0.5, len * 0.25],
    ],
    dauphine: [
      [-w * 0.7, -tail], [w * 0.7, -tail], [w * 1.4, len * 0.22],
      [0, len], [-w * 1.4, len * 0.22],
    ],
  }
  const pts = shapes[style] || shapes.baton
  const s = new THREE.Shape()
  s.moveTo(pts[0][0], pts[0][1])
  pts.slice(1).forEach((p) => s.lineTo(p[0], p[1]))
  s.closePath()
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 2,
  })
}

/* Instanced ring of small boxes (indices, bezel flutes) */
function Ring({ count, radius, z, size, material, skip = [], only = null }) {
  const ref = useRef()
  const list = useMemo(() => {
    const all = only ?? [...Array(count).keys()]
    return all.filter((i) => !skip.includes(i))
  }, [count, only, skip])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const p = new THREE.Vector3()
    const sc = new THREE.Vector3(1, 1, 1)
    const axis = new THREE.Vector3(0, 0, 1)
    list.forEach((i, n) => {
      const a = Math.PI / 2 - (i / count) * TAU
      p.set(Math.cos(a) * radius, Math.sin(a) * radius, z)
      q.setFromAxisAngle(axis, a)
      m.compose(p, q, sc)
      ref.current.setMatrixAt(n, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [list, count, radius, z])

  if (!list.length) return null
  return (
    <instancedMesh
      key={list.length}
      ref={ref}
      args={[null, null, list.length]}
      frustumCulled={false}
      material={material}
    >
      <boxGeometry args={size} />
    </instancedMesh>
  )
}

/* ================================================================== */
/* The watch                                                           */
/* ================================================================== */
function ProceduralWatch({ w }) {
  const secondRef = useRef()

  const dialTex = useMemo(() => makeDialTexture(w), [w])
  const insertTex = useMemo(
    () => (w.bezel === 'diver' ? makeBezelInsertTexture(w) : null),
    [w]
  )
  const leatherTex = useMemo(() => (w.bracelet ? null : makeLeatherTexture(w)), [w])

  const mats = useMemo(() => {
    const polished = new THREE.MeshPhysicalMaterial({
      color: w.metal,
      metalness: 1,
      roughness: 0.16,
      clearcoat: 0.5,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.8,
    })
    const brushed = new THREE.MeshPhysicalMaterial({
      color: w.metal,
      metalness: 1,
      roughness: 0.38,
      envMapIntensity: 1.5,
    })
    return {
      polished,
      brushed,
      dial: new THREE.MeshStandardMaterial({
        map: dialTex,
        roughness: 0.5,
        metalness: 0.45,
        envMapIntensity: 1,
      }),
      insert: insertTex
        ? new THREE.MeshStandardMaterial({ map: insertTex, roughness: 0.22, metalness: 0.3 })
        : null,
      hand: new THREE.MeshStandardMaterial({
        color: w.hand,
        metalness: 1,
        roughness: 0.22,
        envMapIntensity: 1.6,
      }),
      second: new THREE.MeshStandardMaterial({
        color: '#e0202f',
        metalness: 0.7,
        roughness: 0.3,
      }),
      lume: new THREE.MeshStandardMaterial({
        color: '#e8f5d0',
        emissive: '#a6f0a8',
        emissiveIntensity: 0.55,
        roughness: 0.6,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.09,
        roughness: 0,
        clearcoat: 1,
        depthWrite: false,
        envMapIntensity: 2.5,
      }),
      leather: leatherTex
        ? new THREE.MeshStandardMaterial({
            map: leatherTex,
            bumpMap: leatherTex,
            bumpScale: 0.6,
            roughness: 0.62,
            metalness: 0.02,
          })
        : null,
    }
  }, [w, dialTex, insertTex, leatherTex])

  /* geometry for hands */
  const geos = useMemo(
    () => ({
      hour: handGeo(w.handStyle, 0.78, 0.075, 0.14),
      minute: handGeo(w.handStyle, 1.14, 0.06, 0.16),
      second: handGeo('baton', 1.26, 0.012, 0.32),
      hourLume: handGeo(w.handStyle, 0.6, 0.035, -0.1),
      minuteLume: handGeo(w.handStyle, 0.95, 0.028, -0.1),
    }),
    [w.handStyle]
  )

  /* strap / bracelet segments that curve behind the case */
  const segments = useMemo(() => {
    const out = []
    const len = w.bracelet ? 0.5 : 0.58
    const bend = w.bracelet ? 0.2 : 0.17
    const count = w.bracelet ? 7 : 6
    for (const dir of [1, -1]) {
      let y = 1.5 * dir
      let z = -0.04
      let a = 0
      for (let k = 0; k < count; k++) {
        const dy = Math.cos(a) * dir
        const dz = -Math.sin(a)
        out.push({
          pos: [0, y + (dy * len) / 2, z + (dz * len) / 2],
          rotX: -a * dir,
          width: 1.22 * (1 - k * 0.035),
          len,
        })
        y += dy * len
        z += dz * len
        a += bend
      }
    }
    return out
  }, [w.bracelet])

  useFrame((state) => {
    if (secondRef.current) {
      secondRef.current.rotation.z = -(state.clock.elapsedTime % 60) * (TAU / 60)
    }
  })

  const hourAngle = -((10 / 12 + 10 / 720) * TAU)
  const minuteAngle = -((10 / 60) * TAU)

  /* sub-dial hand positions (matches the texture) */
  const subHands = useMemo(() => {
    if (w.subdials === 'chrono')
      return [
        { x: -0.5, y: 0, a: 0.9 },
        { x: 0.5, y: 0, a: -1.6 },
        { x: 0, y: -0.5, a: 2.4 },
      ]
    if (w.subdials === 'small') return [{ x: 0, y: -0.5, a: 0.3 }]
    return []
  }, [w.subdials])

  const hourIdx = useMemo(() => [0, 3, 6, 9], [])
  const normalIdx = useMemo(() => [1, 2, 4, 5, 7, 8, 10, 11], [])
  const skipIdx = w.skipIdx || []

  const idxBig = w.slimIndices ? [0.2, 0.05, 0.035] : [0.27, 0.095, 0.045]
  const idxNormal = w.slimIndices ? [0.16, 0.035, 0.03] : [0.2, 0.065, 0.04]

  return (
    <group>
      {/* ---------------- case ---------------- */}
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh
          geometry={lathe([
            [0, -0.34], [1.18, -0.34], [1.4, -0.31], [1.51, -0.22], [1.555, -0.1],
            [1.555, 0.16], [1.5, 0.24], [1.3, 0.24], [1.3, 0.22], [0, 0.22],
          ])}
          material={mats.brushed}
        >
          {/* polished chamfer ring */}
        </mesh>
        <mesh
          geometry={lathe([
            [1.3, 0.22], [1.53, 0.22], [1.53, 0.31], [1.48, 0.375], [1.35, 0.375], [1.3, 0.34],
          ])}
          material={mats.polished}
        />
      </group>

      {/* bezel details */}
      {w.bezel === 'fluted' && (
        <Ring
          count={72}
          radius={1.535}
          z={0.3}
          size={[0.05, 0.05, 0.14]}
          material={mats.polished}
        />
      )}
      {w.bezel === 'diver' && mats.insert && (
        <mesh position={[0, 0, 0.3755]} material={mats.insert}>
          <ringGeometry args={[1.33, 1.5, 128]} />
        </mesh>
      )}
      {w.bezel === 'smooth' && (
        <mesh position={[0, 0, 0.3755]} material={mats.polished}>
          <ringGeometry args={[1.34, 1.36, 128]} />
        </mesh>
      )}

      {/* ---------------- dial ---------------- */}
      <mesh position={[0, 0, DIAL_Z]} material={mats.dial}>
        <circleGeometry args={[DIAL_R, 128]} />
      </mesh>

      {/* applied indices */}
      <Ring
        count={12}
        radius={1.04}
        z={DIAL_Z + 0.02}
        size={idxBig}
        material={mats.polished}
        only={hourIdx}
        skip={skipIdx}
      />
      <Ring
        count={12}
        radius={1.06}
        z={DIAL_Z + 0.018}
        size={idxNormal}
        material={mats.polished}
        only={normalIdx}
        skip={skipIdx}
      />
      {w.lume && (
        <>
          <Ring
            count={12}
            radius={1.04}
            z={DIAL_Z + 0.044}
            size={[0.2, 0.05, 0.01]}
            material={mats.lume}
            only={hourIdx}
            skip={skipIdx}
          />
          <Ring
            count={12}
            radius={1.06}
            z={DIAL_Z + 0.04}
            size={[0.14, 0.04, 0.01]}
            material={mats.lume}
            only={normalIdx}
            skip={skipIdx}
          />
        </>
      )}

      {/* sub-dial hands */}
      {subHands.map((s, i) => (
        <group key={i} position={[s.x, s.y, 0.285]} rotation={[0, 0, s.a]}>
          <mesh position={[0, 0.07, 0]} material={mats.hand}>
            <boxGeometry args={[0.014, 0.2, 0.008]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.hand}>
            <cylinderGeometry args={[0.022, 0.022, 0.012, 20]} />
          </mesh>
        </group>
      ))}

      {/* main hands */}
      <group position={[0, 0, 0.29]} rotation={[0, 0, hourAngle]}>
        <mesh geometry={geos.hour} material={mats.hand} />
        {w.lume && <mesh geometry={geos.hourLume} material={mats.lume} position={[0, 0, 0.012]} />}
      </group>
      <group position={[0, 0, 0.307]} rotation={[0, 0, minuteAngle]}>
        <mesh geometry={geos.minute} material={mats.hand} />
        {w.lume && (
          <mesh geometry={geos.minuteLume} material={mats.lume} position={[0, 0, 0.012]} />
        )}
      </group>
      <group ref={secondRef} position={[0, 0, 0.326]}>
        <mesh geometry={geos.second} material={mats.second} />
        <mesh position={[0, -0.24, 0.006]} rotation={[Math.PI / 2, 0, 0]} material={mats.second}>
          <cylinderGeometry args={[0.04, 0.04, 0.012, 24]} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.332]} rotation={[Math.PI / 2, 0, 0]} material={mats.polished}>
        <cylinderGeometry args={[0.075, 0.075, 0.04, 32]} />
      </mesh>

      {/* domed sapphire crystal */}
      <mesh
        position={[0, 0, 0.345 + 0.117 - 8]}
        rotation={[Math.PI / 2, 0, 0]}
        material={mats.glass}
      >
        <sphereGeometry args={[8, 128, 16, 0, TAU, 0, Math.asin(1.34 / 8)]} />
      </mesh>

      {/* ---------------- crown + pushers ---------------- */}
      <group position={[1.6, 0, 0.02]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh material={mats.polished}>
          <cylinderGeometry args={[0.15, 0.15, 0.3, 28]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} material={mats.polished}>
          <cylinderGeometry args={[0.1, 0.12, 0.04, 28]} />
        </mesh>
        {/* grip ridges */}
        {[...Array(18)].map((_, i) => (
          <mesh
            key={i}
            position={[Math.cos((i / 18) * TAU) * 0.15, 0, Math.sin((i / 18) * TAU) * 0.15]}
            material={mats.brushed}
          >
            <boxGeometry args={[0.03, 0.26, 0.03]} />
          </mesh>
        ))}
      </group>
      {w.pushers &&
        [0.55, -0.55].map((a, i) => (
          <group
            key={i}
            position={[Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0.02]}
            rotation={[0, 0, a - Math.PI / 2]}
          >
            <mesh material={mats.polished}>
              <cylinderGeometry args={[0.085, 0.085, 0.22, 24]} />
            </mesh>
            <mesh position={[0, 0.12, 0]} material={mats.brushed}>
              <cylinderGeometry args={[0.105, 0.105, 0.05, 24]} />
            </mesh>
          </group>
        ))}

      {/* ---------------- lugs ---------------- */}
      {[
        [-0.7, 1.46, -1],
        [0.7, 1.46, -1],
        [-0.7, -1.46, 1],
        [0.7, -1.46, 1],
      ].map(([x, y, s], i) => (
        <RoundedBox
          key={i}
          args={[0.3, 0.62, 0.34]}
          radius={0.09}
          smoothness={4}
          position={[x, y, -0.02]}
          rotation={[s * 0.22, 0, 0]}
          material={mats.polished}
        />
      ))}

      {/* ---------------- strap / bracelet ---------------- */}
      {segments.map((s, i) =>
        w.bracelet ? (
          <group key={i} position={s.pos} rotation={[s.rotX, 0, 0]}>
            <RoundedBox
              args={[s.width * 0.38, s.len * 0.93, 0.15]}
              radius={0.05}
              smoothness={3}
              material={mats.polished}
            />
            {[-1, 1].map((d) => (
              <RoundedBox
                key={d}
                args={[s.width * 0.29, s.len * 0.93, 0.14]}
                radius={0.04}
                smoothness={3}
                position={[d * s.width * 0.34, 0, -0.004]}
                material={mats.brushed}
              />
            ))}
          </group>
        ) : (
          <RoundedBox
            key={i}
            args={[s.width, s.len * 0.985, 0.15]}
            radius={0.04}
            smoothness={3}
            position={s.pos}
            rotation={[s.rotX, 0, 0]}
            material={mats.leather}
          />
        )
      )}
    </group>
  )
}

/* ================================================================== */
/* Orbit ring behind the watch (thin line, ticks and a red arc)         */
/* ================================================================== */
function Orbit() {
  const ticks = useRef()
  const arc = useRef()
  const width = useThree((st) => st.size.width)
  const mobile = width < 800

  const mats = useMemo(
    () => ({
      line: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, depthWrite: false }),
      tick: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false }),
      red: new THREE.MeshBasicMaterial({ color: '#ff2a3a', transparent: true, opacity: 0.9, depthWrite: false }),
    }),
    []
  )

  useFrame((_, dt) => {
    if (ticks.current) ticks.current.rotation.z += dt * 0.03
    if (arc.current) arc.current.rotation.z -= dt * 0.07
  })

  return (
    <group position={[mobile ? 0 : 3, mobile ? 1.15 : 0, -2.5]} scale={mobile ? 0.6 : 1}>
      <mesh material={mats.line}>
        <torusGeometry args={[3.1, 0.006, 8, 180]} />
      </mesh>
      <group ref={ticks}>
        <Ring count={120} radius={3.45} z={0} size={[0.12, 0.01, 0.004]} material={mats.tick} />
      </group>
      <group ref={arc}>
        <mesh material={mats.red}>
          <torusGeometry args={[3.1, 0.014, 8, 180, Math.PI * 0.5]} />
        </mesh>
      </group>
    </group>
  )
}

/* ================================================================== */
/* Optional: your own .glb model                                       */
/* ================================================================== */
function GLBWatch({ url }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => {
    const c = scene.clone(true)
    const box = new THREE.Box3().setFromObject(c)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const s = 4 / Math.max(size.x, size.y, size.z)
    c.scale.setScalar(s)
    c.position.sub(center.multiplyScalar(s))
    return c
  }, [scene])
  return <primitive object={obj} />
}

/* ================================================================== */
/* Scroll-driven rig                                                   */
/* ================================================================== */
function Rig({ progress }) {
  const refs = useRef([])
  const t = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const width = useThree((s) => s.size.width)
  const mobile = width < 800

  useEffect(() => {
    const move = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useFrame((state, dt) => {
    const target = progress.current * (WATCHES.length - 1)
    t.current = THREE.MathUtils.damp(t.current, target, 4, dt)
    const time = state.clock.elapsedTime

    refs.current.forEach((g, i) => {
      if (!g) return
      const u = t.current - i
      const a = Math.abs(u)
      g.visible = a < 1.25
      if (!g.visible) return

      const baseX = mobile ? 0 : 3
      const baseY = mobile ? 1.15 : 0
      const spread = mobile ? 4 : 7.5

      g.position.set(baseX - u * spread, baseY + Math.sin(time * 0.8 + i) * 0.09, -a * 3)
      g.rotation.set(
        0.1 - pointer.current.y * 0.15,
        -u * Math.PI * 0.75 + pointer.current.x * 0.3 + Math.sin(time * 0.5) * 0.1,
        -0.3 + u * 0.2
      )
      g.scale.setScalar((mobile ? 0.6 : 0.95) * (1 - a * 0.15))
    })
  })

  return (
    <>
      {WATCHES.map((w, i) => (
        <group key={w.id} ref={(el) => (refs.current[i] = el)}>
          {w.model ? <GLBWatch url={w.model} /> : <ProceduralWatch w={w} />}
        </group>
      ))}
    </>
  )
}

/* ================================================================== */
/* Canvas                                                              */
/* ================================================================== */
const lights = [
  { p: [0, 6, 4], s: [12, 2.5, 1], i: 4.5, c: '#ffffff' },
  { p: [-7, 1, 3], s: [3, 8, 1], i: 3, c: '#ffffff' },
  { p: [7, 0, -3], s: [3, 8, 1], i: 5, c: '#ffffff' },
  { p: [0, -5, 4], s: [10, 1.5, 1], i: 2, c: '#ffffff' },
  { p: [5, 4, 6], s: [4, 4, 1], i: 3, c: '#ffffff' },
  // red rim lights: give the metal a deep red reflection
  { p: [-6, -2, -4], s: [3, 9, 1], i: 6, c: '#ff1f35' },
  { p: [8, 3, -5], s: [2, 8, 1], i: 4, c: '#ff2a3a' },
]

export default function WatchScene({ progress, paused }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 11], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={paused ? 'never' : 'always'}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.1
      }}
    >
      <ambientLight intensity={0.25} />
      <spotLight position={[6, 6, 8]} angle={0.45} penumbra={1} intensity={140} />
      <pointLight position={[-6, 2, -4]} color="#ff2a3a" intensity={70} />

      <Environment resolution={512}>
        {lights.map((l, i) => (
          <Lightformer
            key={i}
            form="rect"
            color={l.c}
            intensity={l.i}
            position={l.p}
            scale={l.s}
            onUpdate={(self) => self.lookAt(0, 0, 0)}
          />
        ))}
      </Environment>

      <Sparkles count={45} scale={[14, 8, 6]} size={1.8} speed={0.25} opacity={0.45} color="#ff4d5c" />

      <Orbit />

      <Suspense fallback={null}>
        <Rig progress={progress} />
      </Suspense>
    </Canvas>
  )
}