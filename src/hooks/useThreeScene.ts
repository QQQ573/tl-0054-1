import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { useBurgerStore } from '@/stores/useBurgerStore';
import { createLayerMesh, updateLayerMeshPosition, createContainerMesh, disposeMeshFactory } from '@/utils/meshFactory';
import { calculatePolygonCount } from '@/utils/geometryOptimizer';

const HEIGHT_SCALE = 1.0;

export function useThreeScene(containerRef: React.RefObject<HTMLDivElement>) {
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const burgerGroupRef = useRef<THREE.Group | null>(null);
  const heightLineGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number>(0);

  const layers = useBurgerStore((s) => s.layers);
  const containerType = useBurgerStore((s) => s.containerType);
  const totalHeight = useBurgerStore((s) => s.totalHeight);
  const updatePolygonCount = useBurgerStore((s) => s.updatePolygonCount);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const gradientCanvas = document.createElement('canvas');
    gradientCanvas.width = 2;
    gradientCanvas.height = 512;
    const ctx = gradientCanvas.getContext('2d')!;
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);
    const gradientTexture = new THREE.CanvasTexture(gradientCanvas);
    scene.background = gradientTexture;

    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 20, 35);
    camera.lookAt(0, 15, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 15, 0);
    controls.minDistance = 15;
    controls.maxDistance = 80;
    controls.update();
    controlsRef.current = controls;

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x4a4a4a, 0.6);
    scene.add(hemisphereLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0xffffff, 0.4, 20);
    pointLight1.position.set(-5, 5, -3);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffffff, 0.3, 20);
    pointLight2.position.set(4, 3, -5);
    scene.add(pointLight2);

    const burgerGroup = new THREE.Group();
    burgerGroup.name = 'burgerGroup';
    scene.add(burgerGroup);
    burgerGroupRef.current = burgerGroup;

    const heightLineGroup = new THREE.Group();
    heightLineGroup.name = 'heightLineGroup';
    scene.add(heightLineGroup);
    heightLineGroupRef.current = heightLineGroup;

    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameRef.current);

      controls.dispose();

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((m) => m.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      if (scene.background instanceof THREE.CanvasTexture) {
        scene.background.dispose();
      }

      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      disposeMeshFactory();

      sceneRef.current = null;
      cameraRef.current = null;
      rendererRef.current = null;
      controlsRef.current = null;
      burgerGroupRef.current = null;
      heightLineGroupRef.current = null;
    };
  }, [containerRef]);

  useEffect(() => {
    const burgerGroup = burgerGroupRef.current;
    if (!burgerGroup) return;

    while (burgerGroup.children.length > 0) {
      const child = burgerGroup.children[0];
      burgerGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
      }
    }

    const containerMesh = createContainerMesh(containerType);
    burgerGroup.add(containerMesh);

    for (const layer of layers) {
      const mesh = createLayerMesh(layer);
      updateLayerMeshPosition(mesh, layer);
      burgerGroup.add(mesh);
    }

    const polyCount = calculatePolygonCount(burgerGroup);
    updatePolygonCount(polyCount);
  }, [layers, containerType, updatePolygonCount]);

  useEffect(() => {
    const heightLineGroup = heightLineGroupRef.current;
    if (!heightLineGroup) return;

    while (heightLineGroup.children.length > 0) {
      const child = heightLineGroup.children[0];
      heightLineGroup.remove(child);
      if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    }

    const scaledHeight = totalHeight * HEIGHT_SCALE;

    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, scaledHeight, 0),
    ]);
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x00ff88 });
    const verticalLine = new THREE.Line(lineGeometry, lineMaterial);
    heightLineGroup.add(verticalLine);

    const markerGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const markerMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff88 });

    const bottomMarker = new THREE.Mesh(markerGeometry, markerMaterial);
    bottomMarker.position.set(0, 0, 0);
    heightLineGroup.add(bottomMarker);

    const topMarker = new THREE.Mesh(markerGeometry.clone(), markerMaterial.clone());
    topMarker.position.set(0, scaledHeight, 0);
    heightLineGroup.add(topMarker);
  }, [totalHeight]);

  return {
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
    controls: controlsRef.current,
    burgerGroup: burgerGroupRef.current,
    heightLineGroup: heightLineGroupRef.current,
  };
}
