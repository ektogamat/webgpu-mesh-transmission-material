import { useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import {
  ensureTransmissionBackdrop,
  updateTransmissionBackdrop,
} from "./transmissionBackdrop";

export default function TransmissionBackdropPass() {
  const { scene, camera, gl } = useThree();

  useEffect(() => {
    ensureTransmissionBackdrop(scene, camera, gl);
  }, [scene, camera, gl]);

  useFrame(() => {
    updateTransmissionBackdrop(gl);
  }, -1);

  return null;
}
