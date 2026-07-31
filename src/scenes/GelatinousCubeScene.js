import { Center } from "@react-three/drei";
import { GelatinousCube } from "../GelatinousCube";
import TransmissionBubbles from "../TransmissionBubbles";

export default function GelatinousCubeScene({ groundY }) {
  return (
    <group position={[0, groundY, 0]}>
      <Center top>
        <GelatinousCube />
      </Center>
      <TransmissionBubbles sceneKey="gelatinousCube" />
    </group>
  );
}
