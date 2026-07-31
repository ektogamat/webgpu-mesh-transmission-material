import { Center } from "@react-three/drei";
import CheckerStudio from "../CheckerStudio";
import { ShaderBall } from "../ShaderBall";

export default function ShaderBallScene({ ground, checker, modelScale }) {
  return (
    <>
      <CheckerStudio {...checker} floorY={ground.y} />
      <group position={[0, ground.y, 0]}>
        <Center top>
          <ShaderBall scale={modelScale} />
        </Center>
      </group>
    </>
  );
}
