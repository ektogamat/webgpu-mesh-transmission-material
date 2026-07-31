import { Center } from "@react-three/drei";
import { GelatinousCube } from "./models/GelatinousCube";
import TransmissionBubbles from "../bubbles/TransmissionBubbles";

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
