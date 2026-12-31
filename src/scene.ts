import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { origins, pick, place, sample, path } from './motion'

export interface Settings {
  time: number
  lift: number
  showPath: boolean
  labels: boolean
  axes: boolean
  light: boolean
}
const V = T.Vector3
function dispose(root: T.Object3D) {
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Line) {
      o.geometry.dispose()
      for (const m of [o.material].flat()) {
        m.map?.dispose()
        m.dispose()
      }
    }
  })
}
function arm(model: T.Group) {
  const links = origins.map(([x, y, z, rx]) => {
    const group = new T.Group()
    group.position.set(x, y, z)
    group.rotation.x = rx
    return group
  })
  for (let i = 1; i < 8; i++) links[i - 1].add(links[i])
  const hand = new T.Group()
  hand.position.z = 0.107
  hand.rotation.z = -Math.PI / 4
  links[7].add(hand)
  const left = new T.Group(),
    right = new T.Group()
  hand.add(left, right)
  left.position.z = right.position.z = 0.0584
  right.rotation.z = Math.PI
  const parts: Record<string, T.Group> = { finger: left, hand }
  links.forEach((l, i) => (parts['link' + i] = l))
  for (const obj of [...model.children]) {
    const m = obj as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
    const mat = m.material
    mat.color.set(
      (
        {
          white: 0xd7dfe8,
          off_white: 0x394455,
          black: 0x19212d,
          light_blue: 0x0beabb,
          green: 0x42ffc8,
        } as Record<string, number>
      )[mat.name],
    )
    mat.metalness = 0.24
    mat.roughness = 0.38
    parts[obj.name.split('_')[0]].add(obj)
    if (obj.name.startsWith('finger')) right.add(obj.clone())
  }
  return {
    base: links[0],
    pose(q: number[], gap: number) {
      q.forEach((angle, i) => (links[i + 1].rotation.z = angle))
      left.position.y = gap
      right.position.y = -gap
    },
  }
}
function spot(radius: number, alpha: number, color: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, color)
  grad.addColorStop(1, color + '00')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const plane = new T.Mesh(
    new T.PlaneGeometry(radius * 2, radius * 2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      opacity: alpha,
      depthWrite: false,
    }),
  )
  return plane
}
function dashed(points: T.Vector3[], color: number, dashSize: number, gapSize: number) {
  const line = new T.Line(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineDashedMaterial({ color, dashSize, gapSize }),
  )
  line.computeLineDistances()
  return line
}
const cameras = {
  默认视角: [1.52, -1.91, 1.07],
  正视图: [0.31, -2.3, 0.32],
  俯视图: [0.31, 0.0899, 2.7],
  侧视图: [2.75, 0.09, 0.32],
}
export type View = keyof typeof cameras
export function initScene(host: HTMLDivElement, initial: Settings, onError: () => void, onReady: () => void) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const canvas = renderer.domElement
  host.prepend(canvas)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(25, 1, 0.01, 20)
  camera.up.set(0, 0, 1)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minDistance = 0.9
  controls.maxDistance = 4.5
  controls.maxPolarAngle = Math.PI / 2
  const hemi = new T.HemisphereLight(0xeefaff, 0x7184a4, 1.65)
  scene.add(hemi)
  function light(x: number, y: number, z: number, color: number, intensity: number) {
    const l = new T.DirectionalLight(color, intensity)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(1, -2, 3, 0xfff8ea, 2.25)
  light(-1, 1, 1, 0xc2ebff, 2.6)
  light(-2, -0.5, 0, 0x8abaff, 0.8)
  const floor = new T.Mesh(
    new T.PlaneGeometry(16, 16),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { tint: { value: new T.Color() } },
      vertexShader: `varying vec2 uvWorld;
      void main(){ uvWorld=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 uvWorld; uniform vec3 tint;
      float grid(float size){
        vec2 p=uvWorld/size;
        vec2 v=abs(fract(p-0.5)-0.5)/max(fwidth(p),vec2(0.0001));
        return 1.-min(min(v.x,v.y),1.);
      }
      void main(){
        float fade=1.-smoothstep(0.2,1.85,length(uvWorld-vec2(.2,0.)));
        gl_FragColor=vec4(tint,(grid(.1)*.28+grid(.5)*.18)*fade);
        #include <colorspace_fragment>
      }`,
    }),
  )
  scene.add(floor)
  const shadow = spot(0.27, 0.76, '#000000'),
    blockShadow = spot(0.095, 0.85, '#000000')
  blockShadow.position.z = shadow.position.z = 0.0005
  shadow.position.x = -0.03
  scene.add(shadow, blockShadow)
  const cube = new T.Mesh(
    new RoundedBoxGeometry(0.07, 0.07, 0.07, 3, 0.003),
    new T.MeshStandardMaterial({ color: 0xff8225, roughness: 0.43, metalness: 0.12, emissive: 0x451000 }),
  )
  scene.add(cube)
  const base = new T.Mesh(
    new T.CylinderGeometry(0.117, 0.13, 0.024, 64),
    new T.MeshStandardMaterial({ color: 0x344051, metalness: 0.42 }),
  )
  base.rotation.x = Math.PI / 2
  base.position.set(-0.028, 0, -0.008)
  scene.add(base)
  const band = new T.Mesh(
    new T.TorusGeometry(0.123, 0.0016, 8, 96),
    new T.MeshBasicMaterial({ color: 0x55f4c5 }),
  )
  band.position.set(-0.028, 0, 0.001)
  scene.add(band)
  const goal = new T.Group()
  goal.position.set(place[0], place[1], 0.002)
  const square = new T.Mesh(
    new T.PlaneGeometry(0.139, 0.139),
    new T.MeshBasicMaterial({ color: 0x27ffc0, transparent: true, opacity: 0.18, depthWrite: false }),
  )
  goal.add(square, spot(0.18, 0.25, '#14ffc8'))
  goal.add(
    dashed(
      [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
        [-1, 1],
      ].map(([x, y]) => new V(x * 0.07, y * 0.07, 0.001)),
      0x64fcd6,
      0.022,
      0.013,
    ),
  )
  scene.add(goal)
  let route: T.Group | undefined
  const axes = new T.Group()
  for (let i = 0; i < 3; i++) {
    const helper = new T.ArrowHelper(
      new V().setComponent(i, 1),
      new V(),
      0.115,
      [0xff586b, 0x7dff73, 0x58afff][i],
      0.022,
      0.012,
    )
    axes.add(helper)
  }
  scene.add(axes)
  let state = initial,
    robot: ReturnType<typeof arm> | undefined,
    disposed = false,
    lastLift = 0
  const gizmo = Array.from(host.querySelectorAll<SVGGElement>('.gizmo g'))
  const tags = Array.from(host.querySelectorAll<HTMLElement>('[data-tag]'))
  function render() {
    if (disposed) return
    const { time, lift, labels, showPath, light } = state
    const frame = sample(time, lift)
    robot?.pose(frame.q, frame.gap)
    cube.position.fromArray(frame.cube)
    blockShadow.position.set(cube.position.x, cube.position.y, 0.0005)
    blockShadow.material.opacity = 0.85 - (0.6 * (cube.position.z - 0.035)) / 0.32
    axes.visible = state.axes
    axes.position.fromArray(frame.tcp)
    axes.rotation.set(Math.PI, 0, Math.PI / 2, 'ZYX')
    if (lift !== lastLift) {
      if (route) {
        scene.remove(route)
        dispose(route)
      }
      const points = [pick, ...Array.from({ length: 49 }, (_, i) => path(i / 48, lift)), place]
      const curve = new T.CurvePath<T.Vector3>()
      const vertices = points.map((p) => new V().fromArray(p))
      vertices.slice(1).forEach((v, i) => curve.add(new T.LineCurve3(vertices[i], v)))
      route = new T.Group()
      const len = curve.getLength(),
        mat = new T.MeshBasicMaterial({ color: 0x57ffce })
      for (let d = 0; d < len; d += 0.029) {
        const a = curve.getPoint(d / len),
          b = curve.getPoint(Math.min(1, (d + 0.017) / len))
        const segment = new T.Mesh(new T.CylinderGeometry(0.0019, 0.0019, a.distanceTo(b), 6), mat)
        segment.position.lerpVectors(a, b, 0.5)
        segment.quaternion.setFromUnitVectors(new V(0, 1, 0), b.sub(a).normalize())
        route.add(segment)
      }
      scene.add(route)
      lastLift = lift
    }
    route!.visible = showPath
    floor.material.uniforms.tint.value.set(light ? 0x5c7b89 : 0x536a7e)
    renderer.render(scene, camera)
    gizmo.forEach((el, i) => {
      const v = new V().setComponent(i, 1).applyQuaternion(camera.quaternion.clone().invert())
      el.firstElementChild!.setAttribute('x2', String(v.x * 26))
      el.firstElementChild!.setAttribute('y2', String(-v.y * 26))
      el.lastElementChild!.setAttribute('x', String(v.x * 37))
      el.lastElementChild!.setAttribute('y', String(-v.y * 37))
    })
    const anchors = [
      new V(0, 0, 0.333).applyMatrix4(robot?.base.matrixWorld ?? new T.Matrix4()),
      new V().fromArray(frame.tcp).add(new V(0, 0, 0.068)),
      cube.position,
      goal.position,
    ]
    tags.forEach((el, i) => {
      const p = anchors[i].clone().project(camera)
      el.style.left = (p.x * 0.5 + 0.5) * 100 + '%'
      el.style.top = (0.5 - p.y * 0.5) * 100 + '%'
      el.hidden = !robot || !labels || Math.abs(p.x) > 0.88 || Math.abs(p.y) > 0.94 || (i === 3 && time > 5.8)
    })
  }
  function view(name: View) {
    controls.target.set(0.31, 0.09, 0.32)
    camera.position.fromArray(cameras[name])
    controls.update()
    render()
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.fov = Math.max(22.3, 28 / camera.aspect)
    camera.updateProjectionMatrix()
    render()
  }
  controls.addEventListener('change', render)
  view('默认视角')
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
    './model/panda.glb',
    (gltf) => {
      if (disposed) {
        dispose(gltf.scene)
        return
      }
      robot = arm(gltf.scene)
      robot.base.position.z = 0
      scene.add(robot.base)
      render()
      onReady()
    },
    undefined,
    () => {
      if (!disposed) onError()
    },
  )
  return {
    view,
    update(next: Settings) {
      state = next
      render()
    },
    destroy() {
      disposed = true
      controls.dispose()
      observer.disconnect()
      dispose(scene)
      renderer.dispose()
      canvas.remove()
    },
  }
}
