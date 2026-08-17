// ---------------------------------------------------------------------------
// FinancialNetwork3D
//
// Renders the full demo graph (hundreds of nodes + edges) in a single
// InstancedMesh + LineSegments pair so it stays smooth on integrated GPUs.
//
// Features:
//   * InstancedMesh nodes with per-instance color & scale.
//   * LineSegments edges with a vertex-colored BufferGeometry.
//   * Suspicious edges / nodes pulse warm to draw the eye.
//   * Cursor raycasting for hover + click → emits callbacks.
//   * External `focusId` triggers a smoothed camera transition (parent owns camera).
//   * Reduced-motion & device-tier knobs scale particle/edge counts on mobile.
//   * WebGLRenderer is created by R3F — we expose a fallback via ErrorBoundary
//     at the App level (the parent shows a static SVG graph instead).
// ---------------------------------------------------------------------------

import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useMemo, useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { GraphEdge, GraphNode, RiskBand } from "../data/types";
import { RISK_TRIPLET } from "../utils/colors";

export interface ThreeNetworkProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  focusId?: string | null;
  highlightedRing?: string | null;
  filterBand?: RiskBand | "all";
  filterType?: GraphNode["type"] | "all";
  onNodeClick?: (id: string | null) => void;
  onNodeHover?: (id: string | null) => void;
  enableControls?: boolean;
  /** When true, camera slowly drifts (hero/cinematic mode). */
  cinematic?: boolean;
  /** When true, dampens auto-rotation. */
  interactive?: boolean;
  /** Max graph radius — lenses the camera defaults. */
  bounds?: number;
  className?: string;
}

const tmpColor = new THREE.Color();
const tmpScale = new THREE.Vector3();
const tmpObj = new THREE.Object3D();
const tmpVec = new THREE.Vector3();
const tmpVecB = new THREE.Vector3();

export function FinancialNetwork3D({
  nodes,
  edges,
  focusId,
  highlightedRing,
  filterBand = "all",
  filterType = "all",
  onNodeClick,
  onNodeHover,
  enableControls = true,
  cinematic = false,
  interactive = true,
  bounds = 16,
}: ThreeNetworkProps) {
  const reduced = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 768px), (pointer: coarse)");

  // Edge budget — drop ~30% on mobile, keep ring edges in all cases.
  const effectiveEdges = useMemo(() => {
    if (!isMobile) return edges;
    return edges.filter((e, i) => e.suspicious || i % 2 === 0);
  }, [edges, isMobile]);

  // Node instance setup -----------------------------------------------
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const { camera, controls } = useThree();

  const nodeIndex = useMemo(() => {
    const m = new Map<string, number>();
    nodes.forEach((n, i) => m.set(n.id, i));
    return m;
  }, [nodes]);

  // Selection state -----------------------------------------------------
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  // Pulse phase for suspicious nodes
  const pulseRef = useRef(0);
  const driftRef = useRef(0);

  // Update node instancing when nodes/filters/highlight change.
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (!meshRef.current) return;

    nodes.forEach((n, i) => {
      const dimmed =
        (filterBand !== "all" && n.band !== filterBand) ||
        (filterType !== "all" && n.type !== filterType);

      const inRing = highlightedRing
        ? nodes.find((x) => x.id === n.id && x.community === highlightedRing)?.community === highlightedRing
        : false;
      const isFocus = focusId === n.id;
      const isHover = hovered === i;
      const isSel = selected === i;

      // color
      const c = RISK_TRIPLET[n.band];
      tmpColor.setRGB(c[0], c[1], c[2]);
      if (dimmed && !inRing && !isFocus) {
        tmpColor.lerp(new THREE.Color(0.04, 0.05, 0.07), 0.85);
      }
      if (inRing || isFocus) {
        // brighten + warm
        tmpColor.lerp(new THREE.Color(c[0], c[1], c[2]), 0.4);
      }
      mesh.setColorAt(i, tmpColor);

      // scale (radius) — fraud rings slightly larger, hover/select pop
      const base = n.type === "merchant" ? 0.12 : n.type === "beneficiary" ? 0.09 : 0.08;
      const fraudBoost = n.band === "fraud" || n.band === "high" ? 1.3 : 1.0;
      const ringBoost = inRing ? 1.4 : 1;
      const hoverBoost = isHover ? 1.7 : isSel ? 1.55 : 1;
      const focusBoost = isFocus ? 1.45 : 1;
      const scale = base * fraudBoost * ringBoost * hoverBoost * focusBoost;
      tmpScale.set(scale, scale, scale);

      tmpObj.position.set(n.x, n.y, n.z);
      tmpObj.scale.set(scale, scale, scale);
      tmpObj.updateMatrix();
      mesh.setMatrixAt(i, tmpObj.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [nodes, filterBand, filterType, highlightedRing, focusId, hovered, selected]);

  // Edge geometry ------------------------------------------------------
  const edgeGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(effectiveEdges.length * 6);
    const colors = new Float32Array(effectiveEdges.length * 6);

    effectiveEdges.forEach((e, i) => {
      const s = nodes.find((n) => n.id === e.source);
      const t = nodes.find((n) => n.id === e.target);
      if (!s || !t) return;
      positions[i * 6 + 0] = s.x;
      positions[i * 6 + 1] = s.y;
      positions[i * 6 + 2] = s.z;
      positions[i * 6 + 3] = t.x;
      positions[i * 6 + 4] = t.y;
      positions[i * 6 + 5] = t.z;

      const c = e.suspicious
        ? [0.95, 0.35, 0.4]
        : [0.22, 0.45, 0.65];
      const a = e.suspicious ? 0.55 : 0.16;
      colors[i * 6 + 0] = c[0];
      colors[i * 6 + 1] = c[1];
      colors[i * 6 + 2] = c[2];
      colors[i * 6 + 3] = c[0] * a;
      colors[i * 6 + 4] = c[1] * a;
      colors[i * 6 + 5] = c[2] * a;
    });

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [effectiveEdges, nodes]);

  // Particle field: subtle dot cloud around the graph (not on graph nodes).
  const particleGeometry = useMemo(() => {
    const COUNT = isMobile ? 220 : 700;
    const pos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      // spherical distribution
      const r = 14 + Math.random() * 16;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [isMobile]);

  // Camera focus transition --------------------------------------------
  const focusTarget = useRef<THREE.Vector3 | null>(null);
  useEffect(() => {
    if (!focusId) {
      focusTarget.current = null;
      return;
    }
    const n = nodes.find((x) => x.id === focusId);
    if (n) focusTarget.current = new THREE.Vector3(n.x, n.y, n.z);
  }, [focusId, nodes]);

  // Initial camera pose
  useEffect(() => {
    camera.position.set(0, 0, 28);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  // Per-frame updates
  useFrame((_, dt) => {
    pulseRef.current += dt;
    driftRef.current += dt * 0.1;

    // Pulse on suspicious edges
    if (lineRef.current) {
      const m = lineRef.current.material as THREE.LineBasicMaterial;
      m.opacity = 0.85 + Math.sin(pulseRef.current * 1.4) * 0.08;
    }

    // Particle slow rotation
    if (particlesRef.current && !reduced) {
      particlesRef.current.rotation.y += dt * 0.02;
      particlesRef.current.rotation.x += dt * 0.005;
    }

    // Camera focus + drift
    if (focusTarget.current) {
      const desired = focusTarget.current.clone().multiplyScalar(1.4);
      const camPos = camera.position;
      camPos.lerp(desired, Math.min(1, dt * 2.2));
      camera.lookAt(focusTarget.current);
      if (controls && (controls as any).target) {
        (controls as any).target.lerp(focusTarget.current, Math.min(1, dt * 2.2));
        (controls as any).update?.();
      }
    } else if (cinematic && !reduced) {
      // Slow cinematic drift around the network origin.
      const r = 28;
      const t = driftRef.current;
      camera.position.x += (Math.sin(t) * r - camera.position.x) * 0.01;
      camera.position.y += (Math.cos(t * 0.6) * 4 - camera.position.y) * 0.01;
      camera.position.z += (Math.cos(t * 0.4) * r - camera.position.z) * 0.01;
      camera.lookAt(0, 0, 0);
    }
  });

  // Pointer interaction ------------------------------------------------
  const handlePointerMove = useCallback(
    (e: any) => {
      if (!interactive) return;
      const idx = e.instanceId;
      if (idx === undefined) return;
      setHovered((h) => (h === idx ? h : idx));
      onNodeHover?.(nodes[idx]?.id ?? null);
    },
    [interactive, nodes, onNodeHover]
  );

  const handlePointerOut = useCallback(() => {
    setHovered(null);
    onNodeHover?.(null);
  }, [onNodeHover]);

  const handleClick = useCallback(
    (e: any) => {
      if (!interactive) return;
      e.stopPropagation();
      const idx = e.instanceId;
      if (idx === undefined) return;
      setSelected(idx);
      onNodeClick?.(nodes[idx]?.id ?? null);
    },
    [interactive, nodes, onNodeClick]
  );

  const handleBackground = useCallback(() => {
    setSelected(null);
    onNodeClick?.(null);
  }, [onNodeClick]);

  return (
    <>
      {enableControls && (
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.45}
          minDistance={8}
          maxDistance={48}
        />
      )}

      {/* Deep-space ambient lights — keep subtle, networks read via vertex colors. */}
      <ambientLight intensity={0.6} />
      <pointLight position={[20, 20, 30]} intensity={0.4} color="#5ad3e6" />
      <pointLight position={[-20, -10, -20]} intensity={0.25} color="#3a7bf4" />

      {/* Nodes */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, Math.max(1, nodes.length)]}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial
          vertexColors
          roughness={0.45}
          metalness={0.0}
          transparent
          opacity={0.95}
          emissive={new THREE.Color("#1a3340")}
          emissiveIntensity={0.3}
        />
      </instancedMesh>

      {/* Empty space mesh — click to deselect */}
      <mesh
        onClick={handleBackground}
        position={[0, 0, 0]}
        scale={bounds * 3}
        visible={false}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Edges */}
      <lineSegments ref={lineRef} geometry={edgeGeometry}>
        <lineBasicMaterial
          transparent
          opacity={0.55}
          vertexColors
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      {/* Ambient particle cloud */}
      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial
          size={0.08}
          color="#3a7bf4"
          transparent
          opacity={0.35}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}
