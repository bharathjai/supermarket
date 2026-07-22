import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'

// Vite replaces this URL with the final fingerprinted asset path during build.
const supermarketUrl = new URL('../assets/supermarket.glb', import.meta.url).href

export default function Supermarket({ onReady }) {
  const { scene } = useGLTF(supermarketUrl)

  // Clone once so this component never mutates useGLTF's shared cached scene.
  const supermarket = useMemo(() => scene.clone(true), [scene])

  useEffect(() => {
    const enhancedFloorMaterials = []

    supermarket.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true
        object.receiveShadow = true

        if (object.name === 'Main_Floor') {
          const sourceMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material]

          const premiumMaterials = sourceMaterials.map((sourceMaterial) => {
            // Preserve the authored material while tuning its HDR reflections.
            const floorMaterial = sourceMaterial.clone()
            floorMaterial.name = `${sourceMaterial.name}_Premium`
            floorMaterial.metalness = 0.02
            floorMaterial.roughness = 0.26
            floorMaterial.envMapIntensity = 0.85
            floorMaterial.needsUpdate = true
            enhancedFloorMaterials.push(floorMaterial)
            return floorMaterial
          })

          object.material = Array.isArray(object.material)
            ? premiumMaterials
            : premiumMaterials[0]
        }
      }
    })

    supermarket.updateMatrixWorld(true)
    onReady(supermarket)

    return () => {
      onReady(null)
      enhancedFloorMaterials.forEach((material) => material.dispose())
    }
  }, [onReady, supermarket])

  return <primitive object={supermarket} />
}

useGLTF.preload(supermarketUrl)
