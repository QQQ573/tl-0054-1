import * as THREE from 'three';

export function optimizeGeometry(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

export function mergeGeometries(
  geometries: THREE.BufferGeometry[],
  useGroups: boolean = false
): THREE.BufferGeometry {
  if (geometries.length === 0) {
    return new THREE.BufferGeometry();
  }

  if (geometries.length === 1) {
    return geometries[0].clone();
  }

  const mergedGeometry = new THREE.BufferGeometry();
  const attributeArrays: Record<string, Array<number>> = {};
  const attributeMeta: Record<string, { itemSize: number; normalized: boolean }> = {};
  let indexOffset = 0;
  const indices: number[] = [];
  const groups: Array<{ start: number; count: number; materialIndex: number }> = [];

  for (let i = 0; i < geometries.length; i++) {
    const geometry = geometries[i];
    const geometryIndex = geometry.getIndex();
    const positionCount = geometry.getAttribute('position').count;

    for (const name in geometry.attributes) {
      if (!attributeArrays[name]) {
        attributeArrays[name] = [];
      }
      const attr = geometry.getAttribute(name) as THREE.BufferAttribute;
      if (!attributeMeta[name]) {
        attributeMeta[name] = { itemSize: attr.itemSize, normalized: attr.normalized };
      }
      const array = attr.array as Float32Array;
      for (let j = 0; j < attr.count * attr.itemSize; j++) {
        attributeArrays[name].push(array[j]);
      }
    }

    if (geometryIndex) {
      for (let j = 0; j < geometryIndex.count; j++) {
        indices.push(geometryIndex.getX(j) + indexOffset);
      }
    } else {
      for (let j = 0; j < positionCount; j++) {
        indices.push(j + indexOffset);
      }
    }

    if (useGroups) {
      groups.push({
        start: indexOffset * 3,
        count: (geometryIndex?.count || positionCount),
        materialIndex: i,
      });
    }

    indexOffset += positionCount;
  }

  for (const name in attributeArrays) {
    const meta = attributeMeta[name];
    if (meta) {
      mergedGeometry.setAttribute(
        name,
        new THREE.BufferAttribute(
          new Float32Array(attributeArrays[name]),
          meta.itemSize,
          meta.normalized
        )
      );
    }
  }

  mergedGeometry.setIndex(indices);

  if (useGroups) {
    groups.forEach((group) => {
      mergedGeometry.addGroup(group.start, group.count, group.materialIndex);
    });
  }

  optimizeGeometry(mergedGeometry);

  return mergedGeometry;
}

export function calculatePolygonCount(mesh: THREE.Object3D): number {
  let count = 0;
  mesh.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const geometry = child.geometry;
      const index = geometry.getIndex();
      if (index) {
        count += index.count / 3;
      } else {
        const position = geometry.getAttribute('position');
        if (position) {
          count += position.count / 3;
        }
      }
    }
  });
  return Math.floor(count);
}

export function getGeometryStats(geometry: THREE.BufferGeometry): {
  vertices: number;
  triangles: number;
  memory: string;
} {
  const positionAttr = geometry.getAttribute('position');
  const indexAttr = geometry.getIndex();
  
  const vertices = positionAttr ? positionAttr.count : 0;
  const triangles = indexAttr ? indexAttr.count / 3 : vertices / 3;
  
  let memoryBytes = 0;
  for (const name in geometry.attributes) {
    const attr = geometry.attributes[name];
    memoryBytes += attr.array.byteLength;
  }
  if (indexAttr) {
    memoryBytes += indexAttr.array.byteLength;
  }

  const memory = memoryBytes < 1024 
    ? `${memoryBytes} B`
    : memoryBytes < 1024 * 1024
    ? `${(memoryBytes / 1024).toFixed(2)} KB`
    : `${(memoryBytes / (1024 * 1024)).toFixed(2)} MB`;

  return {
    vertices,
    triangles: Math.floor(triangles),
    memory,
  };
}
