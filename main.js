import * as THREE from 'three';
import { Bus } from './bus.js';
import { Controls } from './controls.js';
import { Environment } from './environment.js';

let scene, camera, renderer;
let bus, environment, controls;
let clock;

function init() {
    // 1. Get container and setup WebGL Renderer
    const container = document.getElementById('canvas-container');
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Enable shadows for premium lighting visuals
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 2. Setup Scene & Clock
    scene = new THREE.Scene();
    clock = new THREE.Clock();

    // 3. Setup Camera (Chase position: behind and looking down at the bus)
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 6, 16);

    // 4. Instantiate Bus Physics & Controls
    bus = new Bus(scene);
    controls = new Controls();

    // Enable cast/receive shadows on all parts of the bus group
    bus.mesh.traverse(child => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    // 5. Instantiate Environmental Scenery (lights, sky, road scrolling, trees)
    environment = new Environment(scene);

    // 6. Bind Resize Events
    window.addEventListener('resize', onWindowResize);

    // 7. Start Rendering Loop
    animate();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    // Get time interval elapsed since last frame
    let dt = clock.getDelta();
    if (dt > 0.1) dt = 0.1; // Cap to prevent massive jumps when screen lags

    // Update Bus Physics using controls
    bus.update(dt, controls);

    // Update Environment scrolling blocks relative to driving Z position
    environment.update(bus.position.z);

    // Camera Mode Switching
    if (controls.cameraView === 'chase') {
        // Chase view: follow from behind
        camera.position.x = bus.position.x;
        camera.position.y = bus.position.y + 6.0;
        camera.position.z = bus.position.z + 16.0;
        camera.lookAt(bus.position.x, bus.position.y + 1.0, bus.position.z);
    } else {
        // Cockpit view: looking forward from driver's seat
        const seatX = bus.position.x - 0.8;
        const seatY = bus.position.y + 1.6;
        const seatZ = bus.position.z - 4.3;
        
        camera.position.set(seatX, seatY, seatZ);
        camera.lookAt(seatX, seatY - 0.2, seatZ - 20.0);
    }

    // Update HUD overlay dashboard
    document.getElementById('hud-speed').textContent = Math.round(Math.abs(bus.speed) * 3.6);
    document.getElementById('hud-gear').textContent = controls.gear;
    document.getElementById('hud-camera').textContent = controls.cameraView.toUpperCase();

    renderer.render(scene, camera);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', init);
