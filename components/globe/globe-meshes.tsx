import { type RefObject } from "react";
import { Billboard, Text } from "@react-three/drei";
import { type BufferGeometry, type Mesh, type ShaderMaterial } from "three";
import { GLOBE, ORB_COLORS, ORB_LABELS, THEME } from "@/constants/globe-constants";
import {
  orbFragmentShader,
  orbVertexShader,
  spikeFragmentShader,
  spikeVertexShader,
} from "@/lib/globe/globe-shaders";

interface GlobeMeshesProps {
  geometry: BufferGeometry;
  spikeMaterial: RefObject<ShaderMaterial | null>;
  orbs: RefObject<(Mesh | null)[]>;
  spikeUniforms: Record<string, { value: unknown }>;
  orbUniforms: Record<string, { value: unknown }>[];
}

export const GlobeMeshes = ({
  geometry,
  spikeMaterial,
  orbs,
  spikeUniforms,
  orbUniforms,
}: GlobeMeshesProps) => (
  <>
    <mesh renderOrder={-1}>
      <sphereGeometry args={[GLOBE.sphereRadius, 32, 32]} />
      <meshBasicMaterial color={THEME.core} />
    </mesh>

    <mesh geometry={geometry} renderOrder={0}>
      <shaderMaterial
        ref={spikeMaterial}
        vertexShader={spikeVertexShader}
        fragmentShader={spikeFragmentShader}
        uniforms={spikeUniforms}
      />
    </mesh>

    {ORB_COLORS.map((color, index) => (
      <mesh
        key={color}
        ref={(node) => {
          orbs.current[index] = node;
        }}
        renderOrder={1}
      >
        <sphereGeometry args={[0.22, 28, 28]} />
        <shaderMaterial
          vertexShader={orbVertexShader}
          fragmentShader={orbFragmentShader}
          uniforms={orbUniforms[index]}
        />
        <Billboard position={[0, 0.34, 0.02]} follow>
          <Text
            fontSize={0.12}
            color="#dff9ff"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.008}
            outlineColor="#061329"
            renderOrder={3}
          >
            {ORB_LABELS[index]}
          </Text>
        </Billboard>
      </mesh>
    ))}
  </>
);
