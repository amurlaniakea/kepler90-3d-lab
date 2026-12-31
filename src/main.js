// SPDX-License-Identifier: AGPL-3.0-or-later
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

import {
  SCALE_CONSTANTS,
  KEPLER_90_STAR,
  KEPLER_90_PLANETS,
  HABITABLE_ZONE,
  EARTH_REFERENCE
} from './data/kepler90Data.js';

class Kepler90Simulator {
  constructor() {
    // Estado de simulación
    this.isPlaying = true;
    this.simDays = 0;
    this.daysPerSecond = 5.0;
    this.planetScaleMultiplier = 1.0;
    this.cameraTargetId = 'star'; // 'star' o id de planeta ('b'..'h')
    this.selectedPlanetId = null;

    // Colecciones de objetos 3D y UI
    this.planetEntries = new Map();
    this.interactiveMeshes = [];
    this.orbitLines = [];
    this.labelElements = [];

    this.initScene();
    this.initPostProcessing();
    this.createStarfield();
    this.createStar();
    this.createHabitableZone();
    this.createEarthReferenceOrbit();
    this.createPlanets();
    this.bindUI();

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initScene() {
    this.container = document.getElementById('canvas-container');
    this.labelsContainer = document.getElementById('labels-container');

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x05060a, 0.00085);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      4000
    );
    this.camera.position.set(0, 135, 225);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 900;

    // Iluminación ambiental tenue para apreciar la cara nocturna de los planetas
    const ambientLight = new THREE.AmbientLight(0x26324d, 0.75);
    this.scene.add(ambientLight);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    // Efecto Bloom para el resplandor realista de la estrella Kepler-90
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.15, // intensidad
      0.55, // radio
      0.78  // umbral de luminancia
    );
    this.composer.addPass(this.bloomPass);
  }

  createStarfield() {
    const starCount = 3200;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const r = 800 + Math.random() * 1400;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const tint = 0.75 + Math.random() * 0.25;
      colors[i * 3] = tint;
      colors[i * 3 + 1] = tint * (0.92 + Math.random() * 0.08);
      colors[i * 3 + 2] = 1.0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 1.6,
      vertexColors: true,
      transparent: true,
      opacity: 0.85
    });

    const stars = new THREE.Points(geometry, material);
    this.scene.add(stars);
  }

  createStar() {
    const starGeo = new THREE.SphereGeometry(SCALE_CONSTANTS.STAR_VISUAL_RADIUS, 48, 48);
    // MeshBasicMaterial con color HDR (> 1.0) dispara el UnrealBloomPass
    const starMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(KEPLER_90_STAR.colorHex).multiplyScalar(1.6)
    });
    this.starMesh = new THREE.Mesh(starGeo, starMat);
    this.starMesh.userData = { id: 'star' };
    this.scene.add(this.starMesh);

    // Corona volumétrica suave (sprite radial generado por Canvas 2D)
    const coronaTex = this.generateRadialGlowTexture('#fff2cc', '#ffaa33');
    const spriteMat = new THREE.SpriteMaterial({
      map: coronaTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.75
    });
    const coronaSprite = new THREE.Sprite(spriteMat);
    coronaSprite.scale.set(28, 28, 1);
    this.starMesh.add(coronaSprite);

    // Luz puntual física que ilumina los planetas desde el centro
    const starLight = new THREE.PointLight(KEPLER_90_STAR.colorHex, 3.2, 0, 0.25);
    this.scene.add(starLight);
  }

  generateRadialGlowTexture(innerColor, outerColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, outerColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }

  createHabitableZone() {
    const innerR = HABITABLE_ZONE.innerAU * SCALE_CONSTANTS.AU_TO_SCENE;
    const outerR = HABITABLE_ZONE.outerAU * SCALE_CONSTANTS.AU_TO_SCENE;

    const ringGeo = new THREE.RingGeometry(innerR, outerR, 128);
    ringGeo.rotateX(-Math.PI / 2);

    const ringMat = new THREE.MeshBasicMaterial({
      color: HABITABLE_ZONE.colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: HABITABLE_ZONE.opacity,
      depthWrite: false
    });

    this.habitableZoneMesh = new THREE.Mesh(ringGeo, ringMat);
    this.habitableZoneMesh.position.y = -0.08;
    this.scene.add(this.habitableZoneMesh);
  }

  createEarthReferenceOrbit() {
    const radius = EARTH_REFERENCE.semiMajorAxisAU * SCALE_CONSTANTS.AU_TO_SCENE;
    const segments = 160;
    const points = [];

    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineDashedMaterial({
      color: EARTH_REFERENCE.colorHex,
      dashSize: 2.5,
      gapSize: 2.0,
      transparent: true,
      opacity: 0.65
    });

    this.earthOrbitLine = new THREE.Line(geometry, material);
    this.earthOrbitLine.computeLineDistances();
    this.scene.add(this.earthOrbitLine);

    // Etiqueta HTML para la órbita de referencia de la Tierra
    const label = document.createElement('div');
    label.className = 'planet-label earth-ref';
    label.textContent = EARTH_REFERENCE.name;
    this.labelsContainer.appendChild(label);
    this.earthLabel = {
      element: label,
      anchor: new THREE.Vector3(radius, 0, 0)
    };
  }

  /**
   * Calcula un radio visual equilibrado para que las supertierras (~1.2 R⊕)
   * y los gigantes (~11.3 R⊕) coexistan de forma clara en pantalla.
   */
  computeVisualRadius(radiusEarth) {
    const compressed = Math.pow(radiusEarth, 0.68) * SCALE_CONSTANTS.BASE_EARTH_RADIUS;
    return compressed * this.planetScaleMultiplier;
  }

  createPlanets() {
    const targetGrid = document.getElementById('camera-targets');

    KEPLER_90_PLANETS.forEach((planet) => {
      const a = planet.semiMajorAxisAU * SCALE_CONSTANTS.AU_TO_SCENE;
      const b = a * Math.sqrt(1 - planet.eccentricity ** 2);
      const incRad = THREE.MathUtils.degToRad(planet.inclinationDeg);

      // Grupo orbital inclinado
      const orbitGroup = new THREE.Group();
      orbitGroup.rotation.z = incRad;
      this.scene.add(orbitGroup);

      // Línea de trayectoria orbital
      const orbitPoints = [];
      const segments = 140;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        orbitPoints.push(new THREE.Vector3(Math.cos(theta) * a, 0, Math.sin(theta) * b));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      const orbitMat = new THREE.LineBasicMaterial({
        color: planet.colorHex,
        transparent: true,
        opacity: 0.36
      });
      const orbitLine = new THREE.Line(orbitGeo, orbitMat);
      orbitGroup.add(orbitLine);
      this.orbitLines.push(orbitLine);

      // Malla esférica del planeta con textura procedural de bandas
      const visualR = this.computeVisualRadius(planet.radiusEarth);
      const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
      const planetTex = this.generatePlanetTexture(planet);
      const sphereMat = new THREE.MeshStandardMaterial({
        map: planetTex,
        roughness: planet.radiusEarth > 2.5 ? 0.55 : 0.85,
        metalness: 0.08
      });

      const mesh = new THREE.Mesh(sphereGeo, sphereMat);
      mesh.scale.setScalar(visualR);
      mesh.userData = { planetId: planet.id };
      orbitGroup.add(mesh);
      this.interactiveMeshes.push(mesh);

      // Anillos decorativos opcionales para Kepler-90 g (tipo Saturno)
      if (planet.hasRings) {
        const ringGeo = new THREE.RingGeometry(1.35, 2.15, 64);
        ringGeo.rotateX(-Math.PI / 2.3);
        const ringMat = new THREE.MeshBasicMaterial({
          color: planet.atmosphereHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        mesh.add(ringMesh);
      }

      // Etiqueta HTML flotante
      const labelEl = document.createElement('div');
      labelEl.className = 'planet-label';
      labelEl.textContent = `90 ${planet.shortName}`;
      labelEl.style.borderLeft = `3px solid #${planet.colorHex.toString(16).padStart(6, '0')}`;
      labelEl.addEventListener('click', () => {
        this.selectPlanet(planet.id);
        this.setCameraTarget(planet.id);
      });
      this.labelsContainer.appendChild(labelEl);
      this.labelElements.push({ element: labelEl, mesh, planet });

      // Botón rápido en el panel de cámara
      const camBtn = document.createElement('button');
      camBtn.className = 'target-btn';
      camBtn.dataset.target = planet.id;
      camBtn.textContent = `90 ${planet.shortName}`;
      camBtn.addEventListener('click', () => {
        this.setCameraTarget(planet.id);
        this.selectPlanet(planet.id);
      });
      targetGrid.appendChild(camBtn);

      this.planetEntries.set(planet.id, {
        data: planet,
        mesh,
        orbitLine,
        a,
        b
      });
    });
  }

  generatePlanetTexture(planet) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const baseColor = `#${planet.colorHex.toString(16).padStart(6, '0')}`;
    const secColor = `#${planet.atmosphereHex.toString(16).padStart(6, '0')}`;

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 128);

    if (planet.radiusEarth > 2.2) {
      // Bandas atmosféricas para minineptunos y gigantes gaseosos
      for (let y = 0; y < 128; y += 8) {
        ctx.fillStyle = y % 16 === 0 ? secColor : baseColor;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(0, y, 256, 4 + Math.sin(y) * 2);
      }
    } else {
      // Cráteres/rugosidad sutil para supertierras rocosas
      ctx.fillStyle = '#000000';
      for (let i = 0; i < 45; i++) {
        ctx.globalAlpha = 0.12;
        ctx.beginPath();
        ctx.arc(Math.random() * 256, Math.random() * 128, 2 + Math.random() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    return texture;
  }

  bindUI() {
    // Play / Pausa
    const playPauseBtn = document.getElementById('btn-play-pause');
    playPauseBtn.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      playPauseBtn.textContent = this.isPlaying ? '⏸ Pausar' : '▶ Reanudar';
    });

    // Reinicio
    document.getElementById('btn-reset').addEventListener('click', () => {
      this.simDays = 0;
      this.setCameraTarget('star');
      this.camera.position.set(0, 135, 225);
    });

    // Slider de velocidad
    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');
    speedSlider.addEventListener('input', (e) => {
      this.daysPerSecond = parseFloat(e.target.value);
      speedValue.textContent = `${this.daysPerSecond.toFixed(1)} días/s`;
    });

    // Slider de escala planetaria
    const scaleSlider = document.getElementById('scale-slider');
    const scaleValue = document.getElementById('scale-value');
    scaleSlider.addEventListener('input', (e) => {
      this.planetScaleMultiplier = parseFloat(e.target.value);
      scaleValue.textContent = `${this.planetScaleMultiplier.toFixed(1)}x`;
      this.planetEntries.forEach(({ data, mesh }) => {
        mesh.scale.setScalar(this.computeVisualRadius(data.radiusEarth));
      });
    });

    // Botón cámara estrella
    document.querySelector('[data-target="star"]').addEventListener('click', () => {
      this.setCameraTarget('star');
    });

    // Toggles de capas visuales
    document.getElementById('toggle-orbits').addEventListener('change', (e) => {
      this.orbitLines.forEach((line) => (line.visible = e.target.checked));
    });

    document.getElementById('toggle-labels').addEventListener('change', (e) => {
      this.labelsContainer.style.display = e.target.checked ? 'block' : 'none';
    });

    document.getElementById('toggle-hz').addEventListener('change', (e) => {
      this.habitableZoneMesh.visible = e.target.checked;
    });

    document.getElementById('toggle-earth').addEventListener('change', (e) => {
      this.earthOrbitLine.visible = e.target.checked;
      this.earthLabel.element.style.display = e.target.checked ? 'block' : 'none';
    });

    // Cerrar ficha planetaria
    document.getElementById('close-info').addEventListener('click', () => {
      document.getElementById('info-card').classList.add('hidden');
      this.selectedPlanetId = null;
    });

    // Selección por clic (Raycasting) en el canvas 3D
    this.renderer.domElement.addEventListener('pointerdown', (event) => {
      this.pointerDownPos = { x: event.clientX, y: event.clientY };
    });

    this.renderer.domElement.addEventListener('pointerup', (event) => {
      if (!this.pointerDownPos) return;
      const dist = Math.hypot(
        event.clientX - this.pointerDownPos.x,
        event.clientY - this.pointerDownPos.y
      );
      // Solo disparar selección si fue un clic limpio y no un arrastre orbital
      if (dist < 5) {
        this.handleCanvasClick(event);
      }
    });
  }

  handleCanvasClick(event) {
    this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersects = this.raycaster.intersectObjects(this.interactiveMeshes, false);

    if (intersects.length > 0) {
      const planetId = intersects[0].object.userData.planetId;
      if (planetId) {
        this.selectPlanet(planetId);
        this.setCameraTarget(planetId);
      }
    }
  }

  setCameraTarget(targetId) {
    this.cameraTargetId = targetId;
    document.querySelectorAll('.target-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === targetId);
    });

    if (targetId === 'star') {
      this.controls.target.set(0, 0, 0);
    }
  }

  selectPlanet(planetId) {
    const entry = this.planetEntries.get(planetId);
    if (!entry) return;

    this.selectedPlanetId = planetId;
    const p = entry.data;
    const radiusJupiter = (p.radiusEarth / 11.209).toFixed(2);
    const tempCelsius = Math.round(p.eqTempK - 273.15);

    const hexColor = `#${p.colorHex.toString(16).padStart(6, '0')}`;
    const dot = document.getElementById('card-color-dot');
    dot.style.backgroundColor = hexColor;
    dot.style.color = hexColor;

    document.getElementById('card-name').textContent = p.name;
    document.getElementById('card-type').textContent = p.type;
    document.getElementById('card-sma').textContent = `${p.semiMajorAxisAU.toFixed(3)} UA`;
    document.getElementById('card-period').textContent = `${p.periodDays.toFixed(2)} días`;
    document.getElementById('card-radius').textContent = `${p.radiusEarth} R⊕ / ${radiusJupiter} R♃`;
    document.getElementById('card-mass').textContent = p.massEarthEst;
    document.getElementById('card-temp').textContent = `${p.eqTempK} K (${tempCelsius} °C)`;
    document.getElementById('card-year').textContent = p.discoveryYear;
    document.getElementById('card-desc').textContent = p.description;

    document.getElementById('info-card').classList.remove('hidden');
  }

  updateOrbits(dt) {
    if (this.isPlaying) {
      this.simDays += dt * this.daysPerSecond;
      document.getElementById('sim-days').textContent = `${this.simDays.toFixed(2)} días`;
    }

    this.planetEntries.forEach(({ data, mesh, a, b }) => {
      // Anomalía media M = n * t + M0
      const angularVelocity = (Math.PI * 2) / data.periodDays;
      const angle = data.initialPhaseRad + this.simDays * angularVelocity;

      mesh.position.set(Math.cos(angle) * a, 0, Math.sin(angle) * b);
      mesh.rotation.y += dt * 0.8;
    });

    // Seguimiento dinámico de cámara si hay un planeta seleccionado
    if (this.cameraTargetId !== 'star') {
      const targetEntry = this.planetEntries.get(this.cameraTargetId);
      if (targetEntry) {
        const worldPos = new THREE.Vector3();
        targetEntry.mesh.getWorldPosition(worldPos);

        const delta = worldPos.clone().sub(this.controls.target);
        this.controls.target.copy(worldPos);
        this.camera.position.add(delta);
      }
    }
  }

  updateLabels() {
    const halfW = window.innerWidth / 2;
    const halfH = window.innerHeight / 2;
    const tempVec = new THREE.Vector3();

    this.labelElements.forEach(({ element, mesh }) => {
      mesh.getWorldPosition(tempVec);
      tempVec.project(this.camera);

      // Ocultar si está detrás de la cámara
      if (tempVec.z > 1) {
        element.style.display = 'none';
        return;
      }

      const x = tempVec.x * halfW + halfW;
      const y = -tempVec.y * halfH + halfH;
      element.style.display = 'block';
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
    });

    // Proyectar etiqueta de la órbita de referencia de la Tierra (1 UA)
    if (this.earthOrbitLine.visible) {
      tempVec.copy(this.earthLabel.anchor).project(this.camera);
      if (tempVec.z <= 1) {
        this.earthLabel.element.style.display = 'block';
        this.earthLabel.element.style.left = `${tempVec.x * halfW + halfW}px`;
        this.earthLabel.element.style.top = `${-tempVec.y * halfH + halfH}px`;
      } else {
        this.earthLabel.element.style.display = 'none';
      }
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.composer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.1);

    this.updateOrbits(dt);
    this.controls.update();
    this.updateLabels();
    this.composer.render();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Kepler90Simulator();
});
