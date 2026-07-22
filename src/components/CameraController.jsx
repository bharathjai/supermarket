import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { useFrame } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'

const CAMERA_MOVE_DURATION = 1.8
const ENTRANCE_TARGET_NAME = 'Target_Entrance'
const ENTRANCE_CENTER_NAME = 'Integrated_Store_Entrance'
const INSIDE_STORE_DISTANCE = 5.5

function getLookAtQuaternion(position, target) {
  const rotationMatrix = new THREE.Matrix4().lookAt(
    position,
    target,
    new THREE.Vector3(0, 1, 0),
  )

  return new THREE.Quaternion().setFromRotationMatrix(rotationMatrix)
}

/**
 * Places the camera at the Blender-authored entrance marker, then maps the
 * ScrollControls offset to a short walk through the doors and into the store.
 */
export function EntranceScrollCamera({
  modelRoot,
  enabled,
  onScrollStateChange,
}) {
  const { camera, invalidate } = useThree()
  const scroll = useScroll()
  const routeRef = useRef(null)
  const wasScrolledRef = useRef(false)

  useEffect(() => {
    if (!modelRoot) return

    const entranceTarget = modelRoot.getObjectByName(ENTRANCE_TARGET_NAME)
    const entranceObject = modelRoot.getObjectByName(ENTRANCE_CENTER_NAME)

    if (!entranceTarget) {
      console.warn(
        `[EntranceScrollCamera] Could not find "${ENTRANCE_TARGET_NAME}" in supermarket.glb.`,
      )
      return
    }

    modelRoot.updateMatrixWorld(true)

    const startPosition = entranceTarget.getWorldPosition(new THREE.Vector3())
    const entranceCenter = entranceObject
      ? entranceObject.getWorldPosition(new THREE.Vector3())
      : new THREE.Vector3(0, 0, startPosition.z - 8)

    // The entrance object's origin is at floor level; eye height centers it.
    entranceCenter.y = 1.7

    const endPosition = entranceCenter
      .clone()
      .add(new THREE.Vector3(0, 0.15, -INSIDE_STORE_DISTANCE))
    const storeCenter = new THREE.Vector3(0, 1.6, 0)

    routeRef.current = {
      startPosition,
      endPosition,
      startQuaternion: getLookAtQuaternion(startPosition, entranceCenter),
      endQuaternion: getLookAtQuaternion(endPosition, storeCenter),
    }

    if (enabled) {
      camera.position.copy(startPosition)
      camera.quaternion.copy(routeRef.current.startQuaternion)
      camera.updateMatrixWorld()
      invalidate()
    }

    wasScrolledRef.current = false
    onScrollStateChange(false)
  }, [camera, enabled, invalidate, modelRoot, onScrollStateChange])

  useFrame(() => {
    if (!enabled || !routeRef.current) return

    const progress = THREE.MathUtils.smootherstep(scroll.offset, 0, 1)
    const route = routeRef.current

    camera.position.lerpVectors(
      route.startPosition,
      route.endPosition,
      progress,
    )
    camera.quaternion
      .copy(route.startQuaternion)
      .slerp(route.endQuaternion, progress)
    camera.updateMatrixWorld()

    const hasScrolled = progress > 0.025
    if (hasScrolled !== wasScrolledRef.current) {
      wasScrolledRef.current = hasScrolled
      onScrollStateChange(hasScrolled)
    }
  })

  return null
}

export default function CameraController({ modelRoot, navigation }) {
  const { camera, invalidate } = useThree()
  const tweenRef = useRef(null)

  useEffect(() => {
    if (!modelRoot || !navigation?.targetName) return undefined

    const target = modelRoot.getObjectByName(navigation.targetName)

    if (!target) {
      console.warn(
        `[CameraController] Could not find "${navigation.targetName}" in supermarket.glb.`,
      )
      return undefined
    }

    // Read world transforms so the Empty can live inside nested Blender groups.
    modelRoot.updateMatrixWorld(true)
    const startPosition = camera.position.clone()
    const startQuaternion = camera.quaternion.clone()
    const destinationPosition = target.getWorldPosition(new THREE.Vector3())
    const destinationQuaternion = target.getWorldQuaternion(
      new THREE.Quaternion(),
    )
    const progress = { value: 0 }

    tweenRef.current?.kill()
    tweenRef.current = gsap.to(progress, {
      value: 1,
      duration: CAMERA_MOVE_DURATION,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.position.lerpVectors(
          startPosition,
          destinationPosition,
          progress.value,
        )
        camera.quaternion
          .copy(startQuaternion)
          .slerp(destinationQuaternion, progress.value)
        camera.updateMatrixWorld()
        invalidate()
      },
    })

    return () => {
      tweenRef.current?.kill()
      tweenRef.current = null
    }
  }, [camera, invalidate, modelRoot, navigation])

  return null
}
