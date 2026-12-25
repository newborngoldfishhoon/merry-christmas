import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createSnowyEnvironment } from './environment';
import { createMidnightClock } from './midnightClock';
import { createSleighAndReindeer } from './sleigh';
import { createCottageRoom } from './cottageRoom';
import { createMagicalGiftBox } from './giftBox';
import { createSantaCharacter, SantaPose } from './santaCharacter';
import {
  SceneId,
  TOTAL_DURATION,
  clamp01,
  getSceneAtTime,
  lerp,
  smootherstep,
  smoothstep,
} from './timeline';

export interface TimelineSnapshot {
  time: number;
  sceneId: SceneId;
  sceneLabel: string;
  clockTimeText: string;
  showClockReadout: boolean;
  showGiftCaption: boolean;
  showGreeting: boolean;
  showPresentCaption: boolean;
  fadeOpacity: number;
  finished: boolean;
}

export interface AudioCallbacks {
  onSceneChange: (scene: SceneId) => void;
  onClockTick: (isFinal: boolean) => void;
  onMidnightChime: () => void;
  onMagicTransition: () => void;
  onSleighBells: () => void;
  onGiftOpen: () => void;
  onGreeting: () => void;
  onGiftPresent: () => void;
}

function createVelvetGiftSack(): THREE.Group {
  const sack = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x8f0f1d, roughness: 0.86 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xeec04b, roughness: 0.4, metalness: 0.5 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), bagMat);
  body.scale.set(1.02, 1.25, 0.92);
  body.position.y = 0.44;
  body.castShadow = true;
  sack.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.2, 12), bagMat);
  neck.position.y = 0.88;
  sack.add(neck);

  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 8, 16), ropeMat);
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.85;
  sack.add(tie);

  const ruffle = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 10), bagMat);
  ruffle.rotation.x = Math.PI;
  ruffle.position.y = 0.98;
  sack.add(ruffle);

  return sack;
}

export class ChristmasWorld {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;

  private env: ReturnType<typeof createSnowyEnvironment>;
  private clock: ReturnType<typeof createMidnightClock>;
  private sleigh: ReturnType<typeof createSleighAndReindeer>;
  private cottage: ReturnType<typeof createCottageRoom>;
  private santa: ReturnType<typeof createSantaCharacter>;
  private giftBox: ReturnType<typeof createMagicalGiftBox>;
  private giftSack: THREE.Group;

  private rafId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private lastFrameMs = 0;
  private elapsed = 0;
  private timelineTime = 0;
  private isStarted = false;
  private isPaused = false;

  private lastTickSecond = -1;
  private triggeredCues = new Set<string>();
  private lastSceneId: SceneId = 'midnight';

  private onSnapshot: (snap: TimelineSnapshot) => void;
  private audioCues: AudioCallbacks;

  private camPos = new THREE.Vector3(0, 3.2, 8.8);
  private camLook = new THREE.Vector3(0, 2.8, 2.0);
  private tmpVecA = new THREE.Vector3();
  private tmpVecB = new THREE.Vector3();
  private tmpQuat = new THREE.Quaternion();

  constructor(
    container: HTMLElement,
    onSnapshot: (snap: TimelineSnapshot) => void,
    audioCues: AudioCallbacks,
  ) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.audioCues = audioCues;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x09132b, 0.0085);

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 320);
    this.updateCameraFov(width, height);

    // Post-processing with subtle cinematic UnrealBloom
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.2, 0.42, 0.88);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Build all 3D world assemblies in one continuous space
    this.env = createSnowyEnvironment();
    this.scene.add(this.env.group);

    this.clock = createMidnightClock();
    this.scene.add(this.clock.group);

    this.cottage = createCottageRoom();
    this.scene.add(this.cottage.group);

    this.sleigh = createSleighAndReindeer();
    this.sleigh.group.position.set(-40, 20, -45);
    this.scene.add(this.sleigh.group);

    this.santa = createSantaCharacter();
    this.santa.group.visible = false;
    this.scene.add(this.santa.group);

    this.giftSack = createVelvetGiftSack();
    this.giftSack.visible = false;
    this.scene.add(this.giftSack);

    this.giftBox = createMagicalGiftBox();
    this.giftBox.group.visible = false;
    this.scene.add(this.giftBox.group);

    window.addEventListener('resize', this.handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(container);
    }
    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  private updateCameraFov(width: number, height: number): void {
    const aspect = width / Math.max(1, height);
    // Keep wide enough horizontal framing on mobile portrait screens
    this.camera.fov = aspect < 0.8 ? 64 : aspect < 1.15 ? 54 : 46;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
    this.updateCameraFov(w, h);
  };

  public start(): void {
    this.isStarted = true;
    this.isPaused = false;
    this.timelineTime = 0;
    this.lastTickSecond = -1;
    this.triggeredCues.clear();
  }

  public restart(): void {
    this.start();
  }

  public resetToLanding(): void {
    this.isStarted = false;
    this.isPaused = false;
    this.timelineTime = 0;
    this.lastTickSecond = -1;
    this.triggeredCues.clear();
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public jumpToTime(seconds: number): void {
    this.isStarted = true;
    this.timelineTime = Math.max(0, Math.min(TOTAL_DURATION, seconds));
    this.lastTickSecond = Math.floor(this.timelineTime);
    this.triggeredCues.clear();
    // Mark earlier cues as already fired so jumping doesn't replay old SFX
    if (seconds > 10.0) this.triggeredCues.add('midnight');
    if (seconds > 13.4) this.triggeredCues.add('sleigh_enter');
    if (seconds > 37.5) this.triggeredCues.add('greeting');
    if (seconds > 42.6) this.triggeredCues.add('gift_open');
    if (seconds > 50.0) this.triggeredCues.add('gift_present');
    if (seconds > 62.6) this.triggeredCues.add('sleigh_depart');
  }

  private loop = (nowMs: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.elapsed += dt;

    if (this.isStarted && !this.isPaused) {
      this.timelineTime = Math.min(TOTAL_DURATION, this.timelineTime + dt);
    }

    this.evaluateTimeline(dt);
    this.composer.render();
  };

  private fireAudioCues(t: number): void {
    if (!this.isStarted || this.isPaused) return;

    const currentChapter = getSceneAtTime(t);
    if (currentChapter.id !== this.lastSceneId) {
      this.lastSceneId = currentChapter.id;
      this.audioCues.onSceneChange(currentChapter.id);
    }

    // Clock tick each second from 1s to 9s
    if (t >= 0.5 && t < 10.0) {
      const sec = Math.floor(t);
      if (sec !== this.lastTickSecond && sec >= 1 && sec <= 9) {
        this.lastTickSecond = sec;
        this.audioCues.onClockTick(sec >= 7);
      }
    }

    if (t >= 10.0 && !this.triggeredCues.has('midnight')) {
      this.triggeredCues.add('midnight');
      this.audioCues.onMidnightChime();
      this.audioCues.onMagicTransition();
    }

    if (t >= 13.4 && !this.triggeredCues.has('sleigh_enter')) {
      this.triggeredCues.add('sleigh_enter');
      this.audioCues.onSleighBells();
    }

    if (t >= 37.5 && !this.triggeredCues.has('greeting')) {
      this.triggeredCues.add('greeting');
      this.audioCues.onGreeting();
    }

    if (t >= 42.6 && !this.triggeredCues.has('gift_open')) {
      this.triggeredCues.add('gift_open');
      this.audioCues.onGiftOpen();
    }

    if (t >= 50.0 && !this.triggeredCues.has('gift_present')) {
      this.triggeredCues.add('gift_present');
      this.audioCues.onGiftPresent();
    }

    if (t >= 62.6 && !this.triggeredCues.has('sleigh_depart')) {
      this.triggeredCues.add('sleigh_depart');
      this.audioCues.onSleighBells();
    }
  }

  private evaluateTimeline(dt: number): void {
    const t = this.isStarted ? this.timelineTime : 0;
    this.fireAudioCues(t);

    // Environment & Clock updates
    const storm = t >= 13 && t <= 23 ? 0.55 : t >= 62 ? 0.65 : 0.15;
    this.env.update(this.elapsed, dt, storm);
    this.clock.update(t, this.elapsed);

    // Determine Cottage Door Open Amount (open before Santa & camera pass z = -13)
    const enterDoor = smoothstep(24.2, 25.3, t) * (1 - smoothstep(27.4, 28.6, t));
    const exitDoor = smoothstep(59.3, 60.2, t) * (1 - smoothstep(61.8, 62.8, t));
    const doorOpen = Math.max(enterDoor, exitDoor);
    const isIndoor = t >= 26.2 && t <= 61.5;
    this.cottage.update(this.elapsed, doorOpen, isIndoor);

    // --- Sleigh Trajectory & State ---
    let gallopSpeed = 0;
    let emitTrail = false;
    let showSeatedSanta = true;

    if (t < 12.8) {
      // Waiting off-stage high in distance
      this.sleigh.group.visible = false;
    } else if (t < 24.5) {
      // Grand Entrance Flight Arc -> Smooth level landing in open yard (9.2, 0.24, -7.8)
      this.sleigh.group.visible = true;
      const ft = smootherstep(12.8, 23.6, t);
      emitTrail = t < 23.0;
      gallopSpeed = lerp(1.3, 0.0, smoothstep(21.2, 23.6, t));

      const p0 = new THREE.Vector3(-28, 17.5, -48);
      const p1 = new THREE.Vector3(-8, 10.5, -10);
      const p2 = new THREE.Vector3(2.5, 3.6, -5.5);
      const p3 = new THREE.Vector3(9.2, 0.24, -7.8);

      const u = 1 - ft;
      const pos = this.tmpVecA
        .set(0, 0, 0)
        .addScaledVector(p0, u * u * u)
        .addScaledVector(p1, 3 * u * u * ft)
        .addScaledVector(p2, 3 * u * ft * ft)
        .addScaledVector(p3, ft * ft * ft);
      // Keep sleigh & reindeer cleanly above snow surface at all times
      const landingFloor = lerp(1.2, 0.24, smoothstep(0.6, 1.0, ft));
      pos.y = Math.max(landingFloor, pos.y);
      this.sleigh.group.position.copy(pos);

      const ftNext = Math.min(1, ft + 0.02);
      const uN = 1 - ftNext;
      const nextPos = this.tmpVecB
        .set(0, 0, 0)
        .addScaledVector(p0, uN * uN * uN)
        .addScaledVector(p1, 3 * uN * uN * ftNext)
        .addScaledVector(p2, 3 * uN * ftNext * ftNext)
        .addScaledVector(p3, ftNext * ftNext * ftNext);

      const dx = nextPos.x - pos.x;
      const dy = nextPos.y - pos.y;
      const dz = nextPos.z - pos.z;
      const horiz = Math.max(0.001, Math.hypot(dx, dz));
      const flightYaw = Math.atan2(dx, dz);
      const rawPitch = Math.atan2(-dy, horiz); // Three.js +X rotation pitches +Z down
      const levelOut = 1 - smoothstep(0.65, 0.94, ft);
      const pitch = Math.max(-0.22, Math.min(0.16, rawPitch)) * levelOut;
      const roll = Math.sin(ft * Math.PI * 1.5) * -0.14 * levelOut;
      const parkedYaw = Math.PI * 0.42;
      const finalYaw = lerp(flightYaw, parkedYaw, smoothstep(0.78, 0.98, ft));

      this.sleigh.group.rotation.order = 'YXZ';
      this.sleigh.group.rotation.set(pitch, finalYaw, roll);
      showSeatedSanta = t < 24.1;
    } else if (t < 62.6) {
      // Parked peacefully on top of snow in open yard outside cottage
      this.sleigh.group.visible = true;
      this.sleigh.group.position.set(9.2, 0.24, -7.8);
      this.sleigh.group.rotation.order = 'YXZ';
      this.sleigh.group.rotation.set(0, Math.PI * 0.42, 0);
      gallopSpeed = 0;
      emitTrail = false;
      showSeatedSanta = false;
    } else {
      // Magical Departure Flight Arc sweeping around the LEFT side of cottage (always above snow!)
      this.sleigh.group.visible = true;
      const dtFlight = smootherstep(62.6, 68.0, t);
      showSeatedSanta = true;
      gallopSpeed = smoothstep(62.6, 63.6, t) * 1.35;
      emitTrail = true;

      const p0 = new THREE.Vector3(9.2, 0.24, -7.8);
      const p1 = new THREE.Vector3(11.2, 3.2, -4.5);
      const p2 = new THREE.Vector3(2.8, 12.0, -18.0);
      const p3 = new THREE.Vector3(-14.0, 26.0, -78.0);

      const u = 1 - dtFlight;
      const pos = this.tmpVecA
        .set(0, 0, 0)
        .addScaledVector(p0, u * u * u)
        .addScaledVector(p1, 3 * u * u * dtFlight)
        .addScaledVector(p2, 3 * u * dtFlight * dtFlight)
        .addScaledVector(p3, dtFlight * dtFlight * dtFlight);
      pos.y = Math.max(0.24, pos.y);
      this.sleigh.group.position.copy(pos);

      const fn = Math.min(1, dtFlight + 0.02);
      const uN = 1 - fn;
      const nextPos = this.tmpVecB
        .set(0, 0, 0)
        .addScaledVector(p0, uN * uN * uN)
        .addScaledVector(p1, 3 * uN * uN * fn)
        .addScaledVector(p2, 3 * uN * fn * fn)
        .addScaledVector(p3, fn * fn * fn);

      const dx = nextPos.x - pos.x;
      const dy = nextPos.y - pos.y;
      const dz = nextPos.z - pos.z;
      const horiz = Math.max(0.001, Math.hypot(dx, dz));
      const flightYaw = Math.atan2(dx, dz);
      const climbIn = smoothstep(0.0, 0.22, dtFlight);
      const yaw = lerp(Math.PI * 0.42, flightYaw, climbIn);
      const pitch = Math.max(-0.3, Math.min(0.0, Math.atan2(-dy, horiz))) * climbIn;

      this.sleigh.group.rotation.order = 'YXZ';
      this.sleigh.group.rotation.set(pitch, yaw, 0);
    }

    this.sleigh.update(this.elapsed, dt, gallopSpeed, emitTrail, showSeatedSanta);

    // --- Santa, Gift Sack & Gift Box Choreography ---
    const santaPose: SantaPose = {
      walkWeight: 0,
      walkPhase: this.elapsed * 6.4,
      bendDown: 0,
      carrySack: 0,
      reachGift: 0,
      waveAmount: 0,
      presentGift: 0,
      headYaw: 0,
    };

    if (t >= 24.1 && t <= 62.6) {
      this.santa.group.visible = true;

      // Keyframes for Santa's path:
      // 24.1..27.0: Walk from sleigh (12.8, 0, -9.6) -> porch door (20.5, 0, -13.0) -> room entry (20.1, 0.15, -14.8)
      // 27.0..30.5: Walk from room entry (20.1, 0.15, -14.8) -> center rug (17.9, 0.16, -18.3) facing fireplace/front
      // 30.5..33.2: Bend down, set sack at (17.05, 0.17, -18.3)
      // 33.2..37.2: Reach into sack, pull out gift box, place at (17.95, 0.17, -17.35)
      // 37.2..46.0: Watch gift box open magically
      // 46.0..50.5: Turn to viewer, wave happily ("MERRY CHRISTMAS!")
      // 50.5..56.0: Lift/present open gift box toward viewer
      // 56.0..59.2: Set gift down, bend & pick sack back up
      // 59.2..62.6: Walk out cottage door -> climb onto sleigh

      if (t < 25.5) {
        // Walk from sleigh (9.6, -8.3) to front porch directly outside doorway (x = 20.5)
        const p = smootherstep(24.1, 25.5, t);
        this.santa.group.position.set(
          lerp(9.6, 20.5, p),
          lerp(0.05, 0.08, p),
          lerp(-8.3, -11.3, p),
        );
        this.santa.group.rotation.y = Math.atan2(20.5 - 9.6, -11.3 - -8.3);
        santaPose.walkWeight = 1;
        santaPose.carrySack = 1;
      } else if (t < 27.0) {
        // Walk straight through the center of the open doorway (x = 20.5, z = -11.3 -> -15.0)
        const p = smootherstep(25.5, 27.0, t);
        this.santa.group.position.set(
          20.5,
          lerp(0.08, 0.16, smoothstep(25.8, 26.5, t)),
          lerp(-11.3, -15.0, p),
        );
        const turnYaw = Math.atan2(20.5 - 9.6, -11.3 - -8.3);
        this.santa.group.rotation.y = lerp(turnYaw, Math.PI, smoothstep(25.5, 26.0, t));
        santaPose.walkWeight = 1;
        santaPose.carrySack = 1;
      } else if (t < 30.5) {
        const p = smootherstep(27.0, 30.5, t);
        this.santa.group.position.set(
          lerp(20.5, 17.9, p),
          0.16,
          lerp(-15.0, -18.85, p),
        );
        const walkYaw = Math.atan2(17.9 - 20.5, -18.85 - -15.0);
        const turnToFront = smoothstep(29.7, 30.5, t);
        this.santa.group.rotation.y = lerp(walkYaw, -0.35, turnToFront);
        santaPose.walkWeight = 1 - turnToFront;
        santaPose.carrySack = 1;
      } else if (t < 33.2) {
        // Place sack onto rug
        this.santa.group.position.set(17.9, 0.16, -18.85);
        this.santa.group.rotation.y = lerp(-0.35, -0.75, smoothstep(30.5, 31.6, t));
        const bend = Math.sin(clamp01((t - 30.5) / 2.7) * Math.PI);
        santaPose.bendDown = bend * 0.85;
        santaPose.carrySack = 1 - smoothstep(31.4, 32.2, t);
      } else if (t < 37.2) {
        // Pull gift box out of sack and set it cleanly forward on rug
        this.santa.group.position.set(17.9, 0.16, -18.85);
        this.santa.group.rotation.y = lerp(-0.75, 0.05, smoothstep(34.5, 36.2, t));
        const reach = Math.sin(clamp01((t - 33.2) / 3.8) * Math.PI);
        santaPose.bendDown = reach * 0.72;
        santaPose.reachGift = reach;
      } else if (t < 42.5) {
        // 1. FIRST: Santa turns toward viewer, waves happily & speaks "Merry Christmas!"
        this.santa.group.position.set(17.9, 0.16, -18.85);
        this.santa.group.rotation.y = lerp(0.05, 0.0, smoothstep(37.2, 38.0, t));
        santaPose.waveAmount =
          smoothstep(37.4, 38.2, t) * (1 - smoothstep(41.6, 42.5, t));
      } else if (t < 49.5) {
        // 2. THEN: Santa stands warmly as the gift box opens & reveals toys + chocolates
        this.santa.group.position.set(17.9, 0.16, -18.85);
        this.santa.group.rotation.y = 0;
        santaPose.headYaw = Math.sin(this.elapsed * 1.4) * 0.06;
      } else if (t < 56.0) {
        // 3. THEN: Santa steps forward & presents the open gift box ("Here is a gift for you!")
        const stepFwd = smoothstep(49.5, 51.0, t);
        this.santa.group.position.set(17.9, 0.16, lerp(-18.85, -18.05, stepFwd));
        this.santa.group.rotation.y = 0;
        santaPose.presentGift =
          smoothstep(49.8, 51.0, t) * (1 - smoothstep(55.3, 56.0, t));
        santaPose.bendDown = smoothstep(49.5, 50.2, t) * (1 - smoothstep(50.5, 51.3, t)) * 0.45;
      } else if (t < 59.2) {
        // Set gift down gently as keepsake, turn to pick sack back up
        const stepBack = smoothstep(56.0, 57.2, t);
        this.santa.group.position.set(17.9, 0.16, lerp(-18.05, -18.75, stepBack));
        this.santa.group.rotation.y = lerp(0, -0.7, smoothstep(56.8, 57.8, t));
        const pickBend = Math.sin(clamp01((t - 57.2) / 2.0) * Math.PI);
        santaPose.bendDown = pickBend * 0.85;
        santaPose.carrySack = smoothstep(58.0, 58.9, t);
      } else {
        // Walk back out through the center of the open cottage door -> return to waiting sleigh
        if (t < 60.4) {
          const pRoom = smootherstep(59.2, 60.4, t);
          this.santa.group.position.set(
            lerp(17.9, 20.5, pRoom),
            0.16,
            lerp(-18.75, -15.0, pRoom),
          );
          this.santa.group.rotation.y = Math.atan2(20.5 - 17.9, -15.0 - -18.75);
        } else if (t < 61.5) {
          const pDoor = smootherstep(60.4, 61.5, t);
          this.santa.group.position.set(
            20.5,
            lerp(0.16, 0.08, pDoor),
            lerp(-15.0, -11.3, pDoor),
          );
          this.santa.group.rotation.y = 0;
        } else {
          const pYard = smootherstep(61.5, 62.6, t);
          this.santa.group.position.set(
            lerp(20.5, 9.6, pYard),
            lerp(0.08, 0.05, pYard),
            lerp(-11.3, -8.3, pYard),
          );
          this.santa.group.rotation.y = Math.atan2(9.6 - 20.5, -8.3 - -11.3);
        }
        santaPose.walkWeight = 1;
        santaPose.carrySack = 1;
      }

      this.santa.updatePose(this.elapsed, santaPose);
      this.santa.group.updateMatrixWorld();

      // --- Gift Sack Positioning (on Santa's shoulder vs resting on rug) ---
      this.giftSack.visible = true;
      const sackOnShoulder = t < 31.6 || t >= 58.2;
      if (sackOnShoulder) {
        this.santa.shoulderSackAnchor.getWorldPosition(this.tmpVecA);
        this.santa.shoulderSackAnchor.getWorldQuaternion(this.tmpQuat);
        this.giftSack.position.copy(this.tmpVecA);
        this.giftSack.quaternion.copy(this.tmpQuat);
        this.giftSack.rotateX(-0.35);
      } else {
        // Resting upright on the Christmas rug beside Santa
        this.giftSack.position.set(16.85, 0.17, -18.65);
        this.giftSack.rotation.set(0, 0.35, 0);
      }
    } else {
      this.santa.group.visible = false;
      this.giftSack.visible = false;
    }

    // --- Magical Gift Box Positioning & Open Animation ---
    if (t >= 34.4 && t <= 61.5) {
      this.giftBox.group.visible = true;
      // Box opens AFTER Santa says Merry Christmas (starts opening at t = 42.5s)
      const openProgress = clamp01((t - 42.5) / 3.0);

      if (t < 36.4) {
        // Emerging from sack into Santa's hands -> placed on rug well clear of Santa
        const placeP = smootherstep(34.4, 36.4, t);
        const startPos = new THREE.Vector3(16.9, 0.55, -18.4);
        const endPos = new THREE.Vector3(17.95, 0.17, -17.15);
        this.giftBox.group.position.lerpVectors(startPos, endPos, placeP);
        this.giftBox.group.position.y += Math.sin(placeP * Math.PI) * 0.25;
        this.giftBox.group.scale.setScalar(lerp(0.45, 1.0, placeP));
        this.giftBox.group.rotation.set(0, lerp(-0.5, 0, placeP), 0);
      } else if (t >= 50.0 && t <= 56.5) {
        // Held forward proudly toward the viewer by Santa (well clear of coat/lid!)
        const liftUp = smoothstep(50.0, 51.2, t) * (1 - smoothstep(55.5, 56.5, t));
        this.santa.handGiftAnchor.getWorldPosition(this.tmpVecA);
        const restPos = new THREE.Vector3(17.95, 0.17, -17.15);
        const presentPos = new THREE.Vector3(this.tmpVecA.x, Math.max(0.76, this.tmpVecA.y - 0.18), this.tmpVecA.z + 0.45);
        this.giftBox.group.position.lerpVectors(restPos, presentPos, liftUp);
        this.giftBox.group.scale.setScalar(lerp(1.0, 1.02, liftUp));
        this.giftBox.group.rotation.set(liftUp * 0.1, 0, 0);
      } else {
        // Resting centered on the warm rug in front of fireplace & tree
        this.giftBox.group.position.set(17.95, 0.17, -17.15);
        this.giftBox.group.scale.setScalar(1.0);
        this.giftBox.group.rotation.set(0, 0, 0);
      }

      this.giftBox.update(this.elapsed, openProgress);
    } else {
      this.giftBox.group.visible = false;
    }

    // --- Continuous Cinematic Camera Director ---
    this.updateCamera(t);

    // --- Snapshot State to React HUD ---
    const chapter = getSceneAtTime(t);
    const secLeft = Math.max(0, Math.ceil(10.0 - t));
    const clockTimeText =
      t < 10.0
        ? `11:59:${String(60 - secLeft).padStart(2, '0')} PM`
        : '12:00:00 AM • MIDNIGHT';

    const fadeOpacity = t >= 64.8 ? smoothstep(64.8, 67.8, t) : 0;

    this.onSnapshot({
      time: t,
      sceneId: chapter.id,
      sceneLabel: chapter.label,
      clockTimeText,
      showClockReadout: this.isStarted && t < 12.6,
      showGiftCaption: this.isStarted && t >= 39.2 && t < 46.0,
      showGreeting: this.isStarted && t >= 46.4 && t < 56.2,
      showPresentCaption: this.isStarted && t >= 51.6 && t < 56.2,
      fadeOpacity,
      finished: this.isStarted && t >= TOTAL_DURATION - 0.1,
    });
  }

  private updateCamera(t: number): void {
    // Landing preview gentle orbit before "Start the Christmas Magic" is clicked
    if (!this.isStarted) {
      const sway = Math.sin(this.elapsed * 0.25) * 1.4;
      this.camPos.set(sway, 3.0, 9.2);
      this.camLook.set(0, 3.1, 1.5);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      return;
    }

    // Keyframe camera waypoints across the entire 68s continuous journey
    const targetPos = this.tmpVecA;
    const targetLook = this.tmpVecB;

    if (t < 12.8) {
      // Scene 1: Snowy night & Vintage Midnight Clock
      const p = smootherstep(0, 10.5, t);
      targetPos.set(lerp(-1.2, 0.2, p), lerp(2.8, 3.35, p), lerp(9.4, 6.2, p));
      targetLook.set(0, lerp(2.9, 3.55, p), 2.0);
    } else if (t < 24.5) {
      // Scene 2a: Tilt up to starry sky & track Santa's flying sleigh sweeping past!
      const p = smootherstep(12.8, 24.0, t);
      const sleighPos = this.sleigh.group.position;
      targetPos.set(
        lerp(0.5, 8.2, p),
        lerp(3.5, 3.6, p),
        lerp(6.2, 1.8, p),
      );
      // Track smoothly from moonlit sky toward the flying sleigh and cottage landing
      targetLook.lerpVectors(
        new THREE.Vector3(0, 6.0, -14),
        new THREE.Vector3(sleighPos.x * 0.75 + 2.5, Math.max(1.5, sleighPos.y), sleighPos.z),
        smoothstep(13.2, 16.5, t),
      );
    } else if (t < 27.6) {
      // Scene 2b: Glide cleanly through the open doorway (x = 20.5) right behind Santa
      const p = smootherstep(24.5, 27.6, t);
      const u = 1 - p;
      const c0 = new THREE.Vector3(8.2, 3.4, 1.8);
      const c1 = new THREE.Vector3(20.5, 2.25, -10.2);
      const c2 = new THREE.Vector3(18.0, 2.1, -14.1);
      targetPos
        .set(0, 0, 0)
        .addScaledVector(c0, u * u)
        .addScaledVector(c1, 2 * u * p)
        .addScaledVector(c2, p * p);
      targetLook.set(lerp(17.5, 17.9, p), lerp(1.6, 1.35, p), lerp(-12.5, -19.2, p));
    } else if (t < 37.5) {
      // Scene 3a: Warm Christmas room framing tree, fireplace & Santa unpacking gift
      const p = smootherstep(27.6, 36.5, t);
      targetPos.set(lerp(18.0, 18.1, p), lerp(2.1, 1.65, p), lerp(-14.1, -14.8, p));
      targetLook.set(lerp(17.9, 17.85, p), lerp(1.35, 0.95, p), lerp(-19.2, -17.9, p));
    } else if (t < 42.5) {
      // Scene 4a: Santa faces viewer & says "Merry Christmas!" while gift box sits closed
      const p = smootherstep(37.2, 39.0, t);
      targetPos.set(lerp(18.1, 17.95, p), lerp(1.65, 1.56, p), lerp(-14.8, -14.2, p));
      targetLook.set(17.92, lerp(0.95, 1.32, p), lerp(-17.9, -18.2, p));
    } else if (t < 49.5) {
      // Scene 4b: Close-in angled reveal looking cleanly into opening box (plushies + chocolates!)
      const p = smootherstep(42.5, 45.2, t);
      targetPos.set(17.95, lerp(1.56, 1.38, p), lerp(-14.2, -15.35, p));
      targetLook.set(17.95, lerp(1.32, 0.54, p), lerp(-18.2, -17.15, p));
    } else if (t < 56.0) {
      // Scene 4c: Santa lifts & presents the open gift ("Here is a gift for you!")
      const p = smootherstep(49.5, 51.8, t);
      targetPos.set(
        17.95,
        lerp(1.38, 1.58, p),
        lerp(-15.35, -14.35, p),
      );
      targetLook.set(
        17.92,
        lerp(0.54, 1.16, p),
        lerp(-17.15, -17.45, p),
      );
    } else if (t < 62.6) {
      // Scene 5a: Santa exits via open doorway (x = 20.5); camera glides cleanly back out
      const pOut = smootherstep(59.4, 62.4, t);
      const u = 1 - pOut;
      const e0 = new THREE.Vector3(18.0, 1.65, -14.8);
      const e1 = new THREE.Vector3(20.5, 2.2, -10.6);
      const e2 = new THREE.Vector3(7.6, 3.6, -1.8);
      targetPos
        .set(0, 0, 0)
        .addScaledVector(e0, u * u)
        .addScaledVector(e1, 2 * u * pOut)
        .addScaledVector(e2, pOut * pOut);
      targetLook.set(
        lerp(17.9, 13.0, pOut),
        lerp(1.25, 1.4, pOut),
        lerp(-18.0, -10.0, pOut),
      );
    } else {
      // Scene 5b: Watch Santa take off into the starry night sky toward the glowing Moon
      const pFly = smootherstep(62.6, 68.0, t);
      const sp = this.sleigh.group.position;
      targetPos.set(lerp(7.6, 3.5, pFly), lerp(3.6, 6.2, pFly), lerp(-1.8, 3.5, pFly));
      targetLook.set(sp.x, sp.y + 0.6, sp.z);
    }

    // Gentle damping so camera transitions feel like an actual film Steadicam / crane
    const damp = 1 - Math.exp(-5.5 * (1 / 60));
    this.camPos.lerp(targetPos, damp);
    this.camLook.lerp(targetLook, damp);

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    window.removeEventListener('resize', this.handleResize);
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
