import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { AnimationMixer, LoopOnce, MeshBasicMaterial } from "three";
import {
  INTRO_BROKEN_POSE,
  INTRO_HOLD_POSE,
  INTRO_DOT_COLOR,
  INTRO_ENTRANCE,
  INTRO_FRUSTUM,
  INTRO_MODEL_URL,
  clipTimeFromElapsed,
  fitIntroCamera,
  isIntroCurtainName,
  measureIntroMarkScreen,
} from "../utils/introModel";
import { shouldInvertIntroMaterials } from "../utils/introSequence";
import { getLogoStill, setLogoStill } from "../utils/logoStill";

useGLTF.preload(INTRO_MODEL_URL);

const WHITE = new MeshBasicMaterial({
  color: 0xffffff,
  toneMapped: false,
});
const WHITE_MORPH = new MeshBasicMaterial({
  color: 0xffffff,
  toneMapped: false,
  morphTargets: true,
});
const BLACK = new MeshBasicMaterial({
  color: 0x000000,
  toneMapped: false,
});
const BLACK_MORPH = new MeshBasicMaterial({
  color: 0x000000,
  toneMapped: false,
  morphTargets: true,
});
const DOT = new MeshBasicMaterial({
  color: INTRO_DOT_COLOR,
  toneMapped: false,
});

const RISE_ENTRANCE = INTRO_ENTRANCE === "rise";

function isCurtainName(name) {
  return isIntroCurtainName(name);
}

function isBallFaceName(name) {
  return /^(?:Face_|Left_eye$|Right_eye$|Mouth_)/i.test(name || "");
}

function isLivingDotName(name) {
  return /living[_\s]dot/i.test(name || "");
}

/** Paused actions ignore mixer.setTime, so the pose is applied while running. */
function holdBrokenPose(mixer, actions) {
  actions.forEach((action) => {
    action.paused = false;
  });
  mixer.setTime(INTRO_HOLD_POSE);
  actions.forEach((action) => {
    action.paused = true;
  });
}

function isBlackMaterial(material) {
  const hex = material?.color?.getHexString?.();
  return hex === "000000" || /black/i.test(material?.name || "");
}

function prepareIntroRoot(scene) {
  const root = scene.clone(true);

  root.traverse((obj) => {
    if (obj.isCamera) {
      obj.visible = false;
    }

    if (isCurtainName(obj.name)) {
      obj.visible = false;
      return;
    }

    if (isBallFaceName(obj.name)) {
      obj.visible = false;
      return;
    }

    if (!obj.isMesh) return;

    obj.castShadow = false;
    obj.receiveShadow = false;
    obj.raycast = () => {};

    if (isLivingDotName(obj.name)) {
      obj.userData.introInk = "dot";
      obj.material = DOT;
      return;
    }

    const morph = Boolean(obj.morphTargetInfluences?.length);
    if (isBlackMaterial(obj.material)) {
      obj.userData.introInk = "black";
      obj.material = morph ? BLACK_MORPH : BLACK;
    } else {
      obj.userData.introInk = "white";
      obj.material = morph ? WHITE_MORPH : WHITE;
    }
  });

  return root;
}

function applyIntroInk(root, invert) {
  root.traverse((obj) => {
    if (!obj.isMesh || isCurtainName(obj.name)) return;
    if (obj.userData.introInk === "dot") {
      obj.material = DOT;
      return;
    }
    const morph = Boolean(obj.morphTargetInfluences?.length);
    const black = invert || obj.userData.introInk === "black";
    obj.material = black
      ? morph
        ? BLACK_MORPH
        : BLACK
      : morph
        ? WHITE_MORPH
        : WHITE;
  });
}

function FitCamera() {
  const { camera, size, gl } = useThree();
  const lockedRef = useRef(false);

  useLayoutEffect(() => {
    if (lockedRef.current) return;
    const parent = gl?.domElement?.parentElement;
    const w = parent?.clientWidth || size.width;
    const h = parent?.clientHeight || size.height;
    fitIntroCamera(camera, w, h);
    if (document.documentElement.classList.contains("yo-intro-handoff")) {
      lockedRef.current = true;
    }
  }, [camera, size.width, size.height, gl]);

  return null;
}

/** After the nav handoff, the canvas is a small box. Keep the original framing. */
function ParkedZoom() {
  const { camera, size, gl } = useThree();

  useFrame(() => {
    const stage = gl.domElement?.parentElement;
    if (stage?.dataset.parked !== "true") return;
    const baseW = Number(stage.dataset.baseWidth);
    const baseH = Number(stage.dataset.baseHeight);
    if (!baseW || !baseH || !size.width) return;

    const next = (Math.min(baseW, baseH) / INTRO_FRUSTUM) * (size.width / baseW);
    if (Math.abs(camera.zoom - next) < 0.01) return;
    camera.zoom = next;
    camera.updateProjectionMatrix();
  });

  return null;
}

function IntroRig({ playing, onReady, boundsApiRef }) {
  const { camera, gl } = useThree();
  const { scene, animations } = useGLTF(INTRO_MODEL_URL);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const root = useMemo(() => prepareIntroRoot(scene), [scene]);
  const mixerRef = useRef(null);
  const actionsRef = useRef([]);
  const startedAtRef = useRef(0);
  const invertedRef = useRef(false);

  useLayoutEffect(() => {
    const mixer = new AnimationMixer(root);
    const actions = animations.map((clip) => {
      const action = mixer.clipAction(clip);
      action.setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      action.paused = true;
      action.play();
      return action;
    });

    mixer.update(0);
    if (RISE_ENTRANCE) holdBrokenPose(mixer, actions);
    mixerRef.current = mixer;
    actionsRef.current = actions;
    if (boundsApiRef) {
      boundsApiRef.current = () => measureIntroMarkScreen(root, camera, gl);
    }
    onReadyRef.current?.();

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      mixerRef.current = null;
      actionsRef.current = [];
    };
  }, [root, animations]);

  useLayoutEffect(() => {
    if (!boundsApiRef) return undefined;
    boundsApiRef.current = () => measureIntroMarkScreen(root, camera, gl);
    return () => {
      boundsApiRef.current = null;
    };
  }, [boundsApiRef, root, camera, gl]);

  useEffect(() => {
    const mixer = mixerRef.current;
    const actions = actionsRef.current;
    if (!mixer || !actions.length) return;

    if (RISE_ENTRANCE) {
      holdBrokenPose(mixer, actions);
      startedAtRef.current = 0;
      return;
    }

    mixer.setTime(0);
    actions.forEach((action) => {
      action.reset();
      action.setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      action.paused = !playing;
      action.play();
    });
    mixer.setTime(0);
    startedAtRef.current = playing ? performance.now() : 0;
  }, [playing]);

  useFrame(() => {
    const invert = shouldInvertIntroMaterials();
    if (invert !== invertedRef.current) {
      invertedRef.current = invert;
      applyIntroInk(root, invert);
    }

    if (RISE_ENTRANCE) return;

    const mixer = mixerRef.current;
    if (!playing || !mixer || !startedAtRef.current) return;
    const elapsed = (performance.now() - startedAtRef.current) / 1000;
    mixer.setTime(clipTimeFromElapsed(elapsed));
  });

  return <primitive object={root} />;
}

/**
 * Parked in the nav, the mark no longer moves, so the canvas only draws when
 * something changes (frameloop "demand"). Once it has settled, it takes a
 * still picture of itself and hands it to the header (utils/logoStill.js):
 * the header then shows that picture and this canvas is unmounted. Until
 * then, a lost WebGL context (phones drop them under memory pressure) shows
 * the same picture instead of a blank.
 */
function takeStill(gl, scene, camera) {
  try {
    gl.render(scene, camera);
    const source = gl.domElement;
    if (!source.width || !source.height) return null;
    const copy = document.createElement("canvas");
    copy.width = source.width;
    copy.height = source.height;
    const ctx = copy.getContext("2d");
    ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
    let inked = 0;
    for (let i = 3; i < pixels.length; i += 16) if (pixels[i] > 8) inked += 1;
    if (inked < 40) return null; // blank frame: try again later
    return copy.toDataURL("image/png");
  } catch {
    return null;
  }
}

function ParkedGuard({ parked }) {
  const { gl, scene, camera, invalidate } = useThree();

  useEffect(() => {
    if (!parked) return undefined;
    const canvas = gl.domElement;
    const box = canvas?.parentElement;
    const stage = canvas?.closest("[data-intro-stage]");
    if (!canvas || !box || !stage) return undefined;
    let lost = false;
    let tries = 0;
    let timer = 0;

    // A few redraws while the handoff settles (size, density, ink).
    const kicks = [0, 120, 320, 700, 1400].map((ms) => window.setTimeout(() => invalidate(), ms));

    const publish = () => {
      if (getLogoStill()) return;
      const url = lost ? null : takeStill(gl, scene, camera);
      if (!url) {
        tries += 1;
        if (tries < 8) timer = window.setTimeout(publish, 700);
        return;
      }
      box.style.setProperty("--yo-mark-still", `url("${url}")`);
      const d = stage.dataset;
      setLogoStill({
        url,
        baseW: Number(d.baseWidth) || 1,
        baseH: Number(d.baseHeight) || 1,
        markH: Number(d.markHeight) || 1,
        shiftX: Number(d.markShiftX) || 0,
        shiftY: Number(d.markShiftY) || 0,
        parkScale: Number(d.parkScale) || 0,
      });
    };
    timer = window.setTimeout(publish, 1700);

    const onLost = (event) => {
      event.preventDefault(); // ask the browser to give the context back
      lost = true;
      box.classList.add("is-gl-lost");
    };
    const onRestored = () => {
      lost = false;
      invalidate();
      window.setTimeout(() => {
        invalidate();
        requestAnimationFrame(() => box.classList.remove("is-gl-lost"));
      }, 120);
    };

    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    const ro = new ResizeObserver(() => invalidate());
    ro.observe(box);

    return () => {
      kicks.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(timer);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      box.classList.remove("is-gl-lost");
    };
  }, [parked, gl, scene, camera, invalidate]);

  return null;
}

class IntroErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default function IntroModel({ playing, onReady, onError, boundsApiRef }) {
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const [parked, setParked] = useState(false);

  useEffect(() => {
    const stage = document.querySelector("[data-intro-stage]");
    if (!stage) return undefined;
    const sync = () => setParked(stage.dataset.parked === "true");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(stage, { attributes: true, attributeFilter: ["data-parked"] });
    return () => observer.disconnect();
  }, []);

  /* Parked, the letter is a sliver of the old viewport canvas. Draw it
     above the screen density so the nav mark stays sharp. */
  const dpr = parked
    ? Math.min(4, Math.max(3, window.devicePixelRatio * 2))
    : [1, 2];

  return (
    <IntroErrorBoundary onError={onError}>
      <Canvas
        className="yo-intro__canvas"
        orthographic
        camera={{ position: [0, 0, 8], near: 0.1, far: 1000, zoom: 1 }}
        dpr={dpr}
        resize={{ offsetSize: true }}
        gl={{
          antialias: true,
          alpha: true,
          premultipliedAlpha: true,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false,
        }}
        flat
        frameloop={parked ? "demand" : "always"}
        style={{ pointerEvents: "none", display: "block", background: "transparent" }}
        onCreated={({ gl, camera, size }) => {
          try {
            gl.setClearColor(0x000000, 0);
            fitIntroCamera(camera, size.width, size.height);
          } catch {
            onErrorRef.current?.();
          }
        }}
      >
        <FitCamera />
        <ParkedZoom />
        <ParkedGuard parked={parked} />
        <Suspense fallback={null}>
          <IntroRig
            playing={playing}
            onReady={onReady}
            boundsApiRef={boundsApiRef}
          />
        </Suspense>
      </Canvas>
    </IntroErrorBoundary>
  );
}
