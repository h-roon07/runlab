
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// Create the world
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Create the camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

camera.position.set(0, 1.7, 8);
camera.rotation.order = 'YXZ';

// Create the renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
document.body.appendChild(renderer.domElement);

// Lighting
const ambient = new THREE.HemisphereLight(
    0xffffff, 0x777777, 2
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(10, 20, 10);
scene.add(sun);

// Ground
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({
        color: 0x777777
    })
);

ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Grid
const grid = new THREE.GridHelper(100, 100);
grid.position.y = 0.01;
scene.add(grid);

// Test objects
function createBox(x, z, width, height, depth, color) {
    const box = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        new THREE.MeshStandardMaterial({ color })
    );

    box.position.set(x, height / 2, z);
    scene.add(box);
}

createBox(0, -5, 2, 2, 2, 0xcc4444);
createBox(-5, -8, 2, 3, 2, 0x4488cc);
createBox(5, -8, 2, 3, 2, 0x44aa66);

createBox(-10, -5, 1, 4, 20, 0xaaaaaa);
createBox(10, -5, 1, 4, 20, 0xaaaaaa);
createBox(0, -15, 20, 4, 1, 0xaaaaaa);

// Keyboard controls
const keys = {};

window.addEventListener('keydown', (event) => {
    keys[event.code] = true;
});

window.addEventListener('keyup', (event) => {
    keys[event.code] = false;
});

window.addEventListener('blur', () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
});


// Mouse controls
let yaw = 0;
let pitch = 0;
let shots = 0;

const sensitivity = 0.002;
const hud = document.getElementById('hud');

// Register clicks independently
renderer.domElement.addEventListener('pointerdown', (event) => {
    if (event.button === 0) {
        shots++;
    }
});

// Attempt mouse capture
renderer.domElement.addEventListener('click', async () => {
    if (!document.pointerLockElement) {
        try {
            await renderer.domElement.requestPointerLock();
        } catch (error) {
            console.log('Pointer lock unavailable');
        }
    }
});

// Camera rotation
document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') {
        return;
    }

    yaw -= event.movementX * sensitivity;
    pitch -= event.movementY * sensitivity;

    pitch = Math.max(
        -Math.PI / 2,
        Math.min(Math.PI / 2, pitch)
    );

    camera.rotation.set(pitch, yaw, 0);
});

// Movement
const clock = new THREE.Clock();

function updateMovement(delta) {
    const speed = keys.ShiftLeft ? 8 : 4;

    const forward = new THREE.Vector3(
        -Math.sin(yaw), 0, -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
        Math.cos(yaw), 0, -Math.sin(yaw)
    );

    const direction = new THREE.Vector3();

    if (keys.KeyW) direction.add(forward);
    if (keys.KeyS) direction.sub(forward);
    if (keys.KeyD) direction.add(right);
    if (keys.KeyA) direction.sub(right);

    if (direction.lengthSq() > 0) {
        direction.normalize();
        camera.position.addScaledVector(
            direction, speed * delta
        );
    }
}

// Game loop
function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    updateMovement(delta);

    const locked =
        document.pointerLockElement === renderer.domElement;

    hud.innerHTML =
        'RunLab - Technical Test<br>' +
        'Mouse locked: ' + (locked ? 'YES' : 'NO') +
        '<br>Clicks: ' + shots +
        '<br>WASD to move | Shift to sprint' +
        '<br>Click to capture mouse';

    renderer.render(scene, camera);
}

animate();

// Handle screen resizing
window.addEventListener('resize', () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
