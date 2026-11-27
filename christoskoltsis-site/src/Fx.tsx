import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }

/** Πορτοκαλί 3D σχήματα που αιωρούνται και ακολουθούν το ποντίκι */
export function Hero3D() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!; let raf = 0, visible = true
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); el.appendChild(renderer.domElement)
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100); cam.position.z = 9
    scene.add(new THREE.HemisphereLight(0xffffff, 0xf3d6c2, 1.6))
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key)
    const orange = new THREE.MeshPhysicalMaterial({ color: 0xe56410, roughness: .28, clearcoat: 1, clearcoatRoughness: .15 })
    const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: .8 })
    const ink = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1b, roughness: .4, clearcoat: .6 })
    const items: { m: THREE.Mesh; base: THREE.Vector3; sp: number; ph: number }[] = []
    const add = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, s = 1) => {
      const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(Math.random() * 3, Math.random() * 3, 0)
      scene.add(m); items.push({ m, base: m.position.clone(), sp: .4 + Math.random() * .5, ph: Math.random() * 6 })
    }
    add(new THREE.TorusGeometry(1, .34, 40, 90), orange, -2.4, 1.3, 0, .9)
    add(new THREE.SphereGeometry(.7, 48, 48), white, 2.5, -1.2, .5)
    add(new THREE.IcosahedronGeometry(.6, 0), ink, 2.2, 1.9, -1)
    add(new THREE.SphereGeometry(.38, 40, 40), orange, -1.6, -1.9, 1)
    add(new THREE.TorusKnotGeometry(.45, .16, 120, 20), orange, 0.4, 2.4, -2, .9)
    add(new THREE.CapsuleGeometry(.28, .7, 10, 24), white, -3.1, -0.4, -1.2)
    const size = () => { const w = el.clientWidth, h = el.clientHeight || 1; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
    size(); const ro = new ResizeObserver(size); ro.observe(el)
    const mouse = { x: 0, y: 0 }, tgt = { x: 0, y: 0 }
    const mv = (e: PointerEvent) => { tgt.x = e.clientX / innerWidth - .5; tgt.y = e.clientY / innerHeight - .5 }
    addEventListener('pointermove', mv)
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) loop() }); io.observe(el)
    const still = reduced(), t0 = performance.now()
    const loop = () => {
      raf = 0; if (!visible) return
      const t = (performance.now() - t0) / 1000
      mouse.x += (tgt.x - mouse.x) * .05; mouse.y += (tgt.y - mouse.y) * .05
      items.forEach((it, i) => {
        const d = (i % 3 + 1) * .35
        it.m.position.x = it.base.x + mouse.x * d * 2
        it.m.position.y = it.base.y - mouse.y * d * 2 + (still ? 0 : Math.sin(t * it.sp + it.ph) * .18)
        if (!still) { it.m.rotation.x += .004 * it.sp; it.m.rotation.y += .006 * it.sp }
      })
      scene.rotation.y = mouse.x * .25; scene.rotation.x = mouse.y * .15
      renderer.render(scene, cam); if (!still || Math.abs(tgt.x - mouse.x) > .001) raf = requestAnimationFrame(loop)
    }
    loop()
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', mv); renderer.dispose(); el.innerHTML = '' }
  }, [])
  return <div className="hero3d" ref={ref} aria-hidden="true" />
}

/** Κάρτες που γέρνουν σε 3D με το ποντίκι + εμφάνιση με κύλιση */
export function useFx(route: string) {
  useEffect(() => {
    if (reduced()) { document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')); return }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .12 })
    const t = setTimeout(() => document.querySelectorAll('main .card:not(.face), main .flip, main .section, .risk, .bars3d').forEach((e, i) => {
      e.classList.add('reveal'); (e as HTMLElement).style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(e)
    }), 30)
    return () => { clearTimeout(t); io.disconnect() }
  }, [route])
  useEffect(() => {
    if (reduced() || matchMedia('(hover: none)').matches) return
    let cur: HTMLElement | null = null
    const reset = (c: HTMLElement) => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry') }
    const mv = (e: PointerEvent) => {
      const c = (e.target as HTMLElement).closest<HTMLElement>('.card:not(.booking):not(.calc .card):not(.face), .portrait')
      if (cur && cur !== c) reset(cur); cur = c; if (!c) return
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
      c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg')
      c.style.setProperty('--gx', (x + .5) * 100 + '%'); c.style.setProperty('--gy', (y + .5) * 100 + '%')
    }
    const out = () => { if (cur) reset(cur); cur = null }
    addEventListener('pointermove', mv); document.addEventListener('pointerleave', out)
    return () => { removeEventListener('pointermove', mv); document.removeEventListener('pointerleave', out) }
  }, [])
}

/** 3D μπάρες: κρατική σύνταξη απέναντι στο κενό */
export function Bars3D({ state, gap }: { state: number; gap: number }) {
  const max = Math.max(state + gap, 1)
  return <div className="bars3d" aria-hidden="true">
    <div className="bar3d" style={{ ['--h' as string]: state / max }}><i /><span>Κρατική</span></div>
    <div className="bar3d gap" style={{ ['--h' as string]: gap / max }}><i /><span>Κενό</span></div>
    <div className="bar3d goal" style={{ ['--h' as string]: 1 }}><i /><span>Στόχος</span></div>
  </div>
}
