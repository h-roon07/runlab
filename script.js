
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


// Test objects and colliders
const colliders = [];

function createBox(x, z, width, height, depth, color) {
    const box = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        new THREE.MeshStandardMaterial({ color })
    );

    box.position.set(x, height / 2, z);

    // Identify colored boxes as targets
    box.userData.isTarget = color !== 0xaaaaaa;

    scene.add(box);

    box.updateMatrixWorld(true);

    colliders.push({
        mesh: box,
        bounds: new THREE.Box3().setFromObject(box)
    });
}

createBox(0, -5, 2, 2, 2, 0xcc4444);
createBox(-5, -8, 2, 3, 2, 0x4488cc);
createBox(5, -8, 2, 3, 2, 0x44aa66);

createBox(-10, -5, 1, 4, 20, 0xaaaaaa);
createBox(10, -5, 1, 4, 20, 0xaaaaaa);
createBox(0, -15, 20, 4, 1, 0xaaaaaa);


// Player character
const player = new THREE.Group();
player.position.set(0, 0, 8);
scene.add(player);

function bodyPart(w, h, d, x, y, z, color) {
    const part = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color })
    );

    part.position.set(x, y, z);
    player.add(part);
}

// Head
bodyPart(0.24, 0.28, 0.24,
    0, 1.65, 0, 0xc49a80);

// Torso
bodyPart(0.45, 0.55, 0.25,
    0, 1.23, 0, 0x252525);

// Arms
bodyPart(0.14, 0.55, 0.15,
    -0.30, 1.20, 0, 0x252525);

bodyPart(0.14, 0.55, 0.15,
    0.30, 1.20, 0, 0x252525);

// Legs
bodyPart(0.19, 0.90, 0.20,
    -0.12, 0.45, 0, 0x333333);

bodyPart(0.19, 0.90, 0.20,
    0.12, 0.45, 0, 0x333333);

// Weapon model
const weapon = new THREE.Group();
player.add(weapon);

function weaponPart(w, h, d, x, y, z, color) {
    const part = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color })
    );

    part.position.set(x, y, z);
    weapon.add(part);

    return part;
}

// Main body
weaponPart(
    0.09, 0.13, 0.40,
    0, 0, 0, 0x222222
);

// Barrel
weaponPart(
    0.045, 0.045, 0.38,
    0, 0.025, -0.36, 0x333333
);

// Stock
weaponPart(
    0.075, 0.10, 0.24,
    0, 0, 0.30, 0x222222
);

// Magazine
weaponPart(
    0.065, 0.19, 0.10,
    0, -0.13, -0.04, 0x444444
);

// Grip
weaponPart(
    0.055, 0.12, 0.07,
    0, -0.10, 0.13, 0x222222
);

// Weapon position relative to player
weapon.position.set(0.29, 1.35, -0.30);

// Muzzle position for future firing effects
const muzzle = new THREE.Object3D();
muzzle.position.set(0, 0.025, -0.55);
weapon.add(muzzle);

// Muzzle flash
const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({
        color: 0xffcc33
    })
);

muzzle.add(muzzleFlash);
muzzleFlash.visible = false;

const muzzleLight = new THREE.PointLight(
    0xffaa33, 3, 3
);

muzzle.add(muzzleLight);
muzzleLight.visible = false;

let flashTimer = 0;

function showMuzzleFlash() {
    muzzleFlash.visible = true;
    muzzleLight.visible = true;
    flashTimer = 0.045;
}

function updateMuzzleFlash(delta) {
    flashTimer = Math.max(0, flashTimer - delta);

    muzzleFlash.visible = flashTimer > 0;
    muzzleLight.visible = flashTimer > 0;
}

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

// Shooting system
const shootingRay = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);

let totalHits = 0;
const hitMarkers = [];

// Weapon settings
const weaponSettings = {
    name: 'Test Rifle',
    magazineSize: 30,
    fireRate: 600,
    reloadTime: 2.0,
    automatic: true
};

// Weapon state
let ammo = weaponSettings.magazineSize;
let reserveAmmo = 270;

let reloading = false;
let reloadTimer = 0;

let firing = false;
let fireCooldown = 0;

// Bullet tracers
const tracers = [];

function createTracer(start, end) {
    const geometry = new THREE.BufferGeometry()
        .setFromPoints([start, end]);

    const material = new THREE.LineBasicMaterial({
        color: 0xffdd66,
        transparent: true,
        opacity: 0.85
    });

    const tracer = new THREE.Line(
        geometry, material
    );

    scene.add(tracer);

    tracers.push({
        mesh: tracer,
        life: 0.07
    });
}

function updateTracers(delta) {
    for (let i = tracers.length - 1; i >= 0; i--) {
        const tracer = tracers[i];

        tracer.life -= delta;

        if (tracer.life <= 0) {
            scene.remove(tracer.mesh);

            tracer.mesh.geometry.dispose();
            tracer.mesh.material.dispose();

            tracers.splice(i, 1);
        }
    }
}

function shoot() {
    // Prevent invalid shots
    if (reloading || ammo <= 0 || fireCooldown > 0) {
        return;
    }

    ammo--;
    shots++;

    fireCooldown = 60 / weaponSettings.fireRate;

    showMuzzleFlash();

    // Update world positions
    camera.updateMatrixWorld(true);
    player.updateMatrixWorld(true);

    // Shoot from center of screen
    shootingRay.setFromCamera(screenCenter, camera);
    shootingRay.far = 200;

    const hits = shootingRay.intersectObjects([
        ground,
        ...colliders.map(c => c.mesh)
    ]);

    // Default endpoint if nothing is hit
    let endPoint = shootingRay.ray.at(
        200,
        new THREE.Vector3()
    );

    if (hits.length > 0) {
        const hit = hits[0];

        endPoint = hit.point.clone();

        // Only count actual targets
        if (hit.object.userData.isTarget) {
            totalHits++;
        }

        createHitMarker(hit.point);
    }

    // Get muzzle position in the world
    const muzzlePosition = new THREE.Vector3();
    muzzle.getWorldPosition(muzzlePosition);

    // Create bullet tracer
    createTracer(muzzlePosition, endPoint);
}

// Create visible bullet impact
function createHitMarker(position) {
    const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 8),
        new THREE.MeshBasicMaterial({
            color: 0xffdd00
        })
    );

    marker.position.copy(position);
    scene.add(marker);

    hitMarkers.push(marker);

    // Limit number of visible impacts
    if (hitMarkers.length > 100) {
        const oldest = hitMarkers.shift();

        scene.remove(oldest);
        oldest.geometry.dispose();
        oldest.material.dispose();
    }
}

// Reloading
function startReload() {
    if (reloading) return;
    if (ammo === weaponSettings.magazineSize) return;
    if (reserveAmmo <= 0) return;

    reloading = true;
    reloadTimer = weaponSettings.reloadTime;
}

function updateReload(delta) {
    if (!reloading) return;

    reloadTimer -= delta;

    if (reloadTimer <= 0) {
        const needed =
            weaponSettings.magazineSize - ammo;

        const amount = Math.min(
            needed, reserveAmmo
        );

        ammo += amount;
        reserveAmmo -= amount;

        reloading = false;
        reloadTimer = 0;
    }
}

// Reload with R
window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyR' && !event.repeat) {
        startReload();
    }
});

// Shooting controls
renderer.domElement.addEventListener('mousedown', (event) => {
    if (event.button === 0) {
        firing = true;
        shoot();
    }
});

window.addEventListener('mouseup', (event) => {
    if (event.button === 0) {
        firing = false;
    }
});

window.addEventListener('blur', () => {
    firing = false;
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        firing = false;
    }
});

// Update weapon system
function updateWeapon(delta) {
    fireCooldown = Math.max(
        0, fireCooldown - delta
    );

    updateReload(delta);
    updateMuzzleFlash(delta);
    updateTracers(delta);

    if (firing && weaponSettings.automatic) {
        shoot();
    }
}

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

// Player collision detection
const playerRadius = 0.38;
const playerHeight = 1.8;

function canMoveTo(x, z) {
    const bounds = new THREE.Box3(
        new THREE.Vector3(
            x - playerRadius,
            player.position.y + 0.01,
            z - playerRadius
        ),
        new THREE.Vector3(
            x + playerRadius,
            player.position.y + playerHeight,
            z + playerRadius
        )
    );

    // Map boundaries
    if (Math.abs(x) > 49 || Math.abs(z) > 49) {
        return false;
    }

    // Check solid objects
    for (const collider of colliders) {
        if (bounds.intersectsBox(collider.bounds)) {
            return false;
        }
    }

    return true;
}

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

        const dx = direction.x * speed * delta;
        const dz = direction.z * speed * delta;

        // Check X movement
        if (canMoveTo(
            player.position.x + dx,
            player.position.z
        )) {
            player.position.x += dx;
        }

        // Check Z movement
        if (canMoveTo(
            player.position.x,
            player.position.z + dz
        )) {
            player.position.z += dz;
        }
    }
}


// Player physics
let verticalVelocity = 0;
let grounded = true;

const gravity = 20;
const jumpSpeed = 6;

// Jump controls
window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault();

        if (grounded && !event.repeat) {
            verticalVelocity = jumpSpeed;
            grounded = false;
        }
    }
});

// Gravity and ground detection
function updatePhysics(delta) {
    if (!grounded) {
        verticalVelocity -= gravity * delta;
    }

    player.position.y += verticalVelocity * delta;

    if (player.position.y <= 0) {
        player.position.y = 0;
        verticalVelocity = 0;
        grounded = true;
    }
}

// Third-person camera settings
let aiming = false;


const normalCamera = {
    distance: 2.5,
    shoulder: 0.55,
    height: 1.65,
    fov: 65
};

const aimCamera = {
    distance: 1.5,
    shoulder: 0.43,
    height: 1.65,
    fov: 50
};

// Right-click to aim
window.addEventListener('mousedown', (event) => {
    if (event.button === 2) {
        aiming = true;
    }
});

window.addEventListener('mouseup', (event) => {
    if (event.button === 2) {
        aiming = false;
    }
});

window.addEventListener('contextmenu', (event) => {
    event.preventDefault();
});

window.addEventListener('blur', () => {
    aiming = false;
});

// Alternative aiming key for iPad testing
window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyQ' && !event.repeat) {
        aiming = !aiming;
    }
});

// Camera transition
let cameraDistance = normalCamera.distance;
let cameraShoulder = normalCamera.shoulder;
let cameraHeight = normalCamera.height;

function updateCamera(delta) {
    const settings = aiming
        ? aimCamera
        : normalCamera;

    const smooth = 1 - Math.exp(-15 * delta);

    cameraDistance = THREE.MathUtils.lerp(
        cameraDistance, settings.distance, smooth
    );

    cameraShoulder = THREE.MathUtils.lerp(
        cameraShoulder, settings.shoulder, smooth
    );

    cameraHeight = THREE.MathUtils.lerp(
        cameraHeight, settings.height, smooth
    );

    camera.fov = THREE.MathUtils.lerp(
        camera.fov, settings.fov, smooth
    );

    camera.updateProjectionMatrix();

    player.rotation.y = yaw;
    
    // Weapon follows vertical aim
    weapon.rotation.x = pitch;

    const offset = new THREE.Vector3(
        cameraShoulder, 0, cameraDistance
    );

    const rotation = new THREE.Euler(
        pitch, yaw, 0, 'YXZ'
    );

    offset.applyEuler(rotation);

    // Camera pivot
    const pivot = player.position.clone();
    pivot.y += cameraHeight;

    // Check for walls behind the player
    const rayDirection = offset.clone().normalize();
    const raycaster = new THREE.Raycaster(
        pivot,
        rayDirection,
        0,
        offset.length()
    );

    const hits = raycaster.intersectObjects([
        ground,
        ...colliders.map(c => c.mesh)
    ]);

    // Bring camera closer if obstructed
    if (hits.length > 0) {
        offset.setLength(
            Math.max(0.05, hits[0].distance - 0.2)
        );
    }

    camera.position.copy(pivot);
    camera.position.add(offset);

    camera.rotation.set(pitch, yaw, 0);
}

// Game loop
function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    updateMovement(delta);
    updatePhysics(delta);
    updateCamera(delta);
    updateWeapon(delta);

    const locked =
        document.pointerLockElement === renderer.domElement;

    hud.innerHTML =
        'RunLab - Weapon Test<br>' +
        'Weapon: ' + weaponSettings.name +
        '<br>Ammo: ' + ammo + ' / ' + reserveAmmo +
        '<br>Status: ' +
            (reloading
                ? 'Reloading (' + reloadTimer.toFixed(1) + 's)'
                : ammo === 0
                    ? 'EMPTY - Press R'
                    : 'Ready') +
        '<br>Shots fired: ' + shots +
        '<br>Hits: ' + totalHits +
        '<br>Accuracy: ' +
            (shots > 0
                ? (totalHits / shots * 100).toFixed(1)
                : '0.0') + '%' +
        '<br>Mouse locked: ' + (locked ? 'YES' : 'NO') +
        '<br>WASD | Shift | Space | Q | R';

    renderer.render(scene, camera);
}

animate();

// Prevent right-click menu
window.addEventListener('contextmenu', (event) => {
    event.preventDefault();
});

// Reset aiming when leaving window
window.addEventListener('blur', () => {
    aiming = false;
});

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

