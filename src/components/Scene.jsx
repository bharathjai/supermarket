import { Suspense, useCallback, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Html,
  ScrollControls,
} from '@react-three/drei'
import * as THREE from 'three'
import CameraController, {
  EntranceScrollCamera,
} from './CameraController.jsx'
import Supermarket from './Supermarket.jsx'

function LoadingIndicator() {
  return (
    <Html center>
      <div className="scene-loader" role="status" aria-live="polite">
        <span className="scene-loader__spinner" aria-hidden="true" />
        <span>Loading store</span>
      </div>
    </Html>
  )
}

function RefreshStaticShadows({ modelRoot }) {
  const renderer = useThree((state) => state.gl)

  useEffect(() => {
    if (!modelRoot) return

    // The store is static, so render its expensive shadow map only when ready.
    renderer.shadowMap.needsUpdate = true
  }, [modelRoot, renderer])

  return null
}

export default function Scene({ navigation }) {
  const [modelRoot, setModelRoot] = useState(null)
  const [hasScrolled, setHasScrolled] = useState(false)
  const handleModelReady = useCallback((model) => setModelRoot(model), [])
  const handleScrollStateChange = useCallback(
    (isScrolled) => setHasScrolled(isScrolled),
    [],
  )

  return (
    <section className="scene" aria-label="Interactive 3D supermarket">
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 2]}
        camera={{
          fov: 50,
          near: 0.1,
          far: 1000,
          position: [12, 8, 12],
        }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(0, 2, 0)

          // Modern Three.js uses physically correct lighting by default.
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.outputColorSpace = THREE.SRGBColorSpace
          gl.shadowMap.enabled = true
          gl.shadowMap.type = THREE.PCFSoftShadowMap
          gl.shadowMap.autoUpdate = false
          gl.shadowMap.needsUpdate = true
        }}
      >
        <color attach="background" args={['#d9e1dc']} />

        {/* HDR reflections plus balanced retail fill and key lighting. */}
        <Environment
          preset="warehouse"
          background={false}
          environmentIntensity={0.9}
        />
        <ambientLight color="#edf5f0" intensity={0.28} />
        <directionalLight
          castShadow
          color="#fff8ed"
          position={[8, 15, 7]}
          intensity={3}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={55}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
          shadow-bias={-0.0001}
          shadow-normalBias={0.02}
          shadow-radius={3}
        />

        <ScrollControls
          pages={2}
          damping={0.2}
          distance={1}
          style={{ scrollbarWidth: 'none' }}
        >
          <Suspense fallback={<LoadingIndicator />}>
            <Supermarket onReady={handleModelReady} />
            <ContactShadows
              position={[0, 0.015, 0]}
              scale={[19.6, 24.6]}
              opacity={0.24}
              blur={2.6}
              far={4.5}
              resolution={1024}
              frames={1}
              smooth
              color="#183126"
              depthWrite={false}
            />
          </Suspense>

          <RefreshStaticShadows modelRoot={modelRoot} />
          <EntranceScrollCamera
            modelRoot={modelRoot}
            enabled={!navigation}
            onScrollStateChange={handleScrollStateChange}
          />
          <CameraController modelRoot={modelRoot} navigation={navigation} />
        </ScrollControls>
      </Canvas>

      {!navigation && !hasScrolled && (
        <div className="scroll-prompt" aria-hidden="true">
          <span className="scroll-prompt__mouse">
            <span />
          </span>
          <span>Scroll to enter</span>
        </div>
      )}

      <div className="scene__badge" aria-hidden="true">
        <span /> 3D STORE
      </div>
    </section>
  )
}
