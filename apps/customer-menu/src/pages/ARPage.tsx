import { useEffect, useRef } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'

export default function ARPage() {
  const { dishId } = useParams()
  const [searchParams] = useSearchParams()
  const modelUrl = searchParams.get('model')
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    // Start camera
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      } catch (err) {
        console.error('Camera error:', err)
      }
    }
    startCamera()

    // Load Three.js and create AR scene
    const loadThreeJS = () => {
      return new Promise<void>((resolve, reject) => {
        if ((window as any).THREE) {
          resolve()
          return
        }
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
        script.onload = () => resolve()
        script.onerror = () => reject()
        document.head.appendChild(script)
      })
    }

    const initThreeJS = async () => {
      await loadThreeJS()
      const THREE = (window as any).THREE
      const canvas = canvasRef.current
      if (!canvas) return

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap

      // Lights
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
      scene.add(ambientLight)
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
      directionalLight.position.set(5, 10, 7)
      directionalLight.castShadow = true
      scene.add(directionalLight)
      const fillLight = new THREE.DirectionalLight(0xffaa77, 0.3)
      fillLight.position.set(-5, 5, -5)
      scene.add(fillLight)

      // Determine which dish to show based on dishId or URL param
      const dishParam = searchParams.get('dish') || ''
      const dishName = searchParams.get('name') || ''

      // Create dish group
      const dishGroup = new THREE.Group()
      
      if (dishName.includes('بيتزا') || dishParam) {
        createPizza(THREE, dishGroup)
      } else if (dishName.includes('برجر') || dishName.includes('burger')) {
        createBurger(THREE, dishGroup)
      } else if (dishName.includes('سلطة') || dishName.includes('salad')) {
        createSalad(THREE, dishGroup)
      } else {
        createPizza(THREE, dishGroup) // default
      }
      
      scene.add(dishGroup)

      camera.position.set(0, 3, 5)
      camera.lookAt(0, 0, 0)

      // Auto-rotate
      let animationId: number
      const animate = () => {
        animationId = requestAnimationFrame(animate)
        dishGroup.rotation.y += 0.005
        renderer.render(scene, camera)
      }
      animate()

      // Resize handler
      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
      }
      window.addEventListener('resize', handleResize)

      return () => {
        cancelAnimationFrame(animationId)
        window.removeEventListener('resize', handleResize)
      }
    }

    initThreeJS()

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach((t) => t.stop())
      }
    }
  }, [dishId, modelUrl])

  return (
    <div className="fixed inset-0 bg-black">
      {/* Camera Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Three.js Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ touchAction: 'none' }}
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex items-center justify-between">
            <a href={`/dish/${dishId}`} className="pointer-events-auto bg-white/20 backdrop-blur p-2 rounded-full">
              <ArrowLeft size={24} className="text-white" />
            </a>
            <div className="text-white font-bold flex items-center gap-2">
              🥽 AR Experience
            </div>
            <div className="w-10" />
          </div>
        </div>

        {/* Center Info */}
        <div className="absolute top-20 left-0 right-0 flex justify-center">
          <div className="bg-black/50 backdrop-blur text-white px-4 py-2 rounded-full text-sm">
            🍕 حرك الجوال لتدوير الطبق
          </div>
        </div>

        {/* Bottom Action */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
          <a
            href={`/dish/${dishId}`}
            className="pointer-events-auto block w-full bg-primary text-white p-4 rounded-2xl font-bold text-center"
          >
            🛒 أضف للطلب
          </a>
        </div>
      </div>
    </div>
  )
}

function createPizza(THREE: any, group: any) {
  // Pizza Plate - white ceramic with slight reflection
  const plateGeometry = new THREE.CylinderGeometry(2.0, 2.0, 0.08, 64)
  const plateMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xFAFAFA, 
    roughness: 0.2,
    metalness: 0.1
  })
  const plate = new THREE.Mesh(plateGeometry, plateMaterial)
  plate.position.y = -0.04
  plate.receiveShadow = true
  group.add(plate)
  
  // Plate rim (slightly raised edge)
  const rimGeometry = new THREE.TorusGeometry(2.0, 0.06, 16, 64)
  const rimMaterial = new THREE.MeshStandardMaterial({ color: 0xF0F0F0, roughness: 0.2 })
  const rim = new THREE.Mesh(rimGeometry, rimMaterial)
  rim.position.y = 0.02
  rim.rotation.x = Math.PI / 2
  group.add(rim)

  // Pizza Base (dough) - slightly irregular shape
  const baseGeometry = new THREE.CylinderGeometry(1.7, 1.7, 0.15, 48)
  const baseMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xF4D03F, 
    roughness: 0.8,
  })
  const base = new THREE.Mesh(baseGeometry, baseMaterial)
  base.position.y = 0.05
  base.castShadow = true
  group.add(base)
  
  // Crust (thicker edge with brown color)
  const crustGeometry = new THREE.TorusGeometry(1.7, 0.15, 16, 48)
  const crustMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xD2691E, 
    roughness: 0.9,
  })
  const crust = new THREE.Mesh(crustGeometry, crustMaterial)
  crust.position.y = 0.15
  crust.rotation.x = Math.PI / 2
  crust.castShadow = true
  group.add(crust)
  
  // Cheese layer (slightly smaller than base, white-yellow)
  const cheeseGeometry = new THREE.CylinderGeometry(1.6, 1.6, 0.02, 48)
  const cheeseMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xFFF8DC, 
    roughness: 0.6,
  })
  const cheese = new THREE.Mesh(cheeseGeometry, cheeseMaterial)
  cheese.position.y = 0.16
  group.add(cheese)
  
  // Pepperoni pieces (more realistic - flat cylinders with slight curve)
  const pepperoniPositions = [
    [0.4, 0.18, 0.3], [-0.5, 0.18, -0.2], [0.2, 0.18, -0.5], 
    [-0.3, 0.18, 0.5], [0.6, 0.18, 0.1], [-0.1, 0.18, 0.7],
    [0.8, 0.18, -0.3], [-0.7, 0.18, 0.1], [0.0, 0.18, 0.0]
  ]
  pepperoniPositions.forEach(([x, y, z]) => {
    const pepGeometry = new THREE.CylinderGeometry(0.18, 0.18, 0.03, 16)
    const pepMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xB22222, 
      roughness: 0.7,
    })
    const pep = new THREE.Mesh(pepGeometry, pepMaterial)
    pep.position.set(x, y, z)
    group.add(pep)
  })
  
  // Cheese bubbles (small spheres scattered)
  const bubblePositions = [
    [0.5, 0.19, 0.1], [-0.2, 0.19, 0.5], [0.1, 0.19, -0.6],
    [-0.6, 0.19, -0.4], [0.7, 0.19, -0.1], [0.3, 0.19, 0.8]
  ]
  bubblePositions.forEach(([x, y, z]) => {
    const size = 0.05 + Math.random() * 0.06
    const bubbleGeometry = new THREE.SphereGeometry(size, 8, 8)
    const bubbleMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xF7DC6F, 
      roughness: 0.4,
    })
    const bubble = new THREE.Mesh(bubbleGeometry, bubbleMaterial)
    bubble.position.set(x, y, z)
    group.add(bubble)
  })
  
  // Basil leaves (small green planes)
  const basilPositions = [
    [0.3, 0.19, 0.2], [-0.4, 0.19, -0.1], [0.1, 0.19, -0.3]
  ]
  basilPositions.forEach(([x, y, z]) => {
    const basilGeometry = new THREE.PlaneGeometry(0.15, 0.15)
    const basilMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x228B22, 
      side: THREE.DoubleSide,
      roughness: 0.8,
    })
    const basil = new THREE.Mesh(basilGeometry, basilMaterial)
    basil.position.set(x, y, z)
    basil.rotation.x = -Math.PI / 2 + Math.random() * 0.3
    basil.rotation.z = Math.random() * Math.PI
    group.add(basil)
  })
  
  // Olive oil sheen (very thin transparent layer on top)
  const sheenGeometry = new THREE.CylinderGeometry(1.6, 1.6, 0.001, 48)
  const sheenMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xFFD700, 
    transparent: true,
    opacity: 0.1,
    roughness: 0.1,
    metalness: 0.3
  })
  const sheen = new THREE.Mesh(sheenGeometry, sheenMaterial)
  sheen.position.y = 0.18
  group.add(sheen)
}

function createBurger(THREE: any, group: any) {
  // Bottom Bun
  const bottomBunGeometry = new THREE.CylinderGeometry(1.3, 1.2, 0.3, 32)
  const bunMaterial = new THREE.MeshStandardMaterial({ color: 0xE8A65D, roughness: 0.8 })
  const bottomBun = new THREE.Mesh(bottomBunGeometry, bunMaterial)
  bottomBun.position.y = 0.15
  bottomBun.castShadow = true
  group.add(bottomBun)
  
  // Bottom Bun seeds
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2
    const radius = 1.1 + Math.random() * 0.2
    const seedGeometry = new THREE.SphereGeometry(0.03, 4, 4)
    const seedMaterial = new THREE.MeshStandardMaterial({ color: 0xF5DEB3, roughness: 0.5 })
    const seed = new THREE.Mesh(seedGeometry, seedMaterial)
    seed.position.set(Math.cos(angle) * radius, 0.32, Math.sin(angle) * radius)
    group.add(seed)
  }
  
  // Lettuce
  const lettuceGeometry = new THREE.CylinderGeometry(1.4, 1.4, 0.05, 32, 1, true)
  const lettuceMaterial = new THREE.MeshStandardMaterial({ color: 0x7CFC00, roughness: 0.7, side: THREE.DoubleSide })
  const lettuce = new THREE.Mesh(lettuceGeometry, lettuceMaterial)
  lettuce.position.y = 0.35
  group.add(lettuce)
  
  // Patty
  const pattyGeometry = new THREE.CylinderGeometry(1.2, 1.2, 0.25, 32)
  const pattyMaterial = new THREE.MeshStandardMaterial({ color: 0x5D4037, roughness: 0.9 })
  const patty = new THREE.Mesh(pattyGeometry, pattyMaterial)
  patty.position.y = 0.5
  patty.castShadow = true
  group.add(patty)
  
  // Cheese
  const cheeseGeometry = new THREE.BoxGeometry(1.6, 0.04, 1.6)
  const cheeseMaterial = new THREE.MeshStandardMaterial({ color: 0xFFD700, roughness: 0.5 })
  const cheese = new THREE.Mesh(cheeseGeometry, cheeseMaterial)
  cheese.position.y = 0.65
  cheese.rotation.y = 0.1
  group.add(cheese)
  
  // Tomato slices
  const tomatoPositions = [[0.5, 0.7, 0.3], [-0.4, 0.7, -0.3], [0.2, 0.7, -0.6]]
  tomatoPositions.forEach(([x, y, z]) => {
    const tomatoGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16)
    const tomatoMaterial = new THREE.MeshStandardMaterial({ color: 0xFF6347, roughness: 0.6 })
    const tomato = new THREE.Mesh(tomatoGeometry, tomatoMaterial)
    tomato.position.set(x, y, z)
    group.add(tomato)
  })
  
  // Top Bun
  const topBunGeometry = new THREE.SphereGeometry(1.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)
  const topBun = new THREE.Mesh(topBunGeometry, bunMaterial)
  topBun.position.y = 0.72
  topBun.castShadow = true
  group.add(topBun)
  
  // Top Bun seeds
  for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * 1.0
    const seedGeometry = new THREE.SphereGeometry(0.03, 4, 4)
    const seedMaterial = new THREE.MeshStandardMaterial({ color: 0xF5DEB3, roughness: 0.5 })
    const seed = new THREE.Mesh(seedGeometry, seedMaterial)
    const y = 0.72 + Math.cos(radius / 1.3 * Math.PI / 2) * 1.3 * 0.7
    const r = Math.sin(radius / 1.3 * Math.PI / 2) * 1.3
    seed.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r)
    group.add(seed)
  }
}

function createSalad(THREE: any, group: any) {
  // Bowl
  const bowlGeometry = new THREE.SphereGeometry(1.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)
  const bowlMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xFFFFFF, 
    roughness: 0.2,
    side: THREE.DoubleSide
  })
  const bowl = new THREE.Mesh(bowlGeometry, bowlMaterial)
  bowl.position.y = 0.5
  bowl.rotation.x = Math.PI
  bowl.castShadow = true
  group.add(bowl)
  
  // Lettuce base (green sphere slightly flattened)
  const lettuceBaseGeometry = new THREE.SphereGeometry(1.2, 16, 16)
  const lettuceBaseMaterial = new THREE.MeshStandardMaterial({ color: 0x7CFC00, roughness: 0.8 })
  const lettuceBase = new THREE.Mesh(lettuceBaseGeometry, lettuceBaseMaterial)
  lettuceBase.position.y = 0.3
  lettuceBase.scale.y = 0.6
  group.add(lettuceBase)
  
  // Tomato chunks
  const tomatoColors = [0xFF6347, 0xFF4500, 0xDC143C]
  for (let i = 0; i < 8; i++) {
    const tomatoGeometry = new THREE.SphereGeometry(0.15 + Math.random() * 0.1, 8, 8)
    const tomatoMaterial = new THREE.MeshStandardMaterial({ color: tomatoColors[Math.floor(Math.random() * 3)], roughness: 0.6 })
    const tomato = new THREE.Mesh(tomatoGeometry, tomatoMaterial)
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * 0.8
    tomato.position.set(Math.cos(angle) * radius, 0.5 + Math.random() * 0.3, Math.sin(angle) * radius)
    group.add(tomato)
  }
  
  // Cucumber slices
  for (let i = 0; i < 6; i++) {
    const cucumberGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12)
    const cucumberMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22, roughness: 0.7 })
    const cucumber = new THREE.Mesh(cucumberGeometry, cucumberMaterial)
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * 0.7
    cucumber.position.set(Math.cos(angle) * radius, 0.6 + Math.random() * 0.2, Math.sin(angle) * radius)
    cucumber.rotation.x = Math.PI / 2 + Math.random() * 0.5
    group.add(cucumber)
  }
  
  // Onion rings (purple tori)
  for (let i = 0; i < 4; i++) {
    const onionGeometry = new THREE.TorusGeometry(0.25, 0.04, 8, 16)
    const onionMaterial = new THREE.MeshStandardMaterial({ color: 0x9370DB, roughness: 0.6, side: THREE.DoubleSide })
    const onion = new THREE.Mesh(onionGeometry, onionMaterial)
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * 0.6
    onion.position.set(Math.cos(angle) * radius, 0.7 + Math.random() * 0.2, Math.sin(angle) * radius)
    onion.rotation.x = Math.random() * Math.PI
    group.add(onion)
  }
}
