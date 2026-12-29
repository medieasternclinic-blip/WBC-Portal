import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Camera,
  Check,
  Copy,
  MessageSquare,
  RotateCcw,
  ShoppingBag,
  Video,
  X,
} from 'lucide-react';
import { buildFreeVideoRoomUrl } from '../../data/globalLiveData';
import type { ExhibitorRecord } from '../../data/liveExhibitionStore';
import { portalLink } from '../../data/wbcData';

interface VirtualExpo3DSceneProps {
  approvedExhibitors: ExhibitorRecord[];
  onOpenExhibitor: (slug: string) => void;
  onOpenMarketplace?: () => void;
  onOpenChat?: () => void;
}

interface BoothNode {
  id: string;
  name: string;
  sector: string;
  country: string;
  summary: string;
  accentHex: string;
  position: [number, number, number];
  rotationY: number;
  slug?: string;
  roomSlug: string;
  kind: 'exhibitor' | 'realestate' | 'investment' | 'vip' | 'tv' | 'marketplace';
}

type CameraPreset = 'lobby' | 'follow' | 'overview' | 'vip' | 'realestate';

function makeLabelTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortTitle = title.length > 26 ? `${title.slice(0, 24)}…` : title;
    ctx.fillText(shortTitle, canvas.width / 2, 62);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    const shortSub = subtitle.length > 36 ? `${subtitle.slice(0, 34)}…` : subtitle;
    ctx.fillText(shortSub, canvas.width / 2, 112);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0d192b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#1e3556';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(201,164,76,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 508, 508);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.needsUpdate = true;
  return tex;
}

function buildBoothMesh(
  booth: BoothNode,
  textures: THREE.CanvasTexture[],
  geoms: THREE.BufferGeometry[],
  mats: THREE.Material[],
): { group: THREE.Group; spinner: THREE.Mesh } {
  const group = new THREE.Group();
  group.position.set(booth.position[0], booth.position[1], booth.position[2]);
  group.rotation.y = booth.rotationY;
  group.userData = { boothId: booth.id };

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x10223d,
    roughness: 0.55,
    metalness: 0.25,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0a1628,
    roughness: 0.72,
    metalness: 0.15,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(booth.accentHex),
    roughness: 0.3,
    metalness: 0.75,
  });
  const signTex = makeLabelTexture(booth.name, booth.sector, '#061121', booth.accentHex);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.4,
    metalness: 0.1,
    emissive: new THREE.Color(booth.accentHex),
    emissiveIntensity: 0.12,
  });
  const productMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(booth.accentHex),
    roughness: 0.22,
    metalness: 0.8,
  });

  textures.push(signTex);
  mats.push(baseMat, wallMat, trimMat, signMat, productMat);

  // Platform base (bottom-center flush on y = 0)
  const platGeo = new THREE.BoxGeometry(6.2, 0.24, 4.4);
  const plat = new THREE.Mesh(platGeo, baseMat);
  plat.position.y = 0.12;
  plat.receiveShadow = true;
  plat.userData = { boothId: booth.id };
  group.add(plat);
  geoms.push(platGeo);

  // Back wall
  const backGeo = new THREE.BoxGeometry(6.0, 3.2, 0.28);
  const back = new THREE.Mesh(backGeo, wallMat);
  back.position.set(0, 1.84, -1.9);
  back.castShadow = true;
  back.userData = { boothId: booth.id };
  group.add(back);
  geoms.push(backGeo);

  // Side pillars (composite accent)
  const pillarGeo = new THREE.BoxGeometry(0.28, 3.5, 0.28);
  [-2.85, 2.85].forEach((px) => {
    const pFront = new THREE.Mesh(pillarGeo, trimMat);
    pFront.position.set(px, 1.99, 1.9);
    pFront.castShadow = true;
    pFront.userData = { boothId: booth.id };
    group.add(pFront);

    const pBack = new THREE.Mesh(pillarGeo, trimMat);
    pBack.position.set(px, 1.99, -1.9);
    pBack.userData = { boothId: booth.id };
    group.add(pBack);
  });
  geoms.push(pillarGeo);

  // Top fascia header beam + branded sign board
  const roofGeo = new THREE.BoxGeometry(6.2, 0.9, 0.35);
  const roof = new THREE.Mesh(roofGeo, wallMat);
  roof.position.set(0, 3.85, 1.9);
  roof.userData = { boothId: booth.id };
  group.add(roof);
  geoms.push(roofGeo);

  const signGeo = new THREE.PlaneGeometry(5.6, 0.78);
  const signFront = new THREE.Mesh(signGeo, signMat);
  signFront.position.set(0, 3.85, 2.09);
  signFront.userData = { boothId: booth.id };
  group.add(signFront);
  geoms.push(signGeo);

  // Side canopy beams connecting front to back
  const sideBeamGeo = new THREE.BoxGeometry(0.22, 0.22, 4.1);
  [-2.85, 2.85].forEach((px) => {
    const beam = new THREE.Mesh(sideBeamGeo, trimMat);
    beam.position.set(px, 3.7, 0);
    group.add(beam);
  });
  geoms.push(sideBeamGeo);

  // Reception counter inside front
  const deskGeo = new THREE.BoxGeometry(2.8, 0.92, 0.72);
  const desk = new THREE.Mesh(deskGeo, baseMat);
  desk.position.set(-1.1, 0.7, 1.0);
  desk.castShadow = true;
  desk.userData = { boothId: booth.id };
  group.add(desk);
  geoms.push(deskGeo);

  const deskTopGeo = new THREE.BoxGeometry(2.92, 0.08, 0.84);
  const deskTop = new THREE.Mesh(deskTopGeo, trimMat);
  deskTop.position.set(-1.1, 1.18, 1.0);
  group.add(deskTop);
  geoms.push(deskTopGeo);

  // 3D Product Showcase Pedestal + rotating artifact
  const pedGeo = new THREE.CylinderGeometry(0.55, 0.65, 1.05, 16);
  const ped = new THREE.Mesh(pedGeo, wallMat);
  ped.position.set(1.75, 0.76, 0.65);
  ped.castShadow = true;
  ped.userData = { boothId: booth.id };
  group.add(ped);
  geoms.push(pedGeo);

  const artifactGeo = new THREE.OctahedronGeometry(0.42, 0);
  const spinner = new THREE.Mesh(artifactGeo, productMat);
  spinner.position.set(1.75, 1.85, 0.65);
  spinner.castShadow = true;
  spinner.userData = { boothId: booth.id };
  group.add(spinner);
  geoms.push(artifactGeo);

  return { group, spinner };
}

function buildAvatar(
  geoms: THREE.BufferGeometry[],
  mats: THREE.Material[],
): THREE.Group {
  const avatar = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x0b1f3a, roughness: 0.55, metalness: 0.15 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe5b895, roughness: 0.65, metalness: 0.0 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.8 });
  mats.push(suitMat, skinMat, goldMat);

  const legGeo = new THREE.CylinderGeometry(0.11, 0.1, 0.72, 10);
  const leftLeg = new THREE.Mesh(legGeo, suitMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  const rightLeg = new THREE.Mesh(legGeo, suitMat);
  rightLeg.position.set(0.14, 0.36, 0);
  avatar.add(leftLeg, rightLeg);

  const torsoGeo = new THREE.BoxGeometry(0.56, 0.76, 0.3);
  const torso = new THREE.Mesh(torsoGeo, suitMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  avatar.add(torso);

  const headGeo = new THREE.SphereGeometry(0.22, 16, 12);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.set(0, 1.7, 0);
  head.castShadow = true;
  avatar.add(head);

  const pinGeo = new THREE.BoxGeometry(0.08, 0.08, 0.04);
  const pin = new THREE.Mesh(pinGeo, goldMat);
  pin.position.set(0.14, 1.24, 0.16);
  avatar.add(pin);

  const ringGeo = new THREE.RingGeometry(0.45, 0.58, 24);
  ringGeo.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(ringGeo, goldMat);
  ring.position.y = 0.03;
  avatar.add(ring);

  geoms.push(legGeo, torsoGeo, headGeo, pinGeo, ringGeo);
  return avatar;
}

export function VirtualExpo3DScene({
  approvedExhibitors,
  onOpenExhibitor,
  onOpenMarketplace,
  onOpenChat,
}: VirtualExpo3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const avatarPosRef = useRef(new THREE.Vector3(0, 0, 12));
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const cameraPresetRef = useRef<CameraPreset>('lobby');

  const [selectedBooth, setSelectedBooth] = useState<BoothNode | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('lobby');
  const [cardCopied, setCardCopied] = useState(false);

  const booths = useMemo<BoothNode[]>(() => {
    const slots: { pos: [number, number, number]; rot: number }[] = [
      { pos: [-11, 0, 4], rot: Math.PI / 2 },
      { pos: [-11, 0, -4], rot: Math.PI / 2 },
      { pos: [-11, 0, -12], rot: Math.PI / 2 },
      { pos: [11, 0, 4], rot: -Math.PI / 2 },
      { pos: [11, 0, -4], rot: -Math.PI / 2 },
      { pos: [11, 0, -12], rot: -Math.PI / 2 },
      { pos: [-4.5, 0, -17], rot: 0 },
      { pos: [4.5, 0, -17], rot: 0 },
    ];

    const fallbackNodes: BoothNode[] = [
      {
        id: 'flagship-realestate',
        name: 'Real Estate Hall 36',
        sector: 'Property & Construction',
        country: 'Global Pavilion',
        summary: 'Residential houses, commercial shops, developments, and free rental classifieds across participating countries.',
        accentHex: '#ffcf33',
        position: slots[0].pos,
        rotationY: slots[0].rot,
        roomSlug: 'wbc-global-live-hall-36-realestate',
        kind: 'realestate',
      },
      {
        id: 'flagship-marketplace',
        name: 'B2B & B2C Marketplace',
        sector: 'Wholesale & Retail',
        country: '100 Countries',
        summary: 'Bulk factory MOQs, RFQs, consumer shopping deals, and verified supplier directories.',
        accentHex: '#38bdf8',
        position: slots[1].pos,
        rotationY: slots[1].rot,
        roomSlug: 'wbc-global-live-marketplace-desk',
        kind: 'marketplace',
      },
      {
        id: 'flagship-investment',
        name: 'Investment Pavilion',
        sector: 'Investor Matching',
        country: 'Head Office Islamabad',
        summary: 'Controlled, vetted investor & project collaboration through 8 defined core services.',
        accentHex: '#34d399',
        position: slots[2].pos,
        rotationY: slots[2].rot,
        roomSlug: 'wbc-global-live-investment-pavilion',
        kind: 'investment',
      },
      {
        id: 'flagship-vip',
        name: 'VIP Business Lounge',
        sector: 'Presidential VIP Access',
        country: 'Global Executive Desk',
        summary: 'Priority B2B meetings, CEO Talk invitations, VIP digital card, and investor networking.',
        accentHex: '#eab308',
        position: slots[3].pos,
        rotationY: slots[3].rot,
        roomSlug: 'wbc-global-live-vip-lounge',
        kind: 'vip',
      },
      {
        id: 'flagship-tv',
        name: 'Live Business TV Studio',
        sector: 'Broadcast & Interviews',
        country: 'Global Live Studio',
        summary: '10 flagship broadcast programs including CEO Talk, Investor Show, and Country Spotlight.',
        accentHex: '#f87171',
        position: slots[4].pos,
        rotationY: slots[4].rot,
        roomSlug: 'wbc-global-live-tv-studio',
        kind: 'tv',
      },
      {
        id: 'flagship-electronics',
        name: 'Electronics & EV Hall',
        sector: 'Tech, Solar & Robotics',
        country: 'China / Global',
        summary: 'Consumer electronics, industrial automation, LEDs, solar panels, and electric mobility.',
        accentHex: '#60a5fa',
        position: slots[5].pos,
        rotationY: slots[5].rot,
        roomSlug: 'wbc-global-live-electronics-hall',
        kind: 'marketplace',
      },
      {
        id: 'flagship-pk',
        name: 'Pakistan Pavilion',
        sector: 'Textiles, Agro & IT',
        country: 'Pakistan',
        summary: 'Leading Pakistani exporters in textiles, surgical goods, rice, IT, leather, and real estate.',
        accentHex: '#22c55e',
        position: slots[6].pos,
        rotationY: slots[6].rot,
        roomSlug: 'wbc-global-live-pakistan-pavilion',
        kind: 'marketplace',
      },
      {
        id: 'flagship-global',
        name: 'USA · UAE · EU Pavilion',
        sector: 'Global Trade Desks',
        country: 'International',
        summary: 'Cross-border franchises, education providers, joint ventures, and international distributors.',
        accentHex: '#c59b38',
        position: slots[7].pos,
        rotationY: slots[7].rot,
        roomSlug: 'wbc-global-live-intl-pavilion',
        kind: 'investment',
      },
    ];

    const liveMapped: BoothNode[] = approvedExhibitors.slice(0, 6).map((ex, idx) => ({
      id: `exhibitor-${ex.id}`,
      name: ex.companyName,
      sector: ex.category,
      country: `${ex.city}, ${ex.country}`,
      summary: ex.productsSummary || ex.description || 'Approved virtual exhibition company stall.',
      accentHex: idx % 2 === 0 ? '#ffcf33' : '#38bdf8',
      position: slots[idx].pos,
      rotationY: slots[idx].rot,
      slug: ex.slug,
      roomSlug: `wbc-booth-${ex.slug}`,
      kind: 'exhibitor',
    }));

    return fallbackNodes.map((node, idx) => liveMapped[idx] ?? node);
  }, [approvedExhibitors]);

  const setCameraPreset = (next: CameraPreset) => {
    cameraPresetRef.current = next;
    setPreset(next);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040b16);
    scene.fog = new THREE.Fog(0x040b16, 28, 72);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(52, width / height, 0.2, 120);
    camera.position.set(0, 8.5, 22);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 44;
    controls.target.set(0, 2.2, -3);

    const geoms: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const textures: THREE.CanvasTexture[] = [];

    // Lighting rig
    const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x0b1629, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.35);
    keyLight.position.set(12, 24, 16);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);

    const accentGold = new THREE.PointLight(0xffcf33, 28, 28);
    accentGold.position.set(0, 6.5, 0);
    scene.add(accentGold);

    const rimBlue = new THREE.PointLight(0x38bdf8, 22, 32);
    rimBlue.position.set(0, 7, -14);
    scene.add(rimBlue);

    // Floor
    const floorTex = makeFloorTexture();
    const floorGeo = new THREE.PlaneGeometry(52, 54);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.48,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.userData = { isFloor: true };
    scene.add(floor);
    textures.push(floorTex);
    geoms.push(floorGeo);
    mats.push(floorMat);

    // Central red/gold VIP carpet runner
    const carpetGeo = new THREE.PlaneGeometry(4.6, 36);
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x173156, roughness: 0.85, metalness: 0.05 });
    const carpet = new THREE.Mesh(carpetGeo, carpetMat);
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.015, -2);
    carpet.userData = { isFloor: true };
    scene.add(carpet);
    geoms.push(carpetGeo);
    mats.push(carpetMat);

    // Main Entrance & Welcome Lobby Arch
    const archMat = new THREE.MeshStandardMaterial({ color: 0xc59b38, roughness: 0.3, metalness: 0.78 });
    const archLegGeo = new THREE.BoxGeometry(0.9, 6.8, 0.9);
    [-6.2, 6.2].forEach((x) => {
      const leg = new THREE.Mesh(archLegGeo, archMat);
      leg.position.set(x, 3.4, 15.5);
      scene.add(leg);
    });
    const welcomeTex = makeLabelTexture(
      'WBC GLOBAL LIVE',
      'WORLD BUSINESS EXPO · 3D ATRIUM',
      '#050f1e',
      '#ffcf33',
    );
    const archTopGeo = new THREE.BoxGeometry(13.8, 1.8, 1.0);
    const archTopMat = new THREE.MeshStandardMaterial({ color: 0x061428, roughness: 0.45, metalness: 0.3 });
    const archTop = new THREE.Mesh(archTopGeo, archTopMat);
    archTop.position.set(0, 7.2, 15.5);
    scene.add(archTop);

    const welcomeSignGeo = new THREE.PlaneGeometry(12.2, 1.5);
    const welcomeSignMat = new THREE.MeshStandardMaterial({
      map: welcomeTex,
      roughness: 0.35,
      emissive: 0xffcf33,
      emissiveIntensity: 0.14,
    });
    const welcomeFront = new THREE.Mesh(welcomeSignGeo, welcomeSignMat);
    welcomeFront.position.set(0, 7.2, 16.02);
    scene.add(welcomeFront);
    const welcomeBack = new THREE.Mesh(welcomeSignGeo, welcomeSignMat);
    welcomeBack.rotation.y = Math.PI;
    welcomeBack.position.set(0, 7.2, 14.98);
    scene.add(welcomeBack);

    geoms.push(archLegGeo, archTopGeo, welcomeSignGeo);
    mats.push(archMat, archTopMat, welcomeSignMat);
    textures.push(welcomeTex);

    // Central Globe Monument
    const monPedGeo = new THREE.CylinderGeometry(1.6, 2.0, 1.1, 24);
    const monPed = new THREE.Mesh(monPedGeo, archTopMat);
    monPed.position.set(0, 0.55, 0);
    scene.add(monPed);

    const globeGeo = new THREE.SphereGeometry(1.35, 24, 18);
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.25,
      metalness: 0.8,
      wireframe: true,
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    globe.position.set(0, 2.8, 0);
    scene.add(globe);
    geoms.push(monPedGeo, globeGeo);
    mats.push(globeMat);

    // Country Pavilion Hanging Banners overhead
    const pavilions = [
      { label: 'PAKISTAN', x: -11, z: -1, color: '#22c55e' },
      { label: 'UAE & MENA', x: 11, z: -1, color: '#ffcf33' },
      { label: 'USA & EUROPE', x: 0, z: -12, color: '#38bdf8' },
    ];
    const banGeo = new THREE.PlaneGeometry(5.2, 1.25);
    pavilions.forEach((pv) => {
      const tex = makeLabelTexture(pv.label, 'COUNTRY PAVILION', '#071428', pv.color);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(pv.color),
        emissiveIntensity: 0.14,
      });
      const mesh = new THREE.Mesh(banGeo, mat);
      mesh.position.set(pv.x, 7.6, pv.z);
      if (pv.x !== 0) mesh.rotation.y = Math.PI / 2;
      scene.add(mesh);
      textures.push(tex);
      mats.push(mat);
    });
    geoms.push(banGeo);

    // Build all 8 interactive 3D booths
    const spinners: THREE.Mesh[] = [];
    const clickableMeshes: THREE.Object3D[] = [];
    booths.forEach((b) => {
      const { group, spinner } = buildBoothMesh(b, textures, geoms, mats);
      scene.add(group);
      spinners.push(spinner);
      clickableMeshes.push(group);
    });

    // Visitor Avatar
    const avatar = buildAvatar(geoms, mats);
    avatar.position.copy(avatarPosRef.current);
    scene.add(avatar);

    // Interaction: click-to-select booth or click-to-walk on floor
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 8) return; // drag orbit, not click
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(clickableMeshes, true);
      if (hits.length > 0) {
        const boothId = hits[0].object.userData?.boothId as string | undefined;
        const found = booths.find((item) => item.id === boothId);
        if (found) {
          setSelectedBooth(found);
          return;
        }
      }

      const floorHits = raycaster.intersectObject(floor);
      if (floorHits.length > 0) {
        const pt = floorHits[0].point;
        walkTargetRef.current = new THREE.Vector3(
          Math.max(-18, Math.min(18, pt.x)),
          0,
          Math.max(-15, Math.min(19, pt.z)),
        );
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
        keysRef.current.add(e.key.toLowerCase());
        walkTargetRef.current = null;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      // Rotate centerpiece & booth 3D product showcases
      globe.rotation.y += dt * 0.35;
      spinners.forEach((sp, i) => {
        sp.rotation.y += dt * (0.9 + (i % 3) * 0.25);
        sp.position.y = 1.85 + Math.sin(clock.elapsedTime * 2 + i) * 0.1;
      });

      // Avatar movement via WASD / arrows
      const speed = 7.5;
      let moveX = 0;
      let moveZ = 0;
      if (keysRef.current.has('w') || keysRef.current.has('arrowup')) moveZ -= 1;
      if (keysRef.current.has('s') || keysRef.current.has('arrowdown')) moveZ += 1;
      if (keysRef.current.has('a') || keysRef.current.has('arrowleft')) moveX -= 1;
      if (keysRef.current.has('d') || keysRef.current.has('arrowright')) moveX += 1;

      if (moveX !== 0 || moveZ !== 0) {
        const len = Math.hypot(moveX, moveZ);
        avatarPosRef.current.x = Math.max(-18, Math.min(18, avatarPosRef.current.x + (moveX / len) * speed * dt));
        avatarPosRef.current.z = Math.max(-15, Math.min(19, avatarPosRef.current.z + (moveZ / len) * speed * dt));
        avatar.rotation.y = Math.atan2(moveX, moveZ);
      } else if (walkTargetRef.current) {
        const dx = walkTargetRef.current.x - avatarPosRef.current.x;
        const dz = walkTargetRef.current.z - avatarPosRef.current.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.2) {
          const step = Math.min(dist, speed * dt);
          avatarPosRef.current.x += (dx / dist) * step;
          avatarPosRef.current.z += (dz / dist) * step;
          avatar.rotation.y = Math.atan2(dx, dz);
        } else {
          walkTargetRef.current = null;
        }
      }
      avatar.position.copy(avatarPosRef.current);

      // Camera preset smoothing
      const activePreset = cameraPresetRef.current;
      if (activePreset === 'follow') {
        desiredCamPos.set(avatarPosRef.current.x, 4.4, avatarPosRef.current.z + 7.5);
        desiredTarget.set(avatarPosRef.current.x, 1.8, avatarPosRef.current.z - 2.5);
        camera.position.lerp(desiredCamPos, dt * 3.5);
        controls.target.lerp(desiredTarget, dt * 4.5);
      } else if (activePreset === 'overview') {
        desiredCamPos.set(0, 22, 26);
        desiredTarget.set(0, 1, -4);
        camera.position.lerp(desiredCamPos, dt * 2.2);
        controls.target.lerp(desiredTarget, dt * 2.5);
      } else if (activePreset === 'vip') {
        desiredCamPos.set(2.5, 4.8, 5.5);
        desiredTarget.set(11, 2.2, 4);
        camera.position.lerp(desiredCamPos, dt * 2.6);
        controls.target.lerp(desiredTarget, dt * 3.0);
      } else if (activePreset === 'realestate') {
        desiredCamPos.set(-2.5, 4.8, 5.5);
        desiredTarget.set(-11, 2.2, 4);
        camera.position.lerp(desiredCamPos, dt * 2.6);
        controls.target.lerp(desiredTarget, dt * 3.0);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      geoms.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [booths]);

  const nudgeAvatar = (dx: number, dz: number) => {
    walkTargetRef.current = new THREE.Vector3(
      Math.max(-18, Math.min(18, avatarPosRef.current.x + dx)),
      0,
      Math.max(-15, Math.min(19, avatarPosRef.current.z + dz)),
    );
    setCameraPreset('follow');
  };

  const handleCopyCard = (booth: BoothNode) => {
    const text = `WBC Global Live Booth: ${booth.name} | Sector: ${booth.sector} | Location: ${booth.country} | Free Video Room: ${buildFreeVideoRoomUrl(booth.roomSlug)}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCardCopied(true);
    setTimeout(() => setCardCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#050f1e] text-white rounded-xl border border-[#C9A44C]/40 p-4">
        <div className="space-y-0.5">
          <h3 className="text-sm sm:text-base font-bold text-[#ffcf33]">
            3D Virtual International Convention Center
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-300">
            Click any 3D booth to inspect &amp; launch free audio/video calls. Click the floor or use WASD / Arrow keys to walk your avatar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          {(
            [
              { id: 'lobby', label: 'Lobby' },
              { id: 'follow', label: 'Follow Avatar' },
              { id: 'overview', label: 'Aerial View' },
              { id: 'realestate', label: 'Real Estate (36)' },
              { id: 'vip', label: 'VIP Lounge' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCameraPreset(item.id)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                preset === item.id
                  ? 'bg-[#C9A44C] text-[#050f1e]'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              <Camera className="w-3 h-3" />
              <span>{item.label}</span>
            </button>
          ))}
          <a
            href={buildFreeVideoRoomUrl('wbc-global-live-welcome-lobby')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Video className="w-3 h-3" />
            <span>Free Lobby Call</span>
          </a>
        </div>
      </div>

      {/* Interactive 3D Viewport + Side Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 relative rounded-xl overflow-hidden border border-[#C9A44C]/45 bg-[#040b16] min-h-[420px] sm:min-h-[520px]">
          <div ref={mountRef} className="w-full h-[420px] sm:h-[520px]" />

          {/* Touch / On-screen Avatar Pad */}
          <div className="absolute bottom-3 left-3 flex flex-col items-center gap-1 bg-black/70 backdrop-blur-sm border border-white/15 p-2 rounded-lg">
            <button
              type="button"
              aria-label="Walk Forward"
              onClick={() => nudgeAvatar(0, -4)}
              className="w-8 h-8 rounded bg-white/10 hover:bg-[#C9A44C] hover:text-black text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Walk Left"
                onClick={() => nudgeAvatar(-4, 0)}
                className="w-8 h-8 rounded bg-white/10 hover:bg-[#C9A44C] hover:text-black text-white flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Reset Avatar"
                onClick={() => {
                  avatarPosRef.current.set(0, 0, 12);
                  walkTargetRef.current = null;
                  setCameraPreset('lobby');
                }}
                className="w-8 h-8 rounded bg-white/10 hover:bg-white/25 text-[#ffcf33] flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Walk Right"
                onClick={() => nudgeAvatar(4, 0)}
                className="w-8 h-8 rounded bg-white/10 hover:bg-[#C9A44C] hover:text-black text-white flex items-center justify-center cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              aria-label="Walk Back"
              onClick={() => nudgeAvatar(0, 4)}
              className="w-8 h-8 rounded bg-white/10 hover:bg-[#C9A44C] hover:text-black text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Booth Directory & Inspector */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          {selectedBooth ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <span className="text-[11px] font-bold text-[#9f791e] uppercase">
                    {selectedBooth.sector}
                  </span>
                  <h4 className="text-lg font-bold text-[#0B1F3A] leading-snug">
                    {selectedBooth.name}
                  </h4>
                  <p className="text-xs text-slate-500">{selectedBooth.country}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBooth(null)}
                  className="p-1 text-slate-400 hover:text-[#0B1F3A] cursor-pointer"
                  aria-label="Close booth inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {selectedBooth.summary}
              </p>

              <div className="space-y-2 text-xs">
                <a
                  href={buildFreeVideoRoomUrl(selectedBooth.roomSlug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-md"
                >
                  <Video className="w-4 h-4" />
                  <span>Join Free Live Audio / Video Call</span>
                </a>

                {selectedBooth.slug && (
                  <button
                    type="button"
                    onClick={() => onOpenExhibitor(selectedBooth.slug!)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#132f57] text-white font-bold rounded-md cursor-pointer"
                  >
                    <Building2 className="w-4 h-4 text-[#ffcf33]" />
                    <span>Open Full Digital Booth (10 Features)</span>
                  </button>
                )}

                {onOpenMarketplace && (
                  <button
                    type="button"
                    onClick={onOpenMarketplace}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] font-bold rounded-md cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Buy / Request Quote in Marketplace</span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {onOpenChat && (
                    <button
                      type="button"
                      onClick={onOpenChat}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] font-semibold rounded-md cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Live Chat</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopyCard(selectedBooth)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] font-semibold rounded-md cursor-pointer"
                  >
                    {cardCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{cardCopied ? 'Card Copied' : 'Business Card'}</span>
                  </button>
                </div>

                <a
                  href={portalLink('exhibition', { booth: selectedBooth.id })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[#9f791e] font-semibold hover:underline"
                >
                  <span>Request Quotation / Book Meeting on Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <h4 className="text-base font-bold text-[#0B1F3A]">
                  3D Atrium Booth Directory (8 Featured)
                </h4>
                <p className="text-xs text-slate-600">
                  Select a booth here or click directly inside the 3D convention center.
                </p>
              </div>
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {booths.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBooth(b)}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-[#C9A44C] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B1F3A] truncate">{b.name}</span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: b.accentHex }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {b.sector} · {b.country}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Free browser-based audio &amp; video rooms use Jitsi Meet WebRTC — no paid license required.
          </div>
        </div>
      </div>
    </div>
  );
}
