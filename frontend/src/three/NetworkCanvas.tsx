import { Canvas } from "@react-three/fiber";
import { Component, ReactNode, Suspense, useMemo, useState } from "react";
import { FinancialNetwork3D } from "./FinancialNetwork3D";
import { GraphEdge, GraphNode, RiskBand } from "../data/types";
import { FallbackGraph } from "./FallbackGraph";

interface CanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  focusId?: string | null;
  highlightedRing?: string | null;
  filterBand?: RiskBand | "all";
  filterType?: GraphNode["type"] | "all";
  onNodeClick?: (id: string | null) => void;
  onNodeHover?: (id: string | null) => void;
  cinematic?: boolean;
  interactive?: boolean;
  enableControls?: boolean;
}

class GLBoundary extends Component<{ children: ReactNode; onError: () => void }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    (this.props as any).onError?.();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function NetworkCanvas(props: CanvasProps) {
  const [glFailed, setGlFailed] = useState(false);

  // Memoized camera defaults — wide fov for floating-graph look.
  const cameraProps = useMemo(
    () => ({ position: [0, 0, 28] as [number, number, number], fov: 42, near: 0.1, far: 200 }),
    []
  );

  if (glFailed) {
    return <FallbackGraph nodes={props.nodes} edges={props.edges} onNodeClick={props.onNodeClick} />;
  }

  return (
    <GLBoundary onError={() => setGlFailed(true)}>
      <Canvas
        dpr={[1, 1.8]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={cameraProps}
        style={{ width: "100%", height: "100%" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#050608", 0);
        }}
      >
        <Suspense fallback={null}>
          <FinancialNetwork3D
            nodes={props.nodes}
            edges={props.edges}
            focusId={props.focusId}
            highlightedRing={props.highlightedRing}
            filterBand={props.filterBand}
            filterType={props.filterType}
            onNodeClick={props.onNodeClick}
            onNodeHover={props.onNodeHover}
            cinematic={props.cinematic}
            interactive={props.interactive}
            enableControls={props.enableControls}
          />
        </Suspense>
      </Canvas>
    </GLBoundary>
  );
}
