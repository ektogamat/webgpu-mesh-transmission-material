import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

export default function SceneCamera({ camera: settings }) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...settings.position);
    camera.fov = settings.fov;
    camera.near = settings.near;
    camera.far = settings.far;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, settings]);

  return null;
}
