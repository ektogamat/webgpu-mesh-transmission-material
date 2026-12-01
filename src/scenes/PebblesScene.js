import CheckerStudio from "./models/CheckerStudio";
import { GlassPebbles } from "./models/GlassPebbles";

export default function PebblesScene({ ground, checker }) {
  return (
    <>
      <CheckerStudio {...checker} floorY={ground.y} />
      <group position={[0, ground.y, 0]}>
        <GlassPebbles />
      </group>
    </>
  );
}
