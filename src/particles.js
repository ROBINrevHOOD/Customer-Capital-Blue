import * as THREE from 'three';

const PARTICLE_COUNT = 30000;

// Utility to get random points in a sphere
function getRandomPointInSphere(radius) {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  return new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
}

// Generate an Icosahedron and get points on its edges
function getIcosahedronPoints(count, radius) {
  const geometry = new THREE.IcosahedronGeometry(radius, 0);
  const edges = new THREE.EdgesGeometry(geometry);
  const posAttribute = edges.attributes.position;
  
  const points = [];
  const edgeCount = posAttribute.count / 2;
  
  for (let i = 0; i < count; i++) {
    const e = Math.floor(Math.random() * edgeCount);
    const p1 = new THREE.Vector3().fromBufferAttribute(posAttribute, e * 2);
    const p2 = new THREE.Vector3().fromBufferAttribute(posAttribute, e * 2 + 1);
    const t = Math.random();
    const point = new THREE.Vector3().lerpVectors(p1, p2, t);
    
    // Add noise to make it feel like "particles forming the shape"
    point.x += (Math.random() - 0.5) * (radius * 0.05);
    point.y += (Math.random() - 0.5) * (radius * 0.05);
    point.z += (Math.random() - 0.5) * (radius * 0.05);
    points.push(point);
  }
  return points;
}

export function initParticles(scene) {
  const geometry = new THREE.BufferGeometry();
  
  const posHero = new Float32Array(PARTICLE_COUNT * 3); // Drift
  const posConvergence = new Float32Array(PARTICLE_COUNT * 3); // Orbits
  const posIcosa = new Float32Array(PARTICLE_COUNT * 3); // Icosahedron
  const posClusters = new Float32Array(PARTICLE_COUNT * 3); // Three Cards
  const posPillars = new Float32Array(PARTICLE_COUNT * 3); // Four Pillars
  const posSuperCore = new Float32Array(PARTICLE_COUNT * 3); // Core Investor Scene
  const posInside = new Float32Array(PARTICLE_COUNT * 3); // Inside CTA Scene
  
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const randoms = new Float32Array(PARTICLE_COUNT * 3);

  const icosaPoints = getIcosahedronPoints(PARTICLE_COUNT, 2.5);
  const superIcosaPoints = getIcosahedronPoints(PARTICLE_COUNT, 1.0); // Denser core

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    
    // Random per particle logic for shaders
    randoms[i3] = Math.random();
    randoms[i3 + 1] = Math.random();
    randoms[i3 + 2] = Math.random();

    // Color: mostly Electric Blue (#1B47E1), roughly 1 in 5 is Action Red (#D81448)
    const isRed = Math.random() < 0.2;
    if (isRed) {
      colors[i3] = 216/255; colors[i3+1] = 20/255; colors[i3+2] = 72/255; // Action Red #D81448
    } else {
      colors[i3] = 37/255; colors[i3+1] = 99/255; colors[i3+2] = 235/255; // Azure Blue #2563EB
    }

    // --- State 0: Hero (Fluid Drift Volume) ---
    const p1 = getRandomPointInSphere(12);
    posHero[i3] = p1.x * 2.0;
    posHero[i3 + 1] = p1.y + 1.0;
    posHero[i3 + 2] = p1.z * 2.0;

    // --- State 1: Convergence (Tornado / Galaxy) ---
    const t = Math.random();
    const rC = t * 6; // Radius grows
    const angleC = t * Math.PI * 10; // multiple twists
    posConvergence[i3] = rC * Math.cos(angleC);
    posConvergence[i3 + 1] = (t - 0.5) * 6.0; // Height spiral
    posConvergence[i3 + 2] = rC * Math.sin(angleC);

    // --- State 2: Architecture (The Monolithic Matrix) ---
    // A rigid, massive, perfectly spaced 3D cubic grid (31 * 31 * 31 = ~29791 particles)
    const matSize = 31;
    const pIndex = i % 29791;
    const gx = pIndex % matSize;
    const gy = Math.floor(pIndex / matSize) % matSize;
    const gz = Math.floor(pIndex / (matSize * matSize));

    const spacing = 0.3; // Distance between matrix nodes
    const offMatrix = (matSize * spacing) / 2.0;

    posIcosa[i3] = (gx * spacing) - offMatrix;
    posIcosa[i3 + 1] = (gy * spacing) - offMatrix;
    posIcosa[i3 + 2] = (gz * spacing) - offMatrix;

    // --- State 3: Model (The Neural Web / Connected Hubs) ---
    const isBridge = Math.random() > 0.7; // 30% of particles form horizontal data bridges
    const xOffsets = [-5, 0, 5];
    
    if (isBridge) {
        // Faint, chaotic horizontal bridges stretching across the screen linking the hubs
        posClusters[i3] = (Math.random() - 0.5) * 11.0; 
        posClusters[i3 + 1] = (Math.random() - 0.5) * 0.5;
        posClusters[i3 + 2] = (Math.random() - 0.5) * 0.5;
    } else {
        // Three highly dense glowing cores precisely framing the cards
        const hubId = Math.floor(Math.random() * 3);
        const hubDist = Math.pow(Math.random(), 3) * 1.8; // Exponential density for glowing centers
        const hubTheta = Math.random() * Math.PI * 2.0;
        const hubPhi = Math.acos((Math.random() * 2.0) - 1.0);
        posClusters[i3] = xOffsets[hubId] + hubDist * Math.sin(hubPhi) * Math.cos(hubTheta);
        posClusters[i3 + 1] = hubDist * Math.sin(hubPhi) * Math.sin(hubTheta);
        posClusters[i3 + 2] = hubDist * Math.cos(hubPhi);
    }

    // --- State 4: Philosophy (The Four Orbits / Gyrosphere) ---
    // Represents your 4 core principles orbiting a central truth
    const orbId = i % 5;
    const orbAngle = Math.random() * Math.PI * 2.0;
    const orbRadius = 7.0; // Majestic rings spanning the section
    const orbSpread = (Math.random() - 0.5) * 0.4;
    const orbZPush = -6.0; // Recessed slightly behind text to stay fully visible but not obstructive

    if (orbId === 4) {
      // 20% of particles form a glowing, central dense core (the star)
      const coreR = Math.pow(Math.random(), 2) * 2.0;
      const coreTheta = Math.random() * Math.PI * 2.0;
      const corePhi = Math.acos((Math.random() * 2.0) - 1.0);
      posPillars[i3] = coreR * Math.sin(corePhi) * Math.cos(coreTheta);
      posPillars[i3 + 1] = coreR * Math.sin(corePhi) * Math.sin(coreTheta);
      posPillars[i3 + 2] = (coreR * Math.cos(corePhi)) + orbZPush;
    } else {
      // 80% form 4 massive orbital rings rotating symmetrically on opposing axes
      let ox = (orbRadius + orbSpread) * Math.cos(orbAngle);
      let oy = (orbRadius + orbSpread) * Math.sin(orbAngle);
      let oz = (Math.random() - 0.5) * 0.4;

      if (orbId === 0) { posPillars[i3] = ox; posPillars[i3+1] = oy; posPillars[i3+2] = oz + orbZPush; } // Ring 1: X-Y Plane
      else if (orbId === 1) { posPillars[i3] = ox; posPillars[i3+1] = oz; posPillars[i3+2] = oy + orbZPush; } // Ring 2: X-Z Plane
      else if (orbId === 2) { posPillars[i3] = oz; posPillars[i3+1] = oy; posPillars[i3+2] = ox + orbZPush; } // Ring 3: Y-Z Plane
      else { 
        // Ring 4: 45 degree tilt diagonal ring
        let tilt = Math.cos(Math.PI/4);
        posPillars[i3] = ox * tilt - oz * tilt; 
        posPillars[i3+1] = oy; 
        posPillars[i3+2] = (ox * tilt + oz * tilt) + orbZPush; 
      }
    }

    // --- State 5: Investor (The Supernova Shockwave) ---
    // A brilliant, dense exploding core surrounded by massive shockwave layers
    const isCore = Math.random() > 0.4; // 60% particles dedicated to the dense core
    const snTheta = Math.random() * Math.PI * 2.0;
    const snPhi = Math.acos((Math.random() * 2.0) - 1.0);
    const snZPush = -12.0; // Restrains the massive explosion deep behind the focal text

    let snR;
    if (isCore) {
      snR = Math.pow(Math.random(), 3) * 3.0; // Extremely dense center fading outwards
    } else {
      const shellId = Math.random();
      // 3 distinct concentric shockwaves
      if (shellId < 0.33) snR = 5.5 + (Math.random() - 0.5) * 0.8;
      else if (shellId < 0.66) snR = 9.0 + (Math.random() - 0.5) * 0.8;
      else snR = 13.0 + (Math.random() - 0.5) * 0.8;
    }

    posSuperCore[i3] = snR * Math.sin(snPhi) * Math.cos(snTheta);
    posSuperCore[i3 + 1] = snR * Math.sin(snPhi) * Math.sin(snTheta);
    posSuperCore[i3 + 2] = (snR * Math.cos(snPhi)) + snZPush;

    // --- State 6: CTA (Particle Tunnel) ---
    const tA = Math.random() * Math.PI * 2;
    const tR = 5.0 + Math.random() * 2.0; // strict tube
    const tZ = (Math.random() - 0.5) * 30.0;
    posInside[i3] = tR * Math.cos(tA);
    posInside[i3 + 1] = tR * Math.sin(tA);
    posInside[i3 + 2] = tZ;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(posHero, 3));
  geometry.setAttribute('aPosHero', new THREE.BufferAttribute(posHero, 3));
  geometry.setAttribute('aPosConv', new THREE.BufferAttribute(posConvergence, 3));
  geometry.setAttribute('aPosIcosa', new THREE.BufferAttribute(posIcosa, 3));
  geometry.setAttribute('aPosClusters', new THREE.BufferAttribute(posClusters, 3));
  geometry.setAttribute('aPosPillars', new THREE.BufferAttribute(posPillars, 3));
  geometry.setAttribute('aPosSuper', new THREE.BufferAttribute(posSuperCore, 3));
  geometry.setAttribute('aPosInside', new THREE.BufferAttribute(posInside, 3));
  
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 }, // Value from 0.0 to 7.0 representing sections
      uMouse: { value: new THREE.Vector2() },
      uColorTheme: { value: 0.0 }, // 0 for dark bg visible particles, 1 for light bg (hide grey)
    },
    vertexShader: `
      uniform float uTime;
      uniform float uProgress;
      uniform vec2 uMouse;
      
      attribute vec3 aPosHero;
      attribute vec3 aPosConv;
      attribute vec3 aPosIcosa;
      attribute vec3 aPosClusters;
      attribute vec3 aPosPillars;
      attribute vec3 aPosSuper;
      attribute vec3 aPosInside;
      
      attribute vec3 aRandom;
      attribute vec3 color;
      
      varying vec3 vColor;

      void main() {
        vColor = color;
        
        vec3 pos = aPosHero;
        
        // Fluid noise using uTime and aRandom
        vec3 noise = vec3(
          sin(uTime * 0.5 + aRandom.x * 10.0),
          cos(uTime * 0.6 + aRandom.y * 10.0),
          sin(uTime * 0.7 + aRandom.z * 10.0)
        ) * 0.2;

        // Mouse displacement
        float distToMouse = length(pos.xy - uMouse);
        vec3 mouseDisplacement = vec3(0.0);
        if (distToMouse < 2.0 && uProgress < 1.0) { // Only do heavy mouse push in Hero
            mouseDisplacement = normalize(vec3(pos.xy - uMouse, 1.0)) * (2.0 - distToMouse) * 0.5;
        }

        // --- Morphing Logic using uProgress ---
        // uProgress smoothly interpolates 0.0 -> 7.0
        float s0 = clamp(1.0 - abs(uProgress - 0.0), 0.0, 1.0);
        float s1 = clamp(1.0 - abs(uProgress - 1.0), 0.0, 1.0);
        float s2 = clamp(1.0 - abs(uProgress - 2.0), 0.0, 1.0);
        float s3 = clamp(1.0 - abs(uProgress - 3.0), 0.0, 1.0);
        float s4 = clamp(1.0 - abs(uProgress - 4.0), 0.0, 1.0);
        float s5 = clamp(1.0 - abs(uProgress - 5.0), 0.0, 1.0);
        float s6 = clamp(1.0 - abs(uProgress - 6.0), 0.0, 1.0);

        vec3 pPillars = aPosPillars;
        if (s4 > 0.01) {
            float gRot = uTime * 0.225; // Speed increased by 50%
            // We rotate on two axes to make the orbital axes dynamically twist 
            mat2 rotXZ = mat2(cos(gRot), -sin(gRot), sin(gRot), cos(gRot));
            mat2 rotYZ = mat2(cos(gRot*0.5), -sin(gRot*0.5), sin(gRot*0.5), cos(gRot*0.5));
            pPillars.xz = rotXZ * pPillars.xz;
            pPillars.yz = rotYZ * pPillars.yz;
        }

        vec3 pInside = aPosInside;
        if (s6 > 0.01) {
             // Slowly spin the camera tunnel
             float tRot = uTime * 0.15; // Spin increased by 50%
             mat2 rotT = mat2(cos(tRot), -sin(tRot), sin(tRot), cos(tRot));
             pInside.xy = rotT * pInside.xy;
             // Gently fly forward through the Z-axis, wrapping around endlessly
             pInside.z = mod(pInside.z + uTime * 3.0 + 15.0, 30.0) - 15.0; // Z speed increased by 50%
        }

        pos = aPosHero * s0 +
              aPosConv * s1 +
              aPosIcosa * s2 +
              aPosClusters * s3 +
              pPillars * s4 +
              aPosSuper * s5 +
              pInside * s6;

        // Apply noise - more chaotic in Hero
        pos += noise * max(1.0 - uProgress*0.2, 0.1);
        pos += mouseDisplacement;

        // Convergence Orbiting
        if (s1 > 0.1) {
           float angle = uTime * (aRandom.y + 0.1) * 0.5;
           mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
           pos.xz = rot * pos.xz;
        }

        // Icosa/Super Rotation
        if (s2 > 0.1 || s5 > 0.1) {
            float rotTime = uTime * 0.1;
            mat2 rotRot = mat2(cos(rotTime), -sin(rotTime), sin(rotTime), cos(rotTime));
            pos.xz = rotRot * pos.xz;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // Point size
        float isRed = vColor.r > 0.8 ? 1.0 : 0.0; // Red particles have r=216/255 (0.84), Blue has it at 0.10
        gl_PointSize = (isRed > 0.5 ? 4.0 : 2.0) * (s5 > 0.5 ? 3.0 : 1.0);
        gl_PointSize *= (10.0 / -mvPosition.z);
    }
    `,
    fragmentShader: `
      uniform float uColorTheme;
      varying vec3 vColor;
      
      void main() {
        // Create soft circular point
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        float alpha = (0.5 - dist) * 2.0;
        float isRed = vColor.r > 0.8 ? 1.0 : 0.0;
        
        vec3 finalColor = vColor;
        
        // Dynamically boost blue presence over ivory/white backgrounds if needed, but it's naturally rich
        if(isRed < 0.5) {
             alpha *= 0.6; // Core blue pipeline
             finalColor = mix(vColor, vec3(0.01, 0.1, 0.8), uColorTheme * 0.4); // Darken slighty on white for richer contrast
        } else {
             alpha *= 0.9; // Red highlights are extremely prominent
        }

        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  return { particles, material };
}
