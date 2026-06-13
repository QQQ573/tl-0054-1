import * as THREE from 'three';
import type { BurgerLayer, ContainerType } from '@/types/burger';
import { CONTAINER_HEIGHTS } from '@/types/burger';
import { optimizeGeometry, mergeGeometries } from './geometryOptimizer';

const SCALE_FACTOR = 0.1;
const HEIGHT_SCALE = 0.5;

const geometryCache = new Map<string, THREE.BufferGeometry>();
const materialCache = new Map<string, THREE.MeshStandardMaterial>();

export function createLayerMesh(layer: BurgerLayer): THREE.Mesh {
  const cacheKey = `layer-${layer.type}-${layer.segments}`;
  let geometry = geometryCache.get(cacheKey);

  if (!geometry) {
    geometry = createLayerGeometry(layer);
    optimizeGeometry(geometry);
    geometryCache.set(cacheKey, geometry);
  }

  const materialKey = `mat-${layer.color}-${layer.roughness}-${layer.metalness}`;
  let material = materialCache.get(materialKey);

  if (!material) {
    material = new THREE.MeshStandardMaterial({
      color: layer.color,
      roughness: layer.roughness ?? 0.8,
      metalness: layer.metalness ?? 0.1,
      flatShading: false,
    });
    materialCache.set(materialKey, material);
  }

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = layer.id;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = true;

  updateLayerMeshPosition(mesh, layer);

  return mesh;
}

function createLayerGeometry(layer: BurgerLayer): THREE.BufferGeometry {
  const radius = (layer.radius ?? 4) * SCALE_FACTOR;
  const height = layer.height * HEIGHT_SCALE;
  const segments = layer.segments;

  let geometry: THREE.BufferGeometry;

  switch (layer.type) {
    case 'bottom-bun':
      geometry = new THREE.CylinderGeometry(
        radius * 0.95,
        radius,
        height,
        segments,
        1
      );
      break;

    case 'top-bun':
      geometry = new THREE.SphereGeometry(radius, segments, segments / 2, 0, Math.PI * 2, 0, Math.PI / 2);
      const bunMatrix = new THREE.Matrix4();
      bunMatrix.makeScale(1, 0.7, 1);
      geometry.applyMatrix4(bunMatrix);
      break;

    case 'patty':
      geometry = new THREE.CylinderGeometry(
        radius * 0.98,
        radius * 0.98,
        height,
        segments,
        1
      );
      break;

    case 'cheese':
      geometry = new THREE.CylinderGeometry(
        radius * 1.02,
        radius * 1.02,
        height,
        segments,
        1
      );
      const cheesePositions = geometry.attributes.position;
      for (let i = 0; i < cheesePositions.count; i++) {
        const y = cheesePositions.getY(i);
        if (y > height / 2 - 0.01) {
          const angle = Math.atan2(
            cheesePositions.getZ(i),
            cheesePositions.getX(i)
          );
          const wave = Math.sin(angle * 3) * 0.05;
          cheesePositions.setY(i, y + wave);
        }
      }
      cheesePositions.needsUpdate = true;
      break;

    case 'lettuce':
      geometry = new THREE.CylinderGeometry(
        radius * 1.05,
        radius * 1.0,
        height,
        segments,
        1
      );
      const lettucePositions = geometry.attributes.position;
      for (let i = 0; i < lettucePositions.count; i++) {
        const y = lettucePositions.getY(i);
        if (y > height / 2 - 0.01) {
          const angle = Math.atan2(
            lettucePositions.getZ(i),
            lettucePositions.getX(i)
          );
          const wave = Math.sin(angle * 5) * 0.08 + Math.sin(angle * 3) * 0.04;
          lettucePositions.setY(i, y + wave);
        }
      }
      lettucePositions.needsUpdate = true;
      break;

    case 'tomato':
      geometry = new THREE.CylinderGeometry(
        radius * 0.95,
        radius * 0.95,
        height,
        segments,
        1
      );
      break;

    case 'bacon':
      geometry = new THREE.BoxGeometry(
        radius * 1.5,
        height,
        radius * 0.3,
        segments / 4,
        1,
        1
      );
      break;

    case 'sauce':
      geometry = new THREE.TorusGeometry(radius * 0.8, height, 8, segments);
      const sauceMatrix = new THREE.Matrix4();
      sauceMatrix.makeRotationX(Math.PI / 2);
      geometry.applyMatrix4(sauceMatrix);
      break;

    default:
      geometry = new THREE.CylinderGeometry(radius, radius, height, segments, 1);
  }

  return geometry;
}

export function updateLayerMeshPosition(
  mesh: THREE.Mesh,
  layer: BurgerLayer,
  animate: boolean = false
): void {
  const yPos = layer.yOffset * HEIGHT_SCALE + (layer.height * HEIGHT_SCALE) / 2;
  
  if (animate) {
    const startY = mesh.position.y;
    const endY = yPos;
    const startTime = Date.now();
    const duration = 300;

    const animatePos = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      
      mesh.position.y = startY + (endY - startY) * easeProgress;
      
      if (progress < 1) {
        requestAnimationFrame(animatePos);
      }
    };
    animatePos();
  } else {
    mesh.position.y = yPos;
  }
  
  mesh.visible = layer.visible;
}

export function createContainerMesh(containerType: ContainerType): THREE.Mesh {
  const cacheKey = `container-${containerType}`;
  let geometry = geometryCache.get(cacheKey);

  if (!geometry) {
    geometry = createContainerGeometry(containerType);
    optimizeGeometry(geometry);
    geometryCache.set(cacheKey, geometry);
  }

  const materialKey = `container-mat-${containerType}`;
  let material = materialCache.get(materialKey);

  if (!material) {
    const materialProps = getContainerMaterialProps(containerType);
    material = new THREE.MeshStandardMaterial({
      color: materialProps.color,
      roughness: materialProps.roughness,
      metalness: materialProps.metalness,
      flatShading: false,
      side: THREE.DoubleSide,
    });
    materialCache.set(materialKey, material);
  }

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = `container-${containerType}`;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = true;
  mesh.position.y = 0;

  return mesh;
}

function createContainerGeometry(containerType: ContainerType): THREE.BufferGeometry {
  switch (containerType) {
    case 'box':
      return createBoxGeometry();
    case 'plate':
      return createPlateGeometry();
    default:
      return createPlateGeometry();
  }
}

function createBoxGeometry(): THREE.BufferGeometry {
  const width = 12 * SCALE_FACTOR;
  const depth = 12 * SCALE_FACTOR;
  const height = CONTAINER_HEIGHTS.box * HEIGHT_SCALE;
  const thickness = 0.5 * SCALE_FACTOR;
  const segments = 16;

  const geometries: THREE.BufferGeometry[] = [];

  const bottomGeo = new THREE.BoxGeometry(width, thickness, depth, segments, 1, segments);
  const bottomMatrix = new THREE.Matrix4();
  bottomMatrix.makeTranslation(0, thickness / 2, 0);
  bottomGeo.applyMatrix4(bottomMatrix);
  geometries.push(bottomGeo);

  const wallHeight = height - thickness;
  const wallY = thickness + wallHeight / 2;

  const frontWall = new THREE.BoxGeometry(width, wallHeight, thickness, segments, segments, 1);
  const frontMatrix = new THREE.Matrix4();
  frontMatrix.makeTranslation(0, wallY, -depth / 2 + thickness / 2);
  frontWall.applyMatrix4(frontMatrix);
  geometries.push(frontWall);

  const backWall = new THREE.BoxGeometry(width, wallHeight, thickness, segments, segments, 1);
  const backMatrix = new THREE.Matrix4();
  backMatrix.makeTranslation(0, wallY, depth / 2 - thickness / 2);
  backWall.applyMatrix4(backMatrix);
  geometries.push(backWall);

  const leftWall = new THREE.BoxGeometry(thickness, wallHeight, depth, 1, segments, segments);
  const leftMatrix = new THREE.Matrix4();
  leftMatrix.makeTranslation(-width / 2 + thickness / 2, wallY, 0);
  leftWall.applyMatrix4(leftMatrix);
  geometries.push(leftWall);

  const rightWall = new THREE.BoxGeometry(thickness, wallHeight, depth, 1, segments, segments);
  const rightMatrix = new THREE.Matrix4();
  rightMatrix.makeTranslation(width / 2 - thickness / 2, wallY, 0);
  rightWall.applyMatrix4(rightMatrix);
  geometries.push(rightWall);

  const merged = mergeGeometries(geometries, false);
  return merged;
}

function createPlateGeometry(): THREE.BufferGeometry {
  const radius = 7 * SCALE_FACTOR;
  const height = CONTAINER_HEIGHTS.plate * HEIGHT_SCALE;
  const segments = 32;

  const geometry = new THREE.CylinderGeometry(radius, radius * 0.9, height, segments, 1);
  
  const rimRadius = radius * 0.95;
  const rimHeight = height * 0.3;
  const rimGeo = new THREE.TorusGeometry(rimRadius, height * 0.15, 8, segments);
  const rimMatrix = new THREE.Matrix4();
  rimMatrix.makeTranslation(0, height / 2 - rimHeight / 2, 0);
  rimMatrix.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
  rimGeo.applyMatrix4(rimMatrix);

  return mergeGeometries([geometry, rimGeo], false);
}

function getContainerMaterialProps(containerType: ContainerType): {
  color: number;
  roughness: number;
  metalness: number;
} {
  switch (containerType) {
    case 'box':
      return { color: 0xfaf8f0, roughness: 0.9, metalness: 0.0 };
    case 'plate':
      return { color: 0xffffff, roughness: 0.3, metalness: 0.1 };
    default:
      return { color: 0xffffff, roughness: 0.5, metalness: 0.1 };
  }
}

export function disposeMeshFactory(): void {
  geometryCache.forEach((geo) => geo.dispose());
  materialCache.forEach((mat) => mat.dispose());
  geometryCache.clear();
  materialCache.clear();
}

export function getFactoryStats(): {
  geometryCount: number;
  materialCount: number;
} {
  return {
    geometryCount: geometryCache.size,
    materialCount: materialCache.size,
  };
}