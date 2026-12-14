/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-warpScenes-three.js                        │
│ PURPOSE:   the three.js scenes behind the ASCII transition   │
│            zones: a hyperdrive star tunnel, a wireframe      │
│            terrain flyover toward a ringed sun, a hexagon    │
│            data tunnel, and a wireframe globe with an        │
│            orbiting satellite. Each                          │
│            is driven by P (0-1, scroll through the zone) and │
│            T (seconds), and comes with its HUD lines         │
│ LOADED BY: script-warpZone-three.js (ES module import)       │
│ USES:      vendor/three/three.module.js, #repo-list rows     │
│ PROVIDES:  WARP_SCENES                                       │
└──────────────────────────────────────────────────────────────┘
*/

import * as THREE from "../vendor/three/three.module.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ One block per scene: sizes, counts, camera path. HUD lines:  │
│ AT is how far into the zone (0-1) the line pops in; VALUE is │
│ text or a function of P for live numbers.                    │
└──────────────────────────────────────────────────────────────┘
*/
const SCENE_CONFIG = {
  HYPERDRIVE: {
    TITLE:      "hyperdrive",
    STARS:      900,
    RADIUS:     [1.2, 14],
    LENGTH:     420,
    SEGMENT:    0.6,
    STRETCH:    30,
    TRAVEL:     2600,
    DRIFT:      6,
    FOV:        70,
    HUD: [
      { AT: 0.02, LABEL: "warp core",   VALUE: "online" },
      { AT: 0.10, LABEL: "destination", VALUE: "~/whoami" },
      { AT: 0.18, LABEL: "velocity",    VALUE: function (P) { return (Math.sin(Math.PI * P) * 9.9).toFixed(1) + "c"; } },
      { AT: 0.30, LABEL: "distance",    VALUE: function (P) { return ((1 - P) * 4.2).toFixed(2) + " ly"; } },
      { AT: 0.82, LABEL: "status",      VALUE: function (P) { return P > 0.92 ? "arrived" : "dropping out of warp"; } },
    ],
  },
  TERRAIN: {
    TITLE:      "terrain scan",
    WIDTH:      170,
    DEPTH:      420,
    SEG_X:      22,
    SEG_Z:      52,
    VALLEY:     22,
    START_Z:    190,
    END_Z:      -170,
    HEIGHT:     7,
    LOOK_AHEAD: 60,
    FOG:        [15, 130],
    SUN_POS:    [0, 30, -250],
    SUN_RINGS:  [20, 16.5, 13],
    SUN_STRIPES: 9,
    FOV:        60,
    HUD: [
      { AT: 0.03, LABEL: "terrain scan",  VALUE: "started" },
      { AT: 0.14, LABEL: "altitude",      VALUE: function (P) { return Math.round(420 + Math.sin(P * 9) * 60) + "m"; } },
      { AT: 0.28, LABEL: "heading",       VALUE: "~/info" },
      { AT: 0.46, LABEL: "signals found", VALUE: function () { return String(document.querySelectorAll("#repo-list .ls-row").length || "-"); } },
      { AT: 0.80, LABEL: "landing",       VALUE: function (P) { return Math.round(P * 100) + "%"; } },
    ],
  },
  TUNNEL: {
    TITLE:      "data tunnel",
    RINGS:      26,
    SIDES:      6,
    RADIUS:     4,
    GAP:        6,
    TWIST:      0.18,
    STRUTS:     3,
    TRAVEL:     150,
    SPIN:       0.35,
    FOV:        75,
    HUD: [
      { AT: 0.04, LABEL: "tunnel",     VALUE: "open" },
      { AT: 0.16, LABEL: "decrypting", VALUE: "~/projects" },
      { AT: 0.30, LABEL: "packets",    VALUE: function (P) { return String(Math.round(P * 4096)); } },
      { AT: 0.50, LABEL: "checksum",   VALUE: function (P) { return P > 0.5 ? "ok" : "..."; } },
      { AT: 0.80, LABEL: "handshake",  VALUE: function (P) { return P > 0.9 ? "accepted" : "pending"; } },
    ],
  },
  UPLINK: {
    TITLE:      "uplink",
    RADIUS:     3,
    LAT_STEP:   20,
    LON_COUNT:  10,
    CIRCLE_PTS: 72,
    RING:       1.75,
    RING_TILT:  0.45,
    BEAMS:      6,
    SPIN:       0.25,
    START_Z:    7,
    END_Z:      20,
    FOV:        50,
    HUD: [
      { AT: 0.04, LABEL: "uplink",       VALUE: "github.com/varagan77" },
      { AT: 0.18, LABEL: "repos",        VALUE: function () { return String(document.querySelectorAll("#repo-list .ls-row").length || "-"); } },
      { AT: 0.34, LABEL: "signal",       VALUE: function (P) { return Math.round(60 + P * 40) + "%"; } },
      { AT: 0.62, LABEL: "transmission", VALUE: "complete" },
      { AT: 0.80, LABEL: "connection",   VALUE: function (P) { return P > 0.88 ? "established" : "opening"; } },
    ],
  },
};

/*
┌──────────────────────────────────────────────────────────────┐
│ EASE_TRAVEL                                                  │
│ 0-1 progress along a path that starts slow, is fastest in    │
│ the middle and ends slow.                                    │
│ Called by: the scene UPDATE functions.                       │
└──────────────────────────────────────────────────────────────┘
*/
function easeTravel(P) {
  return (1 - Math.cos(Math.PI * P)) / 2;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ CIRCLE_POINTS                                                │
│ COUNT points on a circle of RADIUS in the XY plane.          │
│ Called by: buildTerrain (sun), buildUplink.                  │
└──────────────────────────────────────────────────────────────┘
*/
function circlePoints(RADIUS, COUNT) {
  const POINTS = [];
  for (let INDEX = 0; INDEX < COUNT; INDEX++) {
    const ANGLE = (INDEX / COUNT) * Math.PI * 2;
    POINTS.push(new THREE.Vector3(Math.cos(ANGLE) * RADIUS, Math.sin(ANGLE) * RADIUS, 0));
  }
  return POINTS;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_HYPERDRIVE                                             │
│ Star tunnel: short line segments scattered in a long tube.   │
│ The camera flies down it as P grows, fastest mid-zone, and   │
│ the streaks stretch with the speed. Stars wrap round, so the │
│ tunnel never ends, both ways.                                │
│ Called by: script-warpZone-three.js.                         │
│ Calls:     easeTravel.                                       │
└──────────────────────────────────────────────────────────────┘
*/
function buildHyperdrive() {
  const C = SCENE_CONFIG.HYPERDRIVE;
  const SCENE = new THREE.Scene();
  const CAMERA = new THREE.PerspectiveCamera(C.FOV, 1, 0.1, C.LENGTH + 50);
  const STARS = [];
  for (let INDEX = 0; INDEX < C.STARS; INDEX++) {
    const ANGLE = Math.random() * Math.PI * 2;
    const RADIUS = C.RADIUS[0] + Math.sqrt(Math.random()) * (C.RADIUS[1] - C.RADIUS[0]);
    STARS.push({ X: Math.cos(ANGLE) * RADIUS, Y: Math.sin(ANGLE) * RADIUS, Z: -Math.random() * C.LENGTH });
  }
  const POSITIONS = new Float32Array(C.STARS * 6);
  const GEOMETRY = new THREE.BufferGeometry();
  GEOMETRY.setAttribute("position", new THREE.BufferAttribute(POSITIONS, 3));
  const STREAKS = new THREE.LineSegments(GEOMETRY, new THREE.LineBasicMaterial({ color: 0xffffff }));
  STREAKS.frustumCulled = false;
  SCENE.add(STREAKS);

  function update(P, T) {
    const SPEED = Math.sin(Math.PI * P);
    const CAMERA_Z = -(easeTravel(P) * C.TRAVEL + T * C.DRIFT);
    const TRAIL = C.SEGMENT * (1 + SPEED * SPEED * C.STRETCH);
    CAMERA.position.set(0, 0, CAMERA_Z);
    CAMERA.lookAt(0, 0, CAMERA_Z - 10);
    for (let INDEX = 0; INDEX < STARS.length; INDEX++) {
      const STAR = STARS[INDEX];
      const AHEAD = ((((STAR.Z - CAMERA_Z) % C.LENGTH) - C.LENGTH) % C.LENGTH);
      const HEAD_Z = CAMERA_Z + AHEAD;
      const AT = INDEX * 6;
      POSITIONS[AT] = STAR.X;
      POSITIONS[AT + 1] = STAR.Y;
      POSITIONS[AT + 2] = HEAD_Z;
      POSITIONS[AT + 3] = STAR.X;
      POSITIONS[AT + 4] = STAR.Y;
      POSITIONS[AT + 5] = Math.min(CAMERA_Z - 0.2, HEAD_Z + TRAIL);
    }
    GEOMETRY.attributes.position.needsUpdate = true;
  }

  return { SCENE, CAMERA, UPDATE: update, TITLE: C.TITLE, HUD: C.HUD };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ TERRAIN_HEIGHT                                               │
│ Ground height at X, Z: a valley down the middle with hills   │
│ rising to the sides, rippled by a few sine waves.            │
│ Called by: buildTerrain.                                     │
└──────────────────────────────────────────────────────────────┘
*/
function terrainHeight(X, Z) {
  const C = SCENE_CONFIG.TERRAIN;
  const SIDE = Math.pow(Math.abs(X) / (C.WIDTH / 2), 1.7);
  const RIPPLE = Math.sin(X * 0.16 + Z * 0.05) * 1.6 + Math.sin(Z * 0.11) * 1.2 + Math.sin(X * 0.31 - Z * 0.07) * 1.1;
  return SIDE * C.VALLEY * (0.75 + 0.25 * Math.sin(Z * 0.03 + X * 0.05)) + RIPPLE * (0.3 + SIDE);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_TERRAIN                                                │
│ Wireframe mountains either side of a valley, fading into fog │
│ toward a striped, ringed sun. The camera flies low down the  │
│ valley as P grows, bobbing a little with time.               │
│ Called by: script-warpZone-three.js.                         │
│ Calls:     terrainHeight, circlePoints, easeTravel.          │
└──────────────────────────────────────────────────────────────┘
*/
function buildTerrain() {
  const C = SCENE_CONFIG.TERRAIN;
  const SCENE = new THREE.Scene();
  SCENE.fog = new THREE.Fog(0x000000, C.FOG[0], C.FOG[1]);
  const CAMERA = new THREE.PerspectiveCamera(C.FOV, 1, 0.1, 600);

  const GROUND = new THREE.PlaneGeometry(C.WIDTH, C.DEPTH, C.SEG_X, C.SEG_Z);
  GROUND.rotateX(-Math.PI / 2);
  const POSITION = GROUND.attributes.position;
  for (let INDEX = 0; INDEX < POSITION.count; INDEX++) {
    POSITION.setY(INDEX, terrainHeight(POSITION.getX(INDEX), POSITION.getZ(INDEX)));
  }
  SCENE.add(new THREE.LineSegments(new THREE.WireframeGeometry(GROUND), new THREE.LineBasicMaterial({ color: 0xffffff })));

  const SUN = new THREE.Group();
  const SUN_MATERIAL = new THREE.LineBasicMaterial({ color: 0xffffff, fog: false });
  C.SUN_RINGS.forEach(function (RADIUS) {
    SUN.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(circlePoints(RADIUS, 64)), SUN_MATERIAL));
  });
  const OUTER = C.SUN_RINGS[0];
  const STRIPES = [];
  for (let INDEX = 1; INDEX < C.SUN_STRIPES; INDEX++) {
    const Y = -OUTER + (INDEX / C.SUN_STRIPES) * OUTER;
    const HALF = Math.sqrt(OUTER * OUTER - Y * Y);
    STRIPES.push(new THREE.Vector3(-HALF, Y, 0), new THREE.Vector3(HALF, Y, 0));
  }
  SUN.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(STRIPES), SUN_MATERIAL));
  SUN.position.set(C.SUN_POS[0], C.SUN_POS[1], C.SUN_POS[2]);
  SCENE.add(SUN);

  function update(P, T) {
    const Z = C.START_Z + (C.END_Z - C.START_Z) * easeTravel(P);
    const Y = C.HEIGHT + terrainHeight(0, Z) * 0.3 + Math.sin(T * 0.7) * 0.4;
    CAMERA.position.set(Math.sin(T * 0.25) * 1.5, Y, Z);
    CAMERA.lookAt(0, Y - 2, Z - C.LOOK_AHEAD);
    SUN.position.z = Z + C.SUN_POS[2];
  }

  return { SCENE, CAMERA, UPDATE: update, TITLE: C.TITLE, HUD: C.HUD };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_TUNNEL                                                 │
│ A corridor of hexagon rings, each turned a little more than  │
│ the last, tied together by a few long struts. The camera     │
│ flies down it as P grows while the whole tunnel slowly       │
│ spins; rings wrap round so it never ends.                    │
│ Called by: script-warpZone-three.js.                         │
│ Calls:     circlePoints, easeTravel.                         │
└──────────────────────────────────────────────────────────────┘
*/
function buildTunnel() {
  const C = SCENE_CONFIG.TUNNEL;
  const SCENE = new THREE.Scene();
  SCENE.fog = new THREE.Fog(0x000000, 10, C.RINGS * C.GAP * 0.8);
  const CAMERA = new THREE.PerspectiveCamera(C.FOV, 1, 0.1, C.RINGS * C.GAP + 20);
  const MATERIAL = new THREE.LineBasicMaterial({ color: 0xffffff });
  const RING_SHAPE = new THREE.BufferGeometry().setFromPoints(circlePoints(C.RADIUS, C.SIDES));
  const LENGTH = C.RINGS * C.GAP;
  const TUNNEL = new THREE.Group();
  const RINGS = [];
  for (let INDEX = 0; INDEX < C.RINGS; INDEX++) {
    const RING = new THREE.LineLoop(RING_SHAPE, MATERIAL);
    RING.rotation.z = INDEX * C.TWIST;
    RING.userData.Z = -INDEX * C.GAP;
    RINGS.push(RING);
    TUNNEL.add(RING);
  }
  const STRUT_POINTS = [];
  for (let INDEX = 0; INDEX < C.STRUTS; INDEX++) {
    const ANGLE = (INDEX / C.STRUTS) * Math.PI * 2;
    const X = Math.cos(ANGLE) * C.RADIUS;
    const Y = Math.sin(ANGLE) * C.RADIUS;
    STRUT_POINTS.push(new THREE.Vector3(X, Y, 10), new THREE.Vector3(X, Y, -LENGTH));
  }
  const STRUTS = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(STRUT_POINTS), MATERIAL);
  STRUTS.frustumCulled = false;
  TUNNEL.add(STRUTS);
  SCENE.add(TUNNEL);

  function update(P, T) {
    const TRAVELLED = easeTravel(P) * C.TRAVEL + T * 2;
    RINGS.forEach(function (RING) {
      const Z = RING.userData.Z + (TRAVELLED % LENGTH);
      RING.position.z = Z > 4 ? Z - LENGTH : Z;
    });
    TUNNEL.rotation.z = T * C.SPIN * 0.3 + P * Math.PI;
    CAMERA.position.set(Math.sin(T * 0.4) * 0.5, Math.cos(T * 0.3) * 0.5, 4);
    CAMERA.lookAt(0, 0, -20);
  }

  return { SCENE, CAMERA, UPDATE: update, TITLE: C.TITLE, HUD: C.HUD };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_UPLINK                                                 │
│ Wireframe globe (latitude and longitude rings) turning, a    │
│ tilted orbit ring with a small satellite, and signal beams   │
│ pulsing out from the surface. The camera pulls away as P     │
│ grows, ending the page.                                      │
│ Called by: script-warpZone-three.js.                         │
│ Calls:     circlePoints, easeTravel.                         │
└──────────────────────────────────────────────────────────────┘
*/
function buildUplink() {
  const C = SCENE_CONFIG.UPLINK;
  const SCENE = new THREE.Scene();
  const CAMERA = new THREE.PerspectiveCamera(C.FOV, 1, 0.1, 100);
  const MATERIAL = new THREE.LineBasicMaterial({ color: 0xffffff });
  const GLOBE = new THREE.Group();

  for (let LAT = -80 + C.LAT_STEP; LAT < 80; LAT += C.LAT_STEP) {
    const ANGLE = (LAT * Math.PI) / 180;
    const RING = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(circlePoints(C.RADIUS * Math.cos(ANGLE), C.CIRCLE_PTS)), MATERIAL);
    RING.rotation.x = Math.PI / 2;
    RING.position.y = C.RADIUS * Math.sin(ANGLE);
    GLOBE.add(RING);
  }
  for (let INDEX = 0; INDEX < C.LON_COUNT; INDEX++) {
    const MERIDIAN = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(circlePoints(C.RADIUS, C.CIRCLE_PTS)), MATERIAL);
    MERIDIAN.rotation.y = (INDEX / C.LON_COUNT) * Math.PI;
    GLOBE.add(MERIDIAN);
  }

  const BEAM_POINTS = new Float32Array(C.BEAMS * 6);
  const BEAM_GEOMETRY = new THREE.BufferGeometry();
  BEAM_GEOMETRY.setAttribute("position", new THREE.BufferAttribute(BEAM_POINTS, 3));
  const BEAM_DIRECTIONS = [];
  for (let INDEX = 0; INDEX < C.BEAMS; INDEX++) {
    BEAM_DIRECTIONS.push(new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize());
  }
  const BEAMS = new THREE.LineSegments(BEAM_GEOMETRY, MATERIAL);
  BEAMS.frustumCulled = false;
  GLOBE.add(BEAMS);
  SCENE.add(GLOBE);

  const ORBIT = new THREE.Group();
  ORBIT.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(circlePoints(C.RADIUS * C.RING, C.CIRCLE_PTS)), MATERIAL));
  const SATELLITE = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.35)), MATERIAL);
  ORBIT.add(SATELLITE);
  ORBIT.rotation.x = Math.PI / 2 - C.RING_TILT;
  SCENE.add(ORBIT);

  function update(P, T) {
    GLOBE.rotation.y = T * C.SPIN + P * Math.PI;
    GLOBE.rotation.x = 0.35;
    const ORBIT_ANGLE = T * 0.6;
    SATELLITE.position.set(Math.cos(ORBIT_ANGLE) * C.RADIUS * C.RING, Math.sin(ORBIT_ANGLE) * C.RADIUS * C.RING, 0);
    SATELLITE.rotation.set(T, T * 1.3, 0);
    BEAM_DIRECTIONS.forEach(function (DIRECTION, INDEX) {
      const PULSE = (T * 0.8 + INDEX / C.BEAMS) % 1;
      const FROM = C.RADIUS * (1 + PULSE * 0.9);
      const TO = FROM + 0.8;
      const AT = INDEX * 6;
      BEAM_POINTS[AT] = DIRECTION.x * FROM;
      BEAM_POINTS[AT + 1] = DIRECTION.y * FROM;
      BEAM_POINTS[AT + 2] = DIRECTION.z * FROM;
      BEAM_POINTS[AT + 3] = DIRECTION.x * TO;
      BEAM_POINTS[AT + 4] = DIRECTION.y * TO;
      BEAM_POINTS[AT + 5] = DIRECTION.z * TO;
    });
    BEAM_GEOMETRY.attributes.position.needsUpdate = true;
    const DISTANCE = C.START_Z + (C.END_Z - C.START_Z) * easeTravel(P);
    CAMERA.position.set(0, 0.6, DISTANCE);
    CAMERA.lookAt(0, 0, 0);
  }

  return { SCENE, CAMERA, UPDATE: update, TITLE: C.TITLE, HUD: C.HUD };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ WARP_SCENES                                                  │
│ Scene builders by the zone's data-scene name.                │
└──────────────────────────────────────────────────────────────┘
*/
export const WARP_SCENES = {
  hyperdrive: buildHyperdrive,
  terrain:    buildTerrain,
  tunnel:     buildTunnel,
  uplink:     buildUplink,
};
