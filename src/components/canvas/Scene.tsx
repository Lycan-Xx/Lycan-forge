import { Suspense, useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Image as DreiImage, RoundedBox, useScroll } from '@react-three/drei';
import * as easing from 'maath/easing';
import * as THREE from 'three';
import { CLIENT_PROJECTS, imageVariant, type Project } from '../../constants';
import { ANIMATION_CONFIG, SCROLL_LAYOUT, getSectionProgress } from '../../config/animationConfig';
import { dwellEase, getGalleryState } from '../../utils/gallerySequence';
import { galleryBand } from '../../utils/galleryBand';
import { useIsMobile } from '../../utils/motionPreferences';

interface SceneProps {
  activeProjectId: string;
  onProjectOpen: (projectId: string) => void;
}

type Vec3 = [number, number, number];

const clamp01 = (value: number) => Math.max(0, Math.min(value, 1));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = THREE.MathUtils.lerp;

/* -------------------------------------------------------------------------- */
/* Forge sculpture                                                            */
/*                                                                            */
/* Six "interface slabs" carry the first four chapters. They stack into a     */
/* layered product in the hero, fan out as three principles, form a 2x2 grid  */
/* for the four services, frame "Proof, not promises.", then fly into depth   */
/* as the client work arrives, and (desktop) regroup behind the closing CTA.   */
/* Poses are keyframes in viewport units; scroll picks two and blends them.   */
/* -------------------------------------------------------------------------- */

const SLAB = { w: 2.4, h: 1.5, d: 0.14, radius: 0.06 };
const FACE = { w: SLAB.w - 0.26, h: SLAB.h - 0.26, z: SLAB.d / 2 + 0.003 };

type FaceLayout = 'doc' | 'chart' | 'grid';

const SLABS: { base: string; face: string; ink: string; soft: string; layout: FaceLayout }[] = [
  { base: '#f3f1dd', face: '#e8e9d1', ink: '#22112e', soft: '#cfd3bb', layout: 'doc' },
  { base: '#dceaf4', face: '#eef4f8', ink: '#3b2548', soft: '#c4d5e1', layout: 'chart' },
  { base: '#c7ddb0', face: '#d8e7c6', ink: '#22112e', soft: '#adc596', layout: 'grid' },
  { base: '#22112e', face: '#2f1b3d', ink: '#c7ddb0', soft: '#4d3a5b', layout: 'doc' },
  { base: '#e8e9d1', face: '#f6f4e4', ink: '#8fa67d', soft: '#d7dcc8', layout: 'grid' },
  { base: '#aabf93', face: '#bdd0a8', ink: '#22112e', soft: '#98ae82', layout: 'chart' },
];

interface Pose {
  p: Vec3;
  r: Vec3;
  s: number;
}

const KEY = { hero: 0, principles: 1, services: 2, proof: 3, exit: 4, cta: 5 } as const;

/** Rotation that lays a slab back and spins it into a diamond: reads as a stack of layers. */
const LAYER_TILT: Vec3 = [-1.0, 0, 0.72];

function createForgePoses(W: number, H: number, mobile: boolean): Pose[][] {
  const stack = (cx: number, cy: number, cz: number, s: number, gap: number): Pose[] =>
    SLABS.map((_, i) => ({
      p: [cx + Math.sin(i * 1.9) * 0.1 * s, cy + (2.5 - i) * gap * s, cz],
      r: [LAYER_TILT[0], LAYER_TILT[1], LAYER_TILT[2] + i * 0.035],
      s,
    }));

  // Slabs not used by a chapter drift small and far behind it.
  const backdrop = (i: number): Pose => {
    const spots: Vec3[] = mobile
      ? [[-0.32 * W, 0.42 * H, -9], [0.34 * W, -0.44 * H, -8], [0.05 * W, 0.46 * H, -10]]
      : [[-0.06 * W, 0.38 * H, -8], [0.46 * W, -0.34 * H, -7], [-0.28 * W, -0.42 * H, -9]];
    const spot = spots[i % spots.length];
    return { p: spot, r: [0.4 + i * 0.2, -0.5 + i * 0.3, 0.2 * i], s: mobile ? 0.3 : 0.45 };
  };

  const hero = mobile ? stack(0, 0.2 * H, 0, 0.55, 0.42) : stack(0.22 * W, 0.08 * H, 0, 1, 0.42);

  const principles: Pose[] = SLABS.map((_, i) => {
    if (i > 2) return backdrop(i - 3);
    const j = i - 1; // -1, 0, 1
    return mobile
      ? { p: [j * 0.3 * W, 0.19 * H + (j === 0 ? 0.22 : 0), -0.2 * Math.abs(j)], r: [0.12, -j * 0.38, j * -0.08], s: 0.42 }
      : { p: [0.25 * W + j * 0.15 * W, 0.03 * H + (j === 0 ? 0.35 : 0), -0.5 * Math.abs(j)], r: [0.06, -0.42 + j * 0.08, j * -0.05], s: 0.8 };
  });

  const services: Pose[] = SLABS.map((_, i) => {
    if (i > 3) return backdrop(i - 4);
    const col = i % 2 === 0 ? -1 : 1;
    const row = i < 2 ? 1 : -1;
    return mobile
      ? { p: [col * 0.27 * W, 0.23 * H + row * 0.34, 0], r: [0.1, 0, 0], s: 0.36 }
      : { p: [-0.22 * W + col * 1.25, row * 0.85, 0], r: [0.05, 0.38, 0], s: 0.88 };
  });

  const proofSpots: Vec3[] = mobile
    ? [[-0.28 * W, 0.34 * H, -1], [0.3 * W, 0.37 * H, -1.5], [-0.3 * W, -0.39 * H, -1], [0.28 * W, -0.42 * H, -1.5], [0.02 * W, 0.44 * H, -3], [0, -0.47 * H, -3]]
    : [[-0.36 * W, 0.27 * H, -1], [0.36 * W, 0.3 * H, -1.5], [-0.4 * W, -0.25 * H, -1.2], [0.39 * W, -0.24 * H, -1], [-0.14 * W, 0.4 * H, -2.5], [0.16 * W, -0.4 * H, -2.5]];
  const proof: Pose[] = proofSpots.map((p, i) => ({
    p,
    r: [0.35 * Math.sin(i * 2.3), 0.6 * Math.cos(i * 1.3), 0.25 * Math.sin(i * 3.1)],
    s: mobile ? 0.3 : 0.55,
  }));

  const exit: Pose[] = proof.map((pose, i) => ({
    p: [pose.p[0] * 0.35, pose.p[1] * 0.35, -18],
    r: [pose.r[0] + 0.6, pose.r[1] + 0.9, pose.r[2]],
    s: 0.25 + i * 0.01,
  }));

  // Desktop only: the stack regroups at the top-right corner of the closing panel.
  const cta = mobile ? exit : stack(0.33 * W, 0.24 * H, -2.2, 0.55, 0.42);

  return [hero, principles, services, proof, exit, cta];
}

/** Which two keyframes the current scroll position blends, and how far. */
function resolveForgeKeyframes(pages: number, ctaEnabled: boolean) {
  if (pages <= 4) {
    const c = Math.max(0, pages);
    const k = Math.min(Math.floor(c), KEY.proof);
    const raw = c - k;
    // Proof holds a little longer, then the slabs leave before the client work arrives.
    const t = k === KEY.proof ? smooth(clamp01((raw - 0.3) / 0.6)) : dwellEase(raw);
    const burst = k < KEY.proof ? Math.sin(Math.PI * t) : 0;
    return { from: k, to: k + 1, t, burst };
  }

  const ctaFrom = SCROLL_LAYOUT.ctaStart - 0.75;
  if (!ctaEnabled || pages < ctaFrom) return { from: KEY.exit, to: KEY.exit, t: 0, burst: 0 };
  return { from: KEY.exit, to: KEY.cta, t: smooth(clamp01((pages - ctaFrom) / 0.75)), burst: 0 };
}

function roundedRect(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function FaceMark({ position, size, color }: { position: [number, number]; size: [number, number]; color: string }) {
  return (
    <mesh position={[position[0], position[1], FACE.z + 0.003]} scale={[size[0], size[1], 1]}>
      <planeGeometry />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

/** Abstract interface drawn on a slab: a document, a chart or a product grid. */
function SlabFace({ layout, ink, soft }: { layout: FaceLayout; ink: string; soft: string }) {
  const left = -FACE.w / 2;
  const top = FACE.h / 2;
  const bottom = -FACE.h / 2;

  return (
    <>
      <FaceMark position={[left + 0.34, top - 0.12]} size={[0.56, 0.09]} color={ink} />
      <FaceMark position={[-left - 0.13, top - 0.12]} size={[0.09, 0.09]} color={soft} />
      {layout === 'doc' && (
        <>
          <FaceMark position={[left + 0.78, 0.18]} size={[1.4, 0.07]} color={soft} />
          <FaceMark position={[left + 0.58, 0.02]} size={[1.0, 0.07]} color={soft} />
          <FaceMark position={[left + 0.68, -0.14]} size={[1.2, 0.07]} color={soft} />
          <FaceMark position={[-left - 0.36, bottom + 0.16]} size={[0.52, 0.17]} color={ink} />
        </>
      )}
      {layout === 'chart' &&
        [0.32, 0.52, 0.4, 0.74, 0.58].map((height, i) => (
          <FaceMark
            key={i}
            position={[left + 0.34 + i * 0.34, bottom + 0.1 + height / 2]}
            size={[0.2, height]}
            color={i === 3 ? ink : soft}
          />
        ))}
      {layout === 'grid' &&
        [-0.64, 0, 0.64].map((x, i) => (
          <FaceMark key={x} position={[x, -0.08]} size={[0.52, 0.56]} color={i === 1 ? ink : soft} />
        ))}
    </>
  );
}

function ForgeSculpture() {
  const scroll = useScroll();
  const viewport = useThree((state) => state.viewport);
  const isMobile = useIsMobile();
  const groupRef = useRef<THREE.Group>(null);
  const slabRefs = useRef<(THREE.Group | null)[]>([]);
  const poses = useMemo(
    () => createForgePoses(viewport.width, viewport.height, isMobile),
    [viewport.width, viewport.height, isMobile],
  );
  const faceGeometry = useMemo(() => new THREE.ShapeGeometry(roundedRect(FACE.w, FACE.h, 0.07), 6), []);
  useEffect(() => () => faceGeometry.dispose(), [faceGeometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const pages = scroll.offset * (scroll.pages - 1);
    const { from, to, t, burst } = resolveForgeKeyframes(pages, !isMobile);
    // Gentle "breathing" while the hero is on screen; stops as soon as the visitor scrolls on.
    const idle = pages < 0.6 && document.visibilityState === 'visible';
    const time = state.clock.elapsedTime;
    const burstScale = isMobile ? 0.45 : 1;
    let moving = false;

    slabRefs.current.forEach((slab, i) => {
      if (!slab) return;
      const a = poses[from][i];
      const b = poses[to][i];
      const scale = lerp(a.s, b.s, t);
      const bob = idle ? Math.sin(time * 0.9 + i * 0.8) * 0.06 * scale : 0;
      const kick = burst * burstScale;

      moving = easing.damp3(
        slab.position,
        [
          lerp(a.p[0], b.p[0], t) + Math.cos(i * 2.4) * 0.6 * kick,
          lerp(a.p[1], b.p[1], t) + Math.sin(i * 1.7) * 0.45 * kick + bob,
          lerp(a.p[2], b.p[2], t) + 0.9 * kick,
        ],
        0.22,
        delta,
      ) || moving;
      moving = easing.dampE(
        slab.rotation,
        [
          lerp(a.r[0], b.r[0], t) + 0.5 * kick,
          lerp(a.r[1], b.r[1], t) + (i % 2 ? 0.4 : -0.4) * kick,
          lerp(a.r[2], b.r[2], t) + (idle ? Math.sin(time * 0.6 + i) * 0.02 : 0),
        ],
        0.28,
        delta,
      ) || moving;
      moving = easing.damp3(slab.scale, scale, 0.22, delta) || moving;
    });

    // Desktop: the whole sculpture leans gently toward the pointer.
    const tiltX = isMobile ? 0 : -state.pointer.y * 0.08;
    const tiltY = isMobile ? 0 : state.pointer.x * 0.16;
    moving = easing.dampE(group.rotation, [tiltX, tiltY, 0], 0.4, delta) || moving;

    const parked = from === KEY.exit && to === KEY.exit;
    group.visible = !(parked && !moving);
    if (group.visible && (moving || idle)) state.invalidate();
  });

  return (
    <group ref={groupRef}>
      {SLABS.map((slab, i) => (
        <group
          key={slab.base}
          ref={(node) => {
            slabRefs.current[i] = node;
          }}
          position={poses[KEY.hero][i].p}
          rotation={poses[KEY.hero][i].r}
          scale={poses[KEY.hero][i].s}
        >
          <RoundedBox args={[SLAB.w, SLAB.h, SLAB.d]} radius={SLAB.radius} smoothness={3}>
            <meshStandardMaterial color={slab.base} roughness={0.58} />
          </RoundedBox>
          <mesh geometry={faceGeometry} position={[0, 0, FACE.z]}>
            <meshStandardMaterial color={slab.face} roughness={0.8} />
          </mesh>
          <SlabFace layout={slab.layout} ink={slab.ink} soft={slab.soft} />
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Client-work gallery                                                        */
/* -------------------------------------------------------------------------- */

/** Cards are modelled at unit width and scaled per frame, so geometry never rebuilds. */
const CARD = { aspect: 0.625, margin: 0.022, lip: 0.06, depth: 0.03, radius: 0.014 };
const CARD_HEIGHT = CARD.aspect + CARD.margin + CARD.lip; // in card widths
const CARD_CENTER_SHIFT = (CARD.lip - CARD.margin) / 2; // backing centre sits below the image centre

interface TrackLayout {
  x: number;
  y: number;
  width: number;
  /** World-space distance between consecutive project cards on the track. */
  spacing: number;
  /** Phones slide cards sideways (the band between heading and panel is short); desktop vertically. */
  horizontal: boolean;
}

/**
 * Desktop: a vertical track in the right half of the screen, opposite the pinned DOM column.
 * Mobile: centred in the band the DOM overlay measured between the heading and the details
 * panel (whose height no longer changes per project), sliding sideways like a card deck.
 */
function updateTrackLayout(
  out: TrackLayout,
  viewport: { width: number; height: number },
  canvasHeight: number,
  isMobile: boolean,
) {
  if (isMobile) {
    const pxToWorld = viewport.height / Math.max(canvasHeight, 1);
    const top = galleryBand.measured ? galleryBand.top : canvasHeight * 0.22;
    const bottom = galleryBand.measured ? galleryBand.bottom : canvasHeight * 0.6;
    const band = Math.max(bottom - top, 80) * pxToWorld;
    const width = Math.min(viewport.width * 0.88, 4.4, (band * 0.9) / CARD_HEIGHT);
    out.x = 0;
    out.y = (canvasHeight / 2 - (top + bottom) / 2) * pxToWorld + CARD_CENTER_SHIFT * width;
    out.width = width;
    out.spacing = viewport.width * 0.96;
    out.horizontal = true;
    return;
  }
  out.x = viewport.width * 0.23;
  out.y = -0.1;
  out.width = Math.min(viewport.width * 0.4, 6.4);
  out.spacing = viewport.height * 0.8;
  out.horizontal = false;
}

function FloatingProjectCard({
  project,
  index,
  layoutRef,
  trackRef,
  active,
  isMobile,
  onOpen,
}: {
  project: Project;
  index: number;
  layoutRef: { current: TrackLayout };
  trackRef: { current: number };
  active: boolean;
  isMobile: boolean;
  onOpen: () => void;
}) {
  const anchorRef = useRef<THREE.Group>(null);
  const interactionRef = useRef<THREE.Group>(null);
  const scalerRef = useRef<THREE.Group>(null);
  const imageRef = useRef<THREE.Mesh>(null);
  const backingMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const worldPosition = useRef(new THREE.Vector3());
  const projectedPosition = useRef(new THREE.Vector3());
  // Phones get the 640 px copy (the card is ~350 CSS px wide); desktop the 960 px one.
  const textureUrl = imageVariant(project.image, isMobile ? 640 : 960);

  useFrame((state, delta) => {
    const anchor = anchorRef.current;
    const interaction = interactionRef.current;
    const scaler = scalerRef.current;
    if (!anchor || !interaction || !scaler) return;
    const layout = layoutRef.current;

    // Distance (in cards) from the centre of the track. Cards far off-stage are culled.
    const offset = index - trackRef.current;
    anchor.visible = Math.abs(offset) < 1.05;
    if (!anchor.visible) return;

    // Phones: the card stays solid while it slides, fading only as it leaves the screen.
    const fade = layout.horizontal ? 1 - THREE.MathUtils.smoothstep(Math.abs(offset), 0.5, 0.95) : 1;
    if (backingMaterialRef.current) backingMaterialRef.current.opacity = fade;
    if (imageRef.current) (imageRef.current.material as THREE.Material).opacity = fade;

    // A slow float on desktop only: on phones any constant motion reads as shaking.
    const floatY = isMobile ? 0 : Math.sin(state.clock.elapsedTime * 0.72 + index * 1.37) * 0.07;
    if (layout.horizontal) anchor.position.set(layout.x + offset * layout.spacing, layout.y, 0);
    else anchor.position.set(layout.x, layout.y - offset * layout.spacing + floatY, 0);
    scaler.scale.setScalar(layout.width);

    // Pointer tilt: desktop, focused card only.
    let proximity = 0;
    let dx = 0;
    let dy = 0;
    if (!isMobile && active) {
      interaction.getWorldPosition(worldPosition.current);
      projectedPosition.current.copy(worldPosition.current).project(state.camera);
      dx = state.pointer.x - projectedPosition.current.x;
      dy = state.pointer.y - projectedPosition.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      proximity = clamp01(1 - (distance - 0.06) / 0.5);
    }

    let moving = easing.dampE(
      interaction.rotation,
      [-dy * 0.16 * proximity, dx * 0.23 * proximity, -dx * 0.025 * proximity],
      0.16,
      delta,
    );
    moving = easing.damp3(interaction.position, [0, 0, proximity * 0.4], 0.2, delta) || moving;
    moving = easing.damp3(interaction.scale, active ? 1 : 0.94, 0.18, delta) || moving;
    if (moving) state.invalidate();
  });

  const fromOverlayControl = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    const target = event.nativeEvent.target;
    return target instanceof HTMLElement && Boolean(target.closest('a, button'));
  };

  // Phones: the card is not a button. A stray touch while scrolling must not open a page,
  // and the details panel right below has a real "Case study" button.
  const pointerHandlers = isMobile
    ? {}
    : {
        onClick: (event: ThreeEvent<MouseEvent>) => {
          if (fromOverlayControl(event)) return;
          event.stopPropagation();
          onOpen();
        },
        onPointerOver: (event: ThreeEvent<PointerEvent>) => {
          if (fromOverlayControl(event)) return;
          event.stopPropagation();
          document.body.style.cursor = 'pointer';
        },
        onPointerMove: (event: ThreeEvent<PointerEvent>) => {
          if (fromOverlayControl(event)) return;
          event.stopPropagation();
        },
        onPointerOut: (event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          document.body.style.cursor = 'auto';
        },
      };

  return (
    <group ref={anchorRef} visible={false}>
      <group ref={interactionRef} scale={0.94}>
        <group ref={scalerRef}>
          <RoundedBox
            args={[1 + CARD.margin * 2, CARD_HEIGHT, CARD.depth]}
            radius={CARD.radius}
            position={[0, -CARD_CENTER_SHIFT, 0]}
          >
            <meshStandardMaterial ref={backingMaterialRef} color={active ? '#f3f1dd' : '#e8e9d1'} roughness={0.9} transparent />
          </RoundedBox>
          {/* Each screenshot loads behind its own boundary: until it arrives the plain card
              shows, and a slow image never holds back the rest of the page. */}
          <Suspense fallback={null}>
            <DreiImage
              ref={imageRef}
              url={textureUrl}
              transparent
              scale={[1, CARD.aspect]}
              position={[0, 0, CARD.depth / 2 + 0.002]}
              radius={0.016}
              toneMapped={false}
              color={active ? '#ffffff' : '#d8ddcf'}
              zoom={active ? 1.025 : 1}
              {...pointerHandlers}
            />
          </Suspense>
        </group>
      </group>
    </group>
  );
}

function FloatingProjectGallery({ activeProjectId, onProjectOpen }: SceneProps) {
  const scroll = useScroll();
  const viewport = useThree((state) => state.viewport);
  const isMobile = useIsMobile();
  const rootRef = useRef<THREE.Group>(null);
  // Eased card position along the track, shared with every card (updated once per frame).
  const trackRef = useRef(0);
  const layoutRef = useRef<TrackLayout>({ x: 0, y: 0, width: 1, spacing: 1, horizontal: false });

  useEffect(() => () => {
    document.body.style.cursor = 'auto';
  }, []);

  useFrame((state) => {
    const root = rootRef.current;
    if (!root) return;

    updateTrackLayout(layoutRef.current, state.viewport, state.size.height, isMobile);

    const scrollPages = scroll.offset * (scroll.pages - 1);
    const gallery = getGalleryState(scrollPages);
    const trackMoved = Math.abs(gallery.eased - trackRef.current) > 1e-4;
    trackRef.current = gallery.eased;

    // The track travels with the page: it rises into view with the pinned DOM stage,
    // holds while pinned, then scrolls away upward when the stage is released.
    root.position.y = (gallery.release - gallery.leadIn) * viewport.height;
    root.visible = gallery.leadIn < 0.999 && gallery.release < 0.999;
    // Phones redraw only while something moves; desktop keeps drawing for the float and tilt.
    if (root.visible && (trackMoved || !isMobile)) state.invalidate();
  });

  return (
    <group ref={rootRef} visible={false}>
      {CLIENT_PROJECTS.map((project, index) => (
        <FloatingProjectCard
          key={project.id}
          project={project}
          index={index}
          layoutRef={layoutRef}
          trackRef={trackRef}
          active={project.id === activeProjectId}
          isMobile={isMobile}
          onOpen={() => onProjectOpen(project.id)}
        />
      ))}
    </group>
  );
}

function CameraRig() {
  const scroll = useScroll();
  const isMobile = useIsMobile();

  useFrame((state, delta) => {
    if (isMobile) return;
    const gallery = getSectionProgress(scroll.offset, ANIMATION_CONFIG.sections.gallery.start, ANIMATION_CONFIG.sections.gallery.end);
    const inGallery = gallery > 0 && gallery < 1;
    const targetX = inGallery ? 0 : THREE.MathUtils.clamp(state.pointer.x * 0.45, -0.6, 0.6);
    const targetY = inGallery ? 0 : THREE.MathUtils.clamp(state.pointer.y * 0.3, -0.4, 0.4);
    const moving = Math.abs(state.camera.position.x - targetX) > 0.001 || Math.abs(state.camera.position.y - targetY) > 0.001;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 5, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 5, delta);
    state.camera.lookAt(0, 0, 0);
    if (moving) state.invalidate();
  });

  return null;
}

export default function Scene(props: SceneProps) {
  return (
    <>
      <ambientLight intensity={1.05} color="#f6f2df" />
      <hemisphereLight args={['#dceaf4', '#94aa80', 1.25]} />
      <directionalLight position={[5, 7, 8]} intensity={1.35} color="#fffaf0" />
      <directionalLight position={[-6, -2, 4]} intensity={0.35} color="#dceaf4" />

      <CameraRig />
      <ForgeSculpture />
      <FloatingProjectGallery {...props} />
    </>
  );
}
