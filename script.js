
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

window.addEventListener('error', event => {
    const errorBox = document.createElement('div');

    Object.assign(errorBox.style, {
        position: 'fixed',
        top: '10px',
        left: '10px',
        right: '10px',
        background: '#990000',
        color: 'white',
        padding: '15px',
        zIndex: '99999',
        fontSize: '16px'
    });

    errorBox.textContent =
        event.message + ' | Line: ' + event.lineno;

    document.body.appendChild(errorBox);
});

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
    box.userData.health = 100;
    box.userData.maxHealth = 100;
    box.userData.active = true;
    box.userData.respawnTimer = 0;
    box.userData.originalColor = color;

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

// Movement testing platforms
createBox(-4, 3, 2, 0.35, 2, 0xaaaaaa);
createBox(-4, 0, 2, 0.65, 2, 0xaaaaaa);
createBox(-4, -3, 2, 0.85, 2, 0xaaaaaa);

createBox(4, 3, 3, 0.50, 3, 0xaaaaaa);


// Player character
const player = new THREE.Group();
player.position.set(0, 0, 8);
scene.add(player);

// Separate visual model from player physics
const playerModel = new THREE.Group();

player.add(playerModel);

function bodyPart(w, h, d, x, y, z, color) {
    const part = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color })
    );

    part.position.set(x, y, z);
    playerModel.add(part);

    return part;
}

// Head
const head = bodyPart(
    0.24, 0.28, 0.24,
    0, 1.65, 0, 0xc49a80
);

// Torso
const torso = bodyPart(
    0.45, 0.55, 0.25,
    0, 1.23, 0, 0x252525
);

// Arms
const leftArm = bodyPart(
    0.14, 0.55, 0.15,
    -0.30, 1.20, 0, 0x252525
);

const rightArm = bodyPart(
    0.14, 0.55, 0.15,
    0.30, 1.20, 0, 0x252525
);

// Legs
const leftLeg = bodyPart(
    0.19, 0.90, 0.20,
    -0.12, 0.45, 0, 0x333333
);

const rightLeg = bodyPart(
    0.19, 0.90, 0.20,
    0.12, 0.45, 0, 0x333333
);

// Weapon model
const weapon = new THREE.Group();
playerModel.add(weapon);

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
    if (!isPlaying()) return;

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

// Game state management
let gameState = 'menu';

let selectedTrainingMode = 0;
let selectedCombatMode = false;

const mainMenu =
    document.getElementById('mainMenu');

const pauseMenu =
    document.getElementById('pauseMenu');

const crosshair =
    document.getElementById('crosshair');

const pauseButton =
    document.getElementById('pauseButton');

function isPlaying() {
    return gameState === 'playing';
}

// Gameplay HUD
const inventoryBar =
    document.getElementById('inventoryBar');

const healthFill =
    document.getElementById('healthFill');

const playerStatus =
    document.getElementById('playerStatus');

const debugHud =
    document.getElementById('debugHud');

let showDebugHud = false;

const inventorySlots = [];

// Shooting system
const shootingRay = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);

let totalHits = 0;
let kills = 0;
let unlimitedAmmo = false;
let hitmarkerTimer = 0;

const weaponDamage = [25, 20, 35];
const hitMarkers = [];

// Weapon configurations
const weapons = [
    {
        name: 'Test Rifle',
        magazineSize: 30,
        reserve: 270,
        fireRate: 600,
        reloadTime: 2.0,
        automatic: true,
        recoilVertical: 0.012,
        recoilHorizontal: 0.004,
        hipSpread: 0.035,
        aimSpread: 0.005,
        pattern: [0, 0.3, -0.2, 0.5, -0.4, 0.2]
    },
    {
        name: 'Test SMG',
        magazineSize: 25,
        reserve: 225,
        fireRate: 850,
        reloadTime: 1.7,
        automatic: true,
        recoilVertical: 0.008,
        recoilHorizontal: 0.006,
        hipSpread: 0.025,
        aimSpread: 0.008,
        pattern: [0, -0.3, 0.5, -0.5, 0.2]
    },
    {
        name: 'Test Pistol',
        magazineSize: 12,
        reserve: 108,
        fireRate: 350,
        reloadTime: 1.4,
        automatic: false,
        recoilVertical: 0.018,
        recoilHorizontal: 0.003,
        hipSpread: 0.030,
        aimSpread: 0.004,
        pattern: [0, 0.2, -0.2]
    }
];

let currentWeapon = 0;
let weaponSettings = weapons[currentWeapon];

const weaponInventory = weapons.map(w => ({
    ammo: w.magazineSize,
    reserveAmmo: w.reserve
}));

// Weapon state
let ammo = weaponSettings.magazineSize;
let reserveAmmo = weaponSettings.reserve;

let reloading = false;
let reloadTimer = 0;

let firing = false;
let fireCooldown = 0;

// Recoil state
let sprayIndex = 0;
let timeSinceShot = 1;
let weaponKick = 0;

// Apply recoil
function applyRecoil() {
    const pattern = weaponSettings.pattern;

    const horizontal =
        pattern[sprayIndex % pattern.length] *
        weaponSettings.recoilHorizontal;

    pitch += weaponSettings.recoilVertical;
    yaw += horizontal;

    pitch = THREE.MathUtils.clamp(
        pitch,
        -Math.PI / 2,
        Math.PI / 2
    );

    weaponKick = 0.06;

    sprayIndex++;
    timeSinceShot = 0;
}

// Update recoil state
function updateRecoil(delta) {
    timeSinceShot += delta;

    if (timeSinceShot > 0.25) {
        sprayIndex = 0;
    }

    weaponKick *= Math.exp(-20 * delta);

    weapon.position.z = -0.30 + weaponKick;
}

// Weapon switching
function switchWeapon(index) {
    if (!isPlaying()) return;
    if (!playerAlive) return;

    // Only two weapons can be equipped
    if (index < 0 || index >= 2) return;

    if (
        index === currentWeapon &&
        equippedSlot === index
    ) {
        return;
    }

    // Save current ammunition
    weaponInventory[currentWeapon].ammo = ammo;

    weaponInventory[currentWeapon].reserveAmmo =
        reserveAmmo;

    // Cancel current actions
    reloading = false;
    reloadTimer = 0;
    firing = false;
    fireCooldown = 0;

    sprayIndex = 0;
    weaponKick = 0;

    // Equip selected weapon
    currentWeapon = index;
    equippedSlot = index;

    weaponSettings = weapons[index];

    ammo = weaponInventory[index].ammo;

    reserveAmmo =
        weaponInventory[index].reserveAmmo;

    weapon.visible = !knockedDown;
}

// Equip an inventory consumable
function equipEquipment(index) {
    if (!isPlaying()) return;
    if (!playerAlive) return;

    if (index !== 2 && index !== 3) {
        return;
    }

    if (index === equippedSlot) return;

    // Cancel weapon actions
    firing = false;
    aiming = false;

    reloading = false;
    reloadTimer = 0;

    weaponKick = 0;

    equippedSlot = index;

    weapon.visible = false;
}

// Check if a weapon is equipped
function isWeaponEquipped() {
    return equippedSlot < 2;
}

// Inventory selection controls
window.addEventListener('keydown', event => {
    if (!isPlaying()) return;
    if (event.repeat) return;

    if (event.code === 'Digit1') {
        switchWeapon(0);
    }

    if (event.code === 'Digit2') {
        switchWeapon(1);
    }

    if (event.code === 'Digit3') {
        equipEquipment(2);
    }

    if (event.code === 'Digit4') {
        equipEquipment(3);
    }
});

// Bullet tracers
const tracers = [];

function createTracer(start, end, color = 0xffdd66) {
    const geometry = new THREE.BufferGeometry()
        .setFromPoints([start, end]);

    const material = new THREE.LineBasicMaterial({
        color: color,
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
    if (!isPlaying()) return;
    if (!playerAlive || knockedDown) return;
    if (!isWeaponEquipped()) return;
    if (
        reloading ||
        (!unlimitedAmmo && ammo <= 0) ||
        fireCooldown > 0
    ) {
        return;
    }

    if (!unlimitedAmmo) {
        ammo--;
    }

    shots++;

    fireCooldown = 60 / weaponSettings.fireRate;

    showMuzzleFlash();
    playShotSound();

    camera.updateMatrixWorld(true);
    player.updateMatrixWorld(true);

    const spread = aiming
        ? weaponSettings.aimSpread
        : weaponSettings.hipSpread;

    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * spread;

    const shotDirection = new THREE.Vector2(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius
    );

    shootingRay.setFromCamera(
        shotDirection,
        camera
    );

    shootingRay.far = 200;

    const hits = shootingRay.intersectObjects([
        ground,
        ...colliders
            .filter(isActiveCollider)
            .map(c => c.mesh),
        ...botHitboxes.filter(part =>
            infantryMode && part.userData.bot.active
        ),
        ...getActiveVehicleHitboxes()
    ]);

    let endPoint = shootingRay.ray.at(
        200,
        new THREE.Vector3()
    );

    if (hits.length > 0) {
        const hit = hits[0];

        endPoint = hit.point.clone();

        if (hit.object.userData.vehicle) {
            const occupant = hit.object.userData.occupant;
        
            if (occupant && occupant.active) {
                totalHits++;
        
                damageVehiclePart(hit.object);
                playHitSound();
            }
        
        } else if (hit.object.userData.bot) {
            totalHits++;
        
            damageBot(
                hit.object.userData.bot,
                hit.object.userData.partType
            );
        
            playHitSound();
        
        } else if (hit.object.userData.isTarget) {
            totalHits++;
        
            damageTarget(hit.object);
            playHitSound();
        }

        createHitMarker(hit.point);
    }

    const muzzlePosition = new THREE.Vector3();

    muzzle.getWorldPosition(muzzlePosition);

    createTracer(muzzlePosition, endPoint);

    applyRecoil();
}

// Target damage
function damageTarget(target) {
    if (!target.userData.active) return;

    target.userData.health -=
        weaponDamage[currentWeapon];

    hitmarkerTimer = 0.15;

    if (target.userData.health <= 0) {
        kills++;

        target.userData.active = false;
        target.userData.respawnTimer = 2;

        target.visible = false;
    }
}

// Target respawning
function updateTargets(delta) {
    if (!stationaryMode) return;

    for (const collider of colliders) {
        const target = collider.mesh;

        if (!target.userData.isTarget) continue;

        if (!target.userData.active) {
            target.userData.respawnTimer -= delta;

            if (target.userData.respawnTimer <= 0) {
                target.userData.health =
                    target.userData.maxHealth;

                target.userData.active = true;
                target.visible = true;
            }
        }
    }
}

// Hitmarker feedback
function updateHitmarker(delta) {

    hitmarkerTimer = Math.max(
        0, hitmarkerTimer - delta
    );

    crosshair.classList.toggle(
        'hit',
        hitmarkerTimer > 0
    );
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
    if (!isPlaying()) return;
    if (!playerAlive || knockedDown) return;
    if (!isWeaponEquipped()) return;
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

// Audio system
let audioContext = null;

function initializeAudio() {
    if (!audioContext) {
        const AudioClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioClass) return;

        audioContext = new AudioClass();
    }

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }
}

window.addEventListener('pointerdown', initializeAudio);
window.addEventListener('touchend', initializeAudio);
window.addEventListener('click', initializeAudio);
window.addEventListener('keydown', initializeAudio);

// Temporary shooting sound
function playShotSound() {
    if (!audioContext) return;

    const duration = 0.08;

    const buffer = audioContext.createBuffer(
        1,
        Math.floor(
            audioContext.sampleRate * duration
        ),
        audioContext.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
        data[i] =
            (Math.random() * 2 - 1) *
            Math.exp(-i / (data.length * 0.15));
    }

    const source =
        audioContext.createBufferSource();

    source.buffer = buffer;

    const gain = audioContext.createGain();
    gain.gain.value = 0.30;

    source.connect(gain);
    gain.connect(audioContext.destination);

    source.start();
}

// Temporary hit sound
function playHitSound() {
    if (!audioContext) return;

    const oscillator =
        audioContext.createOscillator();

    const gain = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 900;

    gain.gain.setValueAtTime(
        0.20,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.06
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();

    oscillator.stop(
        audioContext.currentTime + 0.06
    );
}

// Shooting controls
renderer.domElement.addEventListener('mousedown', (event) => {
    if (!isPlaying()) return;
    if (
        event.button === 0 &&
        playerAlive &&
        !knockedDown &&
        isWeaponEquipped()
    ) {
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

// Practice controls
window.addEventListener('keydown', (event) => {
    if (!isPlaying()) return;
    if (event.repeat) return;

    // Toggle unlimited ammunition
    if (event.code === 'KeyU') {
        unlimitedAmmo = !unlimitedAmmo;

        if (unlimitedAmmo) {
            ammo = weaponSettings.magazineSize;
            reloading = false;
            reloadTimer = 0;
        }
    }

    // Reset practice statistics
    if (event.code === 'KeyT') {
        shots = 0;
        totalHits = 0;
        kills = 0;
        headshots = 0;
        botKills = 0;

        for (const marker of hitMarkers) {
            scene.remove(marker);
            marker.geometry.dispose();
            marker.material.dispose();
        }

        hitMarkers.length = 0;
    }
});

// Combat mode controls
window.addEventListener('keydown', (event) => {
    if (!isPlaying()) return;
    if (event.repeat) return;

    // Toggle passive/combat mode
    if (event.code === 'KeyB') {
        if (!infantryMode) return;
    
        combatMode = !combatMode;

        for (const bot of bots) {
            bot.reactionTimer = 0;
            bot.fireTimer = 1;

            chooseBotDirection(bot);
        }

        if (!combatMode) {
            respawnPlayer();
        }
    }

    // Cycle difficulty
    if (event.code === 'KeyN') {
        difficulty =
            (difficulty + 1) % difficulties.length;

        for (const bot of bots) {
            chooseBotDirection(bot);
        }
    }

    // Manually restore health
    if (event.code === 'KeyH' && playerAlive) {
        playerHealth = 100;
    }

    // Reset deaths with other statistics
    if (event.code === 'KeyT') {
        playerDeaths = 0;
    }
});

// Training mode management
function applyTrainingMode() {
    infantryMode =
        trainingMode === 0 ||
        trainingMode === 2;

    vehicleMode =
        trainingMode === 1 ||
        trainingMode === 2;

    stationaryMode = trainingMode === 3;

    if (!infantryMode) {
        combatMode = false;
    }

    for (const bot of bots) {
        bot.group.visible =
            infantryMode && bot.active;

        bot.reactionTimer = 0;
        bot.fireTimer = 1;
    }

    for (const vehicle of vehicles) {
        vehicle.group.visible =
            vehicleMode && vehicle.active;
    }

    for (const collider of colliders) {
        const target = collider.mesh;

        if (target.userData.isTarget) {
            target.visible =
                stationaryMode &&
                target.userData.active;
        }
    }
}

// Training mode controls
window.addEventListener('keydown', (event) => {
    if (!isPlaying()) return;
    if (event.repeat) return;

    if (event.code === 'KeyV') {
        trainingMode =
            (trainingMode + 1) %
            trainingModes.length;

        applyTrainingMode();
    }

    if (event.code === 'KeyT') {
        vehicleKills = 0;
        occupantKills = 0;
    }
});

// Update weapon system
function updateWeapon(delta) {
    fireCooldown -= delta;

    updateReload(delta);
    updateMuzzleFlash(delta);
    updateTracers(delta);
    updateRecoil(delta);

    if (
        firing &&
        weaponSettings.automatic &&
        !reloading &&
        (unlimitedAmmo || ammo > 0) &&
        fireCooldown <= 0
    ) {
        const remainingTime = fireCooldown;

        shoot();

        fireCooldown = Math.max(
            0,
            fireCooldown + remainingTime
        );
    } else {
        fireCooldown = Math.max(
            0,
            fireCooldown
        );
    }
}

// Attempt mouse capture
renderer.domElement.addEventListener('click', async () => {
    if (!isPlaying()) return;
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
    if (!isPlaying()) return;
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

// Vehicle collision dimensions
const vehicleCollision = {
    halfWidth: 1.10,
    halfLength: 2.10,
    height: 1.91
};

// Check overlap with a vehicle
function overlapsVehicle(vehicle, x, z) {
    if (!vehicleMode || !vehicle.active) {
        return false;
    }

    if (
        player.position.y >=
        vehicleCollision.height
    ) {
        return false;
    }

    const local = vehicle.group.worldToLocal(
        new THREE.Vector3(
            x,
            player.position.y,
            z
        )
    );

    return (
        Math.abs(local.x) <
            vehicleCollision.halfWidth +
            playerRadius &&

        Math.abs(local.z) <
            vehicleCollision.halfLength +
            playerRadius
    );
}

function isActiveCollider(collider) {
    const mesh = collider.mesh;

    return mesh.userData.active &&
        (
            !mesh.userData.isTarget ||
            stationaryMode
        );
}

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
        if (!isActiveCollider(collider)) continue;
    
        if (bounds.intersectsBox(collider.bounds)) {
            return false;
        }
    }

    // Prevent walking through vehicles
    for (const vehicle of vehicles) {
        if (overlapsVehicle(vehicle, x, z)) {
            return false;
        }
    }
    
    return true;
}


// Movement
const clock = new THREE.Clock();

const movementSettings = {
    walkSpeed: 4,
    sprintSpeed: 8,
    aimSpeed: 2.5,
    backwardMultiplier: 0.75,
    strafeMultiplier: 0.90,
    acceleration: 24,
    deceleration: 30,
    airAcceleration: 8,
    gravity: 20,
    jumpSpeed: 6
};

const velocity = new THREE.Vector3();

let movementSpeed = 0;
let movementState = 'Idle';
let sprinting = false;

// Player physics
let verticalVelocity = 0;
let grounded = true;

// Vehicle knockdown system
const knockdownSettings = {
    duration: 2.5,
    fallTime: 0.35,
    recoveryTime: 0.8,
    minimumImpactSpeed: 2,
    recoveryProtection: 0.75
};

let knockedDown = false;
let knockdownTimer = 0;
let knockdownProtection = 0;
let knockdownAngle = 0;

// Update horizontal movement
function updateMovement(delta) {
    const forward = new THREE.Vector3(
        -Math.sin(yaw), 0, -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
        Math.cos(yaw), 0, -Math.sin(yaw)
    );

    let forwardInput = 0;
    let sideInput = 0;

    if (keys.KeyW) forwardInput++;
    if (keys.KeyS) forwardInput--;
    if (keys.KeyD) sideInput++;
    if (keys.KeyA) sideInput--;

    const moving =
        forwardInput !== 0 || sideInput !== 0;

    // Sprint only when moving forward
    sprinting =
        moving &&
        forwardInput > 0 &&
        (keys.ShiftLeft || keys.ShiftRight) &&
        !aiming &&
        grounded;

    let speed = movementSettings.walkSpeed;

    if (sprinting) {
        speed = movementSettings.sprintSpeed;
    }

    if (aiming) {
        speed = movementSettings.aimSpeed;
    }

    const direction = new THREE.Vector3();

    direction.addScaledVector(
        forward, forwardInput
    );

    direction.addScaledVector(
        right, sideInput
    );

    if (direction.lengthSq() > 0) {
        direction.normalize();
    }

    // Directional speed modifiers
    if (forwardInput < 0) {
        speed *= movementSettings.backwardMultiplier;
    } else if (forwardInput === 0 && sideInput !== 0) {
        speed *= movementSettings.strafeMultiplier;
    }

    const desiredVelocity =
        direction.multiplyScalar(speed);

    // Acceleration and deceleration
    let acceleration = moving
        ? movementSettings.acceleration
        : movementSettings.deceleration;

    if (!grounded) {
        acceleration =
            movementSettings.airAcceleration;
    }

    const difference = desiredVelocity
        .clone()
        .sub(velocity);

    const maxChange = acceleration * delta;

    if (difference.length() > maxChange) {
        difference.setLength(maxChange);
    }

    velocity.add(difference);

    // Horizontal collision detection
    const dx = velocity.x * delta;
    const dz = velocity.z * delta;

    if (canMoveTo(
        player.position.x + dx,
        player.position.z
    )) {
        player.position.x += dx;
    } else {
        velocity.x = 0;
    }

    if (canMoveTo(
        player.position.x,
        player.position.z + dz
    )) {
        player.position.z += dz;
    } else {
        velocity.z = 0;
    }

    movementSpeed = velocity.length();

    updateMovementState();
}

// Movement state tracking
function updateMovementState() {
    if (knockedDown) return;
    if (!grounded) {
        movementState = verticalVelocity > 0
            ? 'Jumping'
            : 'Falling';
    } else if (movementSpeed < 0.05) {
        movementState = 'Idle';
    } else if (aiming) {
        movementState = 'Aiming';
    } else if (sprinting) {
        movementState = 'Sprinting';
    } else {
        movementState = 'Walking';
    }
}

// Jump controls
window.addEventListener('keydown', (event) => {
    if (!isPlaying()) return;
    if (event.code === 'Space') {
        event.preventDefault();

        if (
            playerAlive &&
            grounded &&
            !knockedDown &&
            !event.repeat
        ) {
            verticalVelocity =
                movementSettings.jumpSpeed;

            grounded = false;
        }
    }
});

// Check horizontal overlap
function overlapsCollider(bounds) {
    return (
        player.position.x + playerRadius > bounds.min.x &&
        player.position.x - playerRadius < bounds.max.x &&
        player.position.z + playerRadius > bounds.min.z &&
        player.position.z - playerRadius < bounds.max.z
    );
}

// Gravity and vertical collisions
function updatePhysics(delta) {
    const oldY = player.position.y;

    verticalVelocity -=
        movementSettings.gravity * delta;

    let nextY =
        oldY + verticalVelocity * delta;

    grounded = false;

    // Landing on ground or elevated objects
    if (verticalVelocity <= 0) {
        let landingHeight = 0;

        for (const collider of colliders) {
            if (!isActiveCollider(collider)) {
                continue;
            }

            const bounds = collider.bounds;

            if (!overlapsCollider(bounds)) {
                continue;
            }

            if (
                oldY >= bounds.max.y - 0.01 &&
                nextY <= bounds.max.y
            ) {
                landingHeight = Math.max(
                    landingHeight,
                    bounds.max.y
                );
            }
        }

        if (nextY <= landingHeight) {
            nextY = landingHeight;
            verticalVelocity = 0;
            grounded = true;
        }
    }

    // Prevent jumping through ceilings
    if (verticalVelocity > 0) {
        for (const collider of colliders) {
            if (!isActiveCollider(collider)) {
                continue;
            }

            const bounds = collider.bounds;

            if (!overlapsCollider(bounds)) {
                continue;
            }

            const oldHead = oldY + playerHeight;
            const nextHead = nextY + playerHeight;

            if (
                oldHead <= bounds.min.y &&
                nextHead >= bounds.min.y
            ) {
                nextY =
                    bounds.min.y - playerHeight;

                verticalVelocity = 0;
            }
        }
    }

    player.position.y = nextY;

    updateMovementState();
}

// Start vehicle knockdown
function knockDownPlayer() {
    if (
        !playerAlive ||
        knockedDown ||
        knockdownProtection > 0
    ) {
        return;
    }

    knockedDown = true;
    knockdownTimer = knockdownSettings.duration;

    firing = false;
    aiming = false;
    sprinting = false;

    reloading = false;
    reloadTimer = 0;

    velocity.set(0, 0, 0);
    verticalVelocity = 0;
    movementSpeed = 0;

    movementState = 'Knocked Down';
}

// Update knockdown animation
function updateKnockdown(delta) {
    knockdownProtection = Math.max(
        0,
        knockdownProtection - delta
    );

    if (!knockedDown) {
        knockdownAngle = 0;
        return;
    }

    knockdownTimer = Math.max(
        0,
        knockdownTimer - delta
    );

    const elapsed =
        knockdownSettings.duration -
        knockdownTimer;

    const recoveryStart =
        knockdownSettings.duration -
        knockdownSettings.recoveryTime;

    if (elapsed < knockdownSettings.fallTime) {
        // Fall backwards
        const progress =
            elapsed / knockdownSettings.fallTime;

        knockdownAngle =
            Math.PI / 2 *
            THREE.MathUtils.smoothstep(
                progress, 0, 1
            );

        movementState = 'Falling Back';

    } else if (elapsed < recoveryStart) {
        // Lie on back
        knockdownAngle = Math.PI / 2;

        movementState = 'Knocked Down';

    } else {
        // Get back up
        const progress =
            (elapsed - recoveryStart) /
            knockdownSettings.recoveryTime;

        knockdownAngle =
            Math.PI / 2 *
            (1 - THREE.MathUtils.smoothstep(
                progress, 0, 1
            ));

        movementState = 'Getting Up';
    }

    if (knockdownTimer <= 0) {
        knockedDown = false;
        knockdownAngle = 0;

        knockdownProtection =
            knockdownSettings.recoveryProtection;

        movementState = 'Idle';
    }
}

// Character animation system
let animationTime = 0;
let animationBlend = 0;
let bodyYaw = 0;
let bodyBob = 0;
let weaponBob = 0;

function updateCharacterAnimation(delta) {
    if (knockedDown) {
        playerModel.rotation.x = knockdownAngle;
    
        playerModel.position.y =
            Math.abs(Math.sin(knockdownAngle)) *
            0.25;
    
        leftLeg.rotation.x = 0;
        rightLeg.rotation.x = 0;
    
        leftArm.rotation.x = 0;
        rightArm.rotation.x = 0;
    
        torso.rotation.x = 0;
    
        bodyBob = 0;
        weaponBob = 0;
    
        head.position.y = 1.65;
        torso.position.y = 1.23;
    
        leftArm.position.y = 1.20;
        rightArm.position.y = 1.20;
    
        weapon.position.y = 1.35;
        weapon.visible = false;
    
        return;
    }
    
    playerModel.rotation.x = 0;
    playerModel.position.y = 0;
    
    weapon.visible = isWeaponEquipped();

    
    const smooth = 1 - Math.exp(-12 * delta);

    const moving =
        movementSpeed > 0.1 && grounded;

    const speedRatio = THREE.MathUtils.clamp(
        movementSpeed / movementSettings.sprintSpeed,
        0,
        1
    );

    animationBlend = THREE.MathUtils.lerp(
        animationBlend,
        moving ? 1 : 0,
        smooth
    );

    const animationRate =
        5 + speedRatio * 9;

    animationTime += delta * animationRate;

    const swingAmount =
        (0.25 + speedRatio * 0.55) *
        animationBlend;

    const legSwing =
        Math.sin(animationTime) * swingAmount;

    const armSwing =
        legSwing * 0.65;

    let leftLegAngle = legSwing;
    let rightLegAngle = -legSwing;

    let leftArmAngle = -armSwing;
    let rightArmAngle = armSwing;

    // Keep arms raised while aiming
    if (aiming || firing) {
        leftArmAngle = -0.9;
        rightArmAngle = -1.1;
    }

    // Jumping and falling pose
    if (!grounded) {
        leftLegAngle = -0.25;
        rightLegAngle = 0.35;

        if (!aiming && !firing) {
            leftArmAngle = -0.3;
            rightArmAngle = -0.3;
        }
    }

    leftLeg.rotation.x = THREE.MathUtils.lerp(
        leftLeg.rotation.x,
        leftLegAngle,
        smooth
    );

    rightLeg.rotation.x = THREE.MathUtils.lerp(
        rightLeg.rotation.x,
        rightLegAngle,
        smooth
    );

    leftArm.rotation.x = THREE.MathUtils.lerp(
        leftArm.rotation.x,
        leftArmAngle,
        smooth
    );

    rightArm.rotation.x = THREE.MathUtils.lerp(
        rightArm.rotation.x,
        rightArmAngle,
        smooth
    );

    // Lean forward while sprinting
    const lean = sprinting ? 0.15 : 0;

    torso.rotation.x = THREE.MathUtils.lerp(
        torso.rotation.x,
        lean,
        smooth
    );

    // Walking and running bob
    const desiredBob = grounded
        ? Math.abs(Math.sin(animationTime)) *
            0.035 * animationBlend
        : 0;

    bodyBob = THREE.MathUtils.lerp(
        bodyBob,
        desiredBob,
        smooth
    );

    head.position.y = 1.65 + bodyBob;
    torso.position.y = 1.23 + bodyBob;

    leftArm.position.y = 1.20 + bodyBob;
    rightArm.position.y = 1.20 + bodyBob;

    // Weapon movement
    const desiredWeaponBob = aiming
        ? 0
        : bodyBob;

    weaponBob = THREE.MathUtils.lerp(
        weaponBob,
        desiredWeaponBob,
        smooth
    );

    weapon.position.y = 1.35 + weaponBob;

    // Smooth character rotation
    const angleDifference = Math.atan2(
        Math.sin(yaw - bodyYaw),
        Math.cos(yaw - bodyYaw)
    );

    bodyYaw += angleDifference *
        (1 - Math.exp(-25 * delta));

    player.rotation.y = bodyYaw;
}

// Enemy bot system
const bots = [];
const botHitboxes = [];

// Combat settings
let combatMode = false;
let difficulty = 1;

let playerHealth = 100;

// Armor and equipment settings
const armorSettings = {
    startingTier: 4,
    healthPerSegment: 25,
    startingPlates: 5,
    applicationTime: 1.0
};

const stimSettings = {
    startingStims: 5,
    healingAmount: 80,
    applicationTime: 1.0,
    healingDuration: 0.6,
    cooldown: 2.5
};

// Player armor state
let armorTier = armorSettings.startingTier;

let playerArmor =
    armorTier * armorSettings.healthPerSegment;

let armorPlates =
    armorSettings.startingPlates;

let stimShots =
    stimSettings.startingStims;

// Equipped inventory slot
let equippedSlot = 0;

// Armor HUD elements
const armorTrack =
    document.getElementById('armorTrack');

const armorSegments = [];
const equipmentSlots = [];

// Maximum armor capacity
function getMaxArmor() {
    return armorTier *
        armorSettings.healthPerSegment;
}

// Build segmented armor HUD
function initializeArmorHUD() {
    armorTrack.innerHTML = '';
    armorSegments.length = 0;

    armorTrack.style.display =
        armorTier > 0 ? 'flex' : 'none';

    for (let i = 0; i < armorTier; i++) {
        const segment =
            document.createElement('div');

        segment.className = 'armor-segment';

        const fill =
            document.createElement('div');

        fill.className =
            'armor-segment-fill';

        segment.appendChild(fill);
        armorTrack.appendChild(segment);

        armorSegments.push(fill);
    }
}

// Update armor segments
function updateArmorHUD() {
    for (
        let i = 0;
        i < armorSegments.length;
        i++
    ) {
        const segmentArmor =
            playerArmor -
            i * armorSettings.healthPerSegment;

        const percentage =
            THREE.MathUtils.clamp(
                segmentArmor /
                armorSettings.healthPerSegment,
                0,
                1
            ) * 100;

        armorSegments[i].style.width =
            percentage + '%';
    }
}

// Change equipped armor tier
function setArmorTier(tier) {
    armorTier = THREE.MathUtils.clamp(
        Math.floor(tier), 0, 4
    );

    playerArmor = getMaxArmor();

    initializeArmorHUD();
    updateArmorHUD();
}

// Reset player equipment
function resetEquipment() {
    armorTier = armorSettings.startingTier;

    playerArmor = getMaxArmor();

    armorPlates =
        armorSettings.startingPlates;

    stimShots =
        stimSettings.startingStims;

    equippedSlot = currentWeapon;

    initializeArmorHUD();
    updateArmorHUD();
}

let playerDeaths = 0;
let playerAlive = true;
let playerRespawnTimer = 0;
let damageFlashTimer = 0;
let spawnProtection = 0;

const difficulties = [
    {
        name: 'Easy',
        accuracy: 0.15,
        fireInterval: 1.2,
        damage: 8,
        reactionTime: 0.8,
        speedMultiplier: 0.8
    },
    {
        name: 'Normal',
        accuracy: 0.35,
        fireInterval: 0.7,
        damage: 12,
        reactionTime: 0.45,
        speedMultiplier: 1
    },
    {
        name: 'Hard',
        accuracy: 0.60,
        fireInterval: 0.4,
        damage: 18,
        reactionTime: 0.2,
        speedMultiplier: 1.15
    }
];

const botSettings = {
    count: 5,
    health: 100,
    walkSpeed: 3,
    runSpeed: 6,
    respawnTime: 2,
    headshotMultiplier: 2,
    movementArea: 8
};

// Create individual bot body parts
function createBotPart(
    bot, w, h, d, x, y, z, color, partType
) {
    const part = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color })
    );

    part.position.set(x, y, z);

    part.userData.bot = bot;
    part.userData.partType = partType;

    bot.group.add(part);
    botHitboxes.push(part);

    return part;
}

// Create a bot
function createBot(x, z) {
    const group = new THREE.Group();

    group.position.set(x, 0, z);
    scene.add(group);

    const bot = {
        group: group,
        health: botSettings.health,
        active: true,
        respawnTimer: 0,
        spawnX: x,
        spawnZ: z,
        direction: new THREE.Vector3(),
        directionTimer: 0,
        speed: botSettings.walkSpeed,
        animationTime: Math.random() * 10
    };

    bot.head = createBotPart(
        bot, 0.24, 0.28, 0.24,
        0, 1.65, 0,
        0xc49a80, 'head'
    );

    bot.torso = createBotPart(
        bot, 0.45, 0.55, 0.25,
        0, 1.23, 0,
        0x993333, 'body'
    );

    bot.leftArm = createBotPart(
        bot, 0.14, 0.55, 0.15,
        -0.30, 1.20, 0,
        0x993333, 'body'
    );

    bot.rightArm = createBotPart(
        bot, 0.14, 0.55, 0.15,
        0.30, 1.20, 0,
        0x993333, 'body'
    );

    bot.leftLeg = createBotPart(
        bot, 0.19, 0.90, 0.20,
        -0.12, 0.45, 0,
        0x333333, 'body'
    );

    bot.rightLeg = createBotPart(
        bot, 0.19, 0.90, 0.20,
        0.12, 0.45, 0,
        0x333333, 'body'
    );

    // Enemy weapon
    bot.weapon = new THREE.Group();
    
    const gunBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.12, 0.45),
        new THREE.MeshStandardMaterial({
            color: 0x222222
        })
    );
    
    bot.weapon.add(gunBody);
    
    const gunBarrel = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.045, 0.30),
        new THREE.MeshStandardMaterial({
            color: 0x333333
        })
    );
    
    gunBarrel.position.z = -0.30;
    bot.weapon.add(gunBarrel);
    
    bot.weapon.position.set(
        0.29, 1.35, -0.30
    );
    
    bot.group.add(bot.weapon);
    
    bot.muzzle = new THREE.Object3D();
    bot.muzzle.position.set(0, 0, -0.46);
    bot.weapon.add(bot.muzzle);
    
    bot.fireTimer = Math.random() * 2;
    bot.reactionTimer = 0;
    bot.weapon.visible = combatMode;
    
    bots.push(bot);

    chooseBotDirection(bot);

    return bot;
}

// Random movement direction

function chooseBotDirection(bot) {
    const settings = difficulties[difficulty];

    const angle = Math.random() * Math.PI * 2;

    bot.direction.set(
        Math.sin(angle),
        0,
        Math.cos(angle)
    );

    bot.directionTimer =
        0.5 + Math.random() * 1.5;

    bot.speed = Math.random() < 0.35
        ? botSettings.runSpeed
        : botSettings.walkSpeed;

    if (!combatMode || !playerAlive) {
        return;
    }

    const towardPlayer = new THREE.Vector3(
        player.position.x - bot.group.position.x,
        0,
        player.position.z - bot.group.position.z
    );

    const distance = towardPlayer.length();

    towardPlayer.normalize();

    const sideways = new THREE.Vector3(
        -towardPlayer.z,
        0,
        towardPlayer.x
    );

    const side = Math.random() < 0.5 ? -1 : 1;

    // Approach when far away
    if (distance > 12) {
        bot.direction.copy(towardPlayer);

    // Retreat when too close
    } else if (distance < 4) {
        bot.direction.copy(towardPlayer)
            .multiplyScalar(-1);

    // Strafe during combat
    } else {
        bot.direction.copy(sideways)
            .multiplyScalar(side);

        bot.direction.addScaledVector(
            towardPlayer,
            Math.random() * 0.6 - 0.3
        );
    }

    bot.direction.normalize();

    bot.speed *= settings.speedMultiplier;

    bot.directionTimer =
        settings.reactionTime +
        Math.random() * 0.6;
}

// Bot collision detection
function canBotMoveTo(bot, x, z) {
    const radius = 0.38;

    if (
        Math.abs(x) > botSettings.movementArea ||
        z < -13 ||
        z > 5
    ) {
        return false;
    }

    const bounds = new THREE.Box3(
        new THREE.Vector3(
            x - radius, 0.01, z - radius
        ),
        new THREE.Vector3(
            x + radius, 1.8, z + radius
        )
    );

    // Avoid solid objects
    for (const collider of colliders) {
        if (!isActiveCollider(collider)) {
            continue;
        }

        if (bounds.intersectsBox(collider.bounds)) {
            return false;
        }
    }

    // Avoid the player
    const playerDistance = Math.hypot(
        x - player.position.x,
        z - player.position.z
    );

    if (
        playerDistance < 0.8 &&
        player.position.y < 1.8
    ) {
        return false;
    }

    // Avoid other bots
    for (const other of bots) {
        if (other === bot || !other.active) {
            continue;
        }

        const distance = Math.hypot(
            x - other.group.position.x,
            z - other.group.position.z
        );

        if (distance < 0.8) {
            return false;
        }
    }

    return true;
}

// Bot movement and animation
function updateBots(delta) {
    if (!infantryMode) return;
    for (const bot of bots) {
        if (!bot.active) {
            bot.respawnTimer -= delta;

            if (bot.respawnTimer <= 0) {
                respawnBot(bot);
            }

            continue;
        }

        bot.directionTimer -= delta;

        if (bot.directionTimer <= 0) {
            chooseBotDirection(bot);
        }

        const dx =
            bot.direction.x * bot.speed * delta;

        const dz =
            bot.direction.z * bot.speed * delta;

        const nextX = bot.group.position.x + dx;
        const nextZ = bot.group.position.z + dz;

        let moved = false;

        if (canBotMoveTo(
            bot, nextX, bot.group.position.z
        )) {
            bot.group.position.x = nextX;
            moved = true;
        }

        if (canBotMoveTo(
            bot, bot.group.position.x, nextZ
        )) {
            bot.group.position.z = nextZ;
            moved = true;
        }

        if (!moved) {
            chooseBotDirection(bot);
        }

        // Face the player while moving
        const targetYaw = Math.atan2(
            bot.group.position.x - player.position.x,
            bot.group.position.z - player.position.z
        );

        const angleDifference = Math.atan2(
            Math.sin(targetYaw - bot.group.rotation.y),
            Math.cos(targetYaw - bot.group.rotation.y)
        );

        bot.group.rotation.y +=
            angleDifference *
            (1 - Math.exp(-12 * delta));

        // Walking and running animations
        bot.animationTime += delta *
            (bot.speed > 3 ? 13 : 8);

        const swing = moved
            ? Math.sin(bot.animationTime) *
                (bot.speed > 3 ? 0.7 : 0.4)
            : 0;

        const smooth = 1 - Math.exp(-15 * delta);

        bot.leftLeg.rotation.x =
            THREE.MathUtils.lerp(
                bot.leftLeg.rotation.x,
                swing,
                smooth
            );

        bot.rightLeg.rotation.x =
            THREE.MathUtils.lerp(
                bot.rightLeg.rotation.x,
                -swing,
                smooth
            );

        bot.leftArm.rotation.x =
            THREE.MathUtils.lerp(
                bot.leftArm.rotation.x,
                combatMode ? -0.9 : -swing * 0.6,
                smooth
            );

        bot.rightArm.rotation.x =
            THREE.MathUtils.lerp(
                bot.rightArm.rotation.x,
                combatMode ? -1.1 : swing * 0.6,
                smooth
            );

        bot.group.updateMatrixWorld(true);
        updateBotCombat(bot, delta);
    }
}

// Bot damage
let headshots = 0;
let botKills = 0;

function damageBot(bot, partType) {
    if (!bot.active) return;

    let damage = weaponDamage[currentWeapon];

    if (partType === 'head') {
        damage *= botSettings.headshotMultiplier;
        headshots++;
    }

    bot.health -= damage;
    
    // React to incoming fire
    if (combatMode) {
        chooseBotDirection(bot);
        bot.directionTimer = 0.25 + Math.random() * 0.3;
    }

    hitmarkerTimer = 0.15;

    if (bot.health <= 0) {
        bot.active = false;
        bot.group.visible = false;

        bot.respawnTimer =
            botSettings.respawnTime;

        kills++;
        botKills++;
    }
}

// Respawn eliminated bots
function respawnBot(bot) {
    for (let attempt = 0; attempt < 30; attempt++) {
        const x = Math.random() * 14 - 7;
        const z = Math.random() * 15 - 12;

        const distanceFromPlayer = Math.hypot(
            x - player.position.x,
            z - player.position.z
        );

        if (
            distanceFromPlayer > 3 &&
            canBotMoveTo(bot, x, z)
        ) {
            bot.group.position.set(x, 0, z);

            bot.health = botSettings.health;
            bot.active = true;
            bot.group.visible = true;

            chooseBotDirection(bot);

            bot.group.updateMatrixWorld(true);

            return;
        }
    }

    // Try again shortly if no safe position exists
    bot.respawnTimer = 0.25;
}

// Enemy combat system
const enemyRay = new THREE.Raycaster();

function updateBotCombat(bot, delta) {
    bot.weapon.visible = combatMode;

    if (!combatMode || !playerAlive) {
        bot.reactionTimer = 0;
        return;
    }

    const settings = difficulties[difficulty];

    bot.fireTimer -= delta;

    const start = new THREE.Vector3();
    bot.muzzle.getWorldPosition(start);

    const target = player.position.clone();
    target.y += 1.25;

    const direction = target.clone().sub(start);
    const distance = direction.length();

    if (distance > 25 || distance < 0.01) {
        bot.reactionTimer = 0;
        return;
    }

    direction.normalize();

    // Check line of sight
    enemyRay.set(start, direction);
    enemyRay.far = distance;

    const obstacles = enemyRay.intersectObjects([
        ...colliders
            .filter(isActiveCollider)
            .map(c => c.mesh),
    
        ...getVehicleObstacles()
    ]);

    if (obstacles.length > 0) {
        bot.reactionTimer = 0;
        return;
    }

    bot.reactionTimer += delta;

    if (
        bot.fireTimer > 0 ||
        bot.reactionTimer < settings.reactionTime
    ) {
        return;
    }

    bot.fireTimer =
        settings.fireInterval *
        (0.8 + Math.random() * 0.4);

    let accuracy = settings.accuracy;

    // Moving players are harder to hit
    if (movementSpeed > 2) {
        accuracy *= 0.7;
    }

    if (!grounded) {
        accuracy *= 0.7;
    }

    // Distance affects accuracy
    accuracy *= Math.max(
        0.35,
        1 - distance / 40
    );

    const hit = Math.random() < accuracy;

    const end = target.clone();

    if (hit) {
        damagePlayer(settings.damage);
    } else {
        const missAngle =
            Math.random() * Math.PI * 2;

        const missDistance =
            0.8 + Math.random() * 1.5;

        end.x += Math.cos(missAngle) *
            missDistance;

        end.z += Math.sin(missAngle) *
            missDistance;

        end.y += Math.random() - 0.5;
    }

    createTracer(start, end, 0xff4444);
}

// Damage the player
function damagePlayer(amount) {
    if (!playerAlive || spawnProtection > 0) {
        return;
    }

    let remainingDamage = Math.max(0, amount);

    // Armor absorbs damage first
    if (playerArmor > 0) {
        const absorbedDamage = Math.min(
            playerArmor,
            remainingDamage
        );

        playerArmor -= absorbedDamage;
        remainingDamage -= absorbedDamage;
    }

    // Remaining damage affects health
    if (remainingDamage > 0) {
        playerHealth = Math.max(
            0,
            playerHealth - remainingDamage
        );
    }

    damageFlashTimer = 0.2;

    if (playerHealth <= 0) {
        playerAlive = false;
        playerDeaths++;

        playerRespawnTimer = 3;

        firing = false;
        aiming = false;
        reloading = false;
        reloadTimer = 0;

        velocity.set(0, 0, 0);
        verticalVelocity = 0;
    }
}

// Respawn the player
function respawnPlayer() {
    player.position.set(0, 0, 8);

    playerHealth = 100;
    playerAlive = true;
    
    resetEquipment();

    velocity.set(0, 0, 0);
    verticalVelocity = 0;
    movementSpeed = 0;
    grounded = true;

    yaw = 0;
    pitch = 0;
    bodyYaw = 0;

    player.rotation.y = 0;

    spawnProtection = 2;

    ammo = weaponSettings.magazineSize;
    reserveAmmo = weaponSettings.reserve;

    reloading = false;
    reloadTimer = 0;
    fireCooldown = 0;
    firing = false;

    // Reset knockdown state
    knockedDown = false;
    knockdownTimer = 0;
    knockdownAngle = 0;
    knockdownProtection = 0;
    
    playerModel.rotation.x = 0;
    playerModel.position.y = 0;
    
    weapon.visible = true;
}

// Update player combat state
function updatePlayerCombat(delta) {
    spawnProtection = Math.max(
        0,
        spawnProtection - delta
    );

    damageFlashTimer = Math.max(
        0,
        damageFlashTimer - delta
    );

    damageOverlay.style.opacity =
        damageFlashTimer > 0
            ? damageFlashTimer * 2
            : 0;

    if (!playerAlive) {
        playerRespawnTimer -= delta;

        if (playerRespawnTimer <= 0) {
            respawnPlayer();
        }
    }
}

// Damage overlay
const damageOverlay = document.createElement('div');

Object.assign(damageOverlay.style, {
    position: 'fixed',
    inset: '0',
    background: 'radial-gradient(transparent, red)',
    pointerEvents: 'none',
    opacity: '0',
    zIndex: '5'
});

document.body.appendChild(damageOverlay);

// Spawn initial bots
createBot(-6, -3);
createBot(6, -3);
createBot(-3, -11);
createBot(3, -11);
createBot(0, -9);


// Vehicle training system
const vehicles = [];
const vehicleHitboxes = [];

let vehicleMode = false;
let infantryMode = true;
let stationaryMode = false;

let trainingMode = 0;

const trainingModes = [
    'Infantry',
    'Vehicles',
    'Combined',
    'Stationary Targets'
];

let vehicleKills = 0;
let occupantKills = 0;

const vehicleSettings = {
    occupantHealth: 100,
    despawnTime: 2,
    respawnTime: 3,
    minSpeed: 8,
    maxSpeed: 15,
    acceleration: 3,
    braking: 5,
    driverlessBraking: 3,
    minSpeedChangeTime: 2,
    maxSpeedChangeTime: 5
};

// Create vehicle components
function createVehiclePart(
    vehicle, w, h, d, x, y, z, color, type
) {
    const part = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color })
    );

    part.position.set(x, y, z);

    part.userData.vehicle = vehicle;
    part.userData.vehiclePart = type;

    vehicle.group.add(part);
    vehicleHitboxes.push(part);

    return part;
}

// Create vehicle occupants
function createOccupant(vehicle, x, z, role) {
    const occupant = {
        role: role,
        health: vehicleSettings.occupantHealth,
        active: true,
        parts: []
    };

    const head = createVehiclePart(
        vehicle,
        0.24, 0.28, 0.24,
        x, 1.55, z,
        0xc49a80,
        'occupantHead'
    );

    const torso = createVehiclePart(
        vehicle,
        0.38, 0.45, 0.25,
        x, 1.18, z,
        0x993333,
        'occupantBody'
    );

    occupant.parts.push(head, torso);

    for (const part of occupant.parts) {
        part.userData.occupant = occupant;
    }

    vehicle.occupants.push(occupant);
}

// Create vehicle wheel
function createVehicleWheel(vehicle, x, z) {
    const steeringPivot = new THREE.Group();

    steeringPivot.position.set(x, 0.40, z);

    const rollingPivot = new THREE.Group();
    steeringPivot.add(rollingPivot);

    const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.40, 0.40, 0.28, 16
        ),
        new THREE.MeshStandardMaterial({
            color: 0x181818
        })
    );

    wheel.rotation.z = Math.PI / 2;

    rollingPivot.add(wheel);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.19, 0.19, 0.30, 12
        ),
        new THREE.MeshStandardMaterial({
            color: 0xaaaaaa
        })
    );

    hub.rotation.z = Math.PI / 2;

    rollingPivot.add(hub);

    // Visible wheel detail
    for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5;

        const detail = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.025, 0.045, 0.045
            ),
            new THREE.MeshStandardMaterial({
                color: 0x333333
            })
        );

        detail.position.set(
            Math.sign(x) * 0.16,
            Math.cos(angle) * 0.12,
            Math.sin(angle) * 0.12
        );

        rollingPivot.add(detail);
    }

    vehicle.group.add(steeringPivot);

    vehicle.wheels.push({
        steering: steeringPivot,
        rolling: rollingPivot,
        front: z < 0
    });
}

// Create a vehicle
function createVehicle(color, progress, lane) {
    const group = new THREE.Group();

    scene.add(group);

    const vehicle = {
        group: group,
        cleared: false,
        despawnTimer: 0,
        active: true,
        respawnTimer: 0,
        progress: progress,
        lane: lane,
        speed: 0,
        
        targetSpeed: THREE.MathUtils.randFloat(
            vehicleSettings.minSpeed,
            vehicleSettings.maxSpeed
        ),
        
        speedChangeTimer: THREE.MathUtils.randFloat(
            vehicleSettings.minSpeedChangeTime,
            vehicleSettings.maxSpeedChangeTime
        ),
        
        direction: lane === 3 ? -1 : 1,
        wheels: [],
        occupants: []
    };

    // Main chassis
    createVehiclePart(
        vehicle,
        1.85, 0.55, 4.2,
        0, 0.65, 0,
        color, 'body'
    );

    // Hood
    createVehiclePart(
        vehicle,
        1.80, 0.25, 1.15,
        0, 1.0, -1.4,
        color, 'body'
    );

    // Rear section
    createVehiclePart(
        vehicle,
        1.80, 0.30, 0.90,
        0, 1.0, 1.5,
        color, 'body'
    );

    // Left door
    createVehiclePart(
        vehicle,
        0.12, 0.50, 1.8,
        -0.87, 1.05, 0,
        color, 'body'
    );

    // Right door
    createVehiclePart(
        vehicle,
        0.12, 0.50, 1.8,
        0.87, 1.05, 0,
        color, 'body'
    );

    // Roof
    createVehiclePart(
        vehicle,
        1.65, 0.12, 1.9,
        0, 1.85, 0,
        color, 'body'
    );

    // Roof supports
    for (const x of [-0.78, 0.78]) {
        for (const z of [-0.85, 0.85]) {
            createVehiclePart(
                vehicle,
                0.09, 0.65, 0.09,
                x, 1.48, z,
                color, 'body'
            );
        }
    }

    // Wheels
    createVehicleWheel(vehicle, -0.95, -1.35);
    createVehicleWheel(vehicle, 0.95, -1.35);
    createVehicleWheel(vehicle, -0.95, 1.35);
    createVehicleWheel(vehicle, 0.95, 1.35);

    // Driver and passenger
    createOccupant(
        vehicle, -0.43, -0.35, 'driver'
    );
    
    createOccupant(
        vehicle, 0.43, -0.35, 'passenger'
    );

    group.visible = vehicleMode;

    vehicles.push(vehicle);

    return vehicle;
}

// Vehicle driving route
function getVehicleRoute(vehicle, progress) {
    const radiusX = 22 + vehicle.lane;
    const radiusZ = 19 + vehicle.lane;

    return new THREE.Vector3(
        Math.cos(progress) * radiusX,
        0,
        Math.sin(progress) * radiusZ
    );
}

// Update vehicle speed
function updateVehicleSpeed(vehicle, delta) {
    const driver = vehicle.occupants.find(
        occupant => occupant.role === 'driver'
    );

    const driverAlive = driver && driver.active;

    // Gradually stop without a driver
    if (!driverAlive) {
        vehicle.targetSpeed = 0;

        vehicle.speed = Math.max(
            0,
            vehicle.speed -
                vehicleSettings.driverlessBraking * delta
        );

        return;
    }

    // Periodically choose a new driving speed
    vehicle.speedChangeTimer -= delta;

    if (vehicle.speedChangeTimer <= 0) {
        vehicle.targetSpeed =
            THREE.MathUtils.randFloat(
                vehicleSettings.minSpeed,
                vehicleSettings.maxSpeed
            );

        vehicle.speedChangeTimer =
            THREE.MathUtils.randFloat(
                vehicleSettings.minSpeedChangeTime,
                vehicleSettings.maxSpeedChangeTime
            );
    }

    // Accelerate smoothly
    if (vehicle.speed < vehicle.targetSpeed) {
        vehicle.speed = Math.min(
            vehicle.targetSpeed,
            vehicle.speed +
                vehicleSettings.acceleration * delta
        );

    // Brake smoothly
    } else {
        vehicle.speed = Math.max(
            vehicle.targetSpeed,
            vehicle.speed -
                vehicleSettings.braking * delta
        );
    }
}

// Update moving vehicles
function updateVehicles(delta) {
    for (const vehicle of vehicles) {
        vehicle.group.visible =
            vehicleMode && vehicle.active;

        if (!vehicleMode) {
            continue;
        }

        // Respawn inactive vehicles
        if (!vehicle.active) {
            vehicle.respawnTimer -= delta;

            if (vehicle.respawnTimer <= 0) {
                respawnVehicle(vehicle);
            }

            continue;
        }

        // Despawn after both occupants die
        if (vehicle.cleared) {
            vehicle.despawnTimer -= delta;

            if (vehicle.despawnTimer <= 0) {
                despawnVehicle(vehicle);
                continue;
            }
        }

        // Acceleration and braking
        updateVehicleSpeed(vehicle, delta);

        const radiusX = 22 + vehicle.lane;
        const radiusZ = 19 + vehicle.lane;

        const routeSpeed = Math.hypot(
            radiusX * Math.sin(vehicle.progress),
            radiusZ * Math.cos(vehicle.progress)
        );

        // Move along route
        vehicle.progress +=
            vehicle.direction *
            vehicle.speed * delta / routeSpeed;

        vehicle.progress =
            (vehicle.progress + Math.PI * 2) %
            (Math.PI * 2);

        const position = getVehicleRoute(
            vehicle,
            vehicle.progress
        );

        const nextPosition = getVehicleRoute(
            vehicle,
            vehicle.progress +
                0.01 * vehicle.direction
        );

        const direction = nextPosition
            .clone()
            .sub(position)
            .normalize();

        vehicle.group.position.copy(position);

        // Smooth vehicle rotation
        const targetYaw = Math.atan2(
            -direction.x,
            -direction.z
        );

        const angleDifference = Math.atan2(
            Math.sin(
                targetYaw - vehicle.group.rotation.y
            ),
            Math.cos(
                targetYaw - vehicle.group.rotation.y
            )
        );

        vehicle.group.rotation.y +=
            angleDifference *
            (1 - Math.exp(-15 * delta));

        // Calculate steering angle
        const curvature =
            radiusX * radiusZ /
            Math.pow(routeSpeed, 3);

        const steeringAngle =
            -vehicle.direction *
            Math.atan(2.7 * curvature);

        // Wheel rotation and steering
        for (const wheel of vehicle.wheels) {
            wheel.rolling.rotation.x -=
                vehicle.speed * delta / 0.40;

            if (wheel.front) {
                wheel.steering.rotation.y =
                    THREE.MathUtils.lerp(
                        wheel.steering.rotation.y,
                        vehicle.speed > 0.01
                            ? steeringAngle
                            : 0,
                        1 - Math.exp(-10 * delta)
                    );
            }
        }

        vehicle.group.updateMatrixWorld(true);
    }
}

// Resolve vehicle impacts
function resolveVehicleCollisions() {
    if (!vehicleMode || !playerAlive) return;

    for (const vehicle of vehicles) {
        if (!overlapsVehicle(
            vehicle,
            player.position.x,
            player.position.z
        )) {
            continue;
        }

        // Moving vehicles knock down the player
        if (
            vehicle.speed >=
            knockdownSettings.minimumImpactSpeed
        ) {
            knockDownPlayer();
        }

        const local = vehicle.group.worldToLocal(
            player.position.clone()
        );

        const halfWidth =
            vehicleCollision.halfWidth +
            playerRadius + 0.05;

        const halfLength =
            vehicleCollision.halfLength +
            playerRadius + 0.05;

        // Find a position outside the vehicle
        const candidates = [
            new THREE.Vector3(
                halfWidth, local.y, local.z
            ),

            new THREE.Vector3(
                -halfWidth, local.y, local.z
            ),

            new THREE.Vector3(
                local.x, local.y, halfLength
            ),

            new THREE.Vector3(
                local.x, local.y, -halfLength
            )
        ];

        candidates.sort((a, b) =>
            a.distanceToSquared(local) -
            b.distanceToSquared(local)
        );

        for (const candidate of candidates) {
            const world =
                vehicle.group.localToWorld(
                    candidate
                );

            if (canMoveTo(world.x, world.z)) {
                player.position.x = world.x;
                player.position.z = world.z;

                velocity.set(0, 0, 0);
                movementSpeed = 0;

                break;
            }
        }
    }
}

// Vehicle and occupant damage

function damageVehiclePart(part) {
    const vehicle = part.userData.vehicle;
    const occupant = part.userData.occupant;

    if (!vehicle.active || vehicle.cleared) return;

    // Vehicles cannot take damage
    if (!occupant || !occupant.active) return;

    let damage = weaponDamage[currentWeapon];

    hitmarkerTimer = 0.15;

    if (
        part.userData.vehiclePart ===
        'occupantHead'
    ) {
        damage *= botSettings.headshotMultiplier;
        headshots++;
    }

    occupant.health -= damage;

    if (occupant.health <= 0) {
        occupant.active = false;

        for (const bodyPart of occupant.parts) {
            bodyPart.visible = false;
        }

        occupantKills++;
        kills++;

        // Check if both occupants are eliminated
        const allOccupantsDead =
            vehicle.occupants.every(
                occupant => !occupant.active
            );

        if (allOccupantsDead) {
            vehicle.cleared = true;

            vehicle.despawnTimer =
                vehicleSettings.despawnTime;

            vehicleKills++;
        }
    }
}

// Despawn cleared vehicle
function despawnVehicle(vehicle) {
    vehicle.active = false;
    vehicle.group.visible = false;

    vehicle.respawnTimer =
        vehicleSettings.respawnTime;
}

// Respawn vehicle
function respawnVehicle(vehicle) {
    vehicle.cleared = false;
    vehicle.despawnTimer = 0;

    vehicle.active = true;
    vehicle.respawnTimer = 0;

    vehicle.progress =
        Math.random() * Math.PI * 2;

    vehicle.speed = 0;

    vehicle.targetSpeed =
        THREE.MathUtils.randFloat(
            vehicleSettings.minSpeed,
            vehicleSettings.maxSpeed
        );

    vehicle.speedChangeTimer =
        THREE.MathUtils.randFloat(
            vehicleSettings.minSpeedChangeTime,
            vehicleSettings.maxSpeedChangeTime
        );

    // Restore occupants
    for (const occupant of vehicle.occupants) {
        occupant.health =
            vehicleSettings.occupantHealth;

        occupant.active = true;

        for (const part of occupant.parts) {
            part.visible = true;
        }
    }

    // Reset wheels
    for (const wheel of vehicle.wheels) {
        wheel.rolling.rotation.x = 0;
        wheel.steering.rotation.y = 0;
    }

    const position = getVehicleRoute(
        vehicle,
        vehicle.progress
    );

    const nextPosition = getVehicleRoute(
        vehicle,
        vehicle.progress +
            0.01 * vehicle.direction
    );

    const direction = nextPosition
        .clone()
        .sub(position)
        .normalize();

    vehicle.group.position.copy(position);

    vehicle.group.rotation.y = Math.atan2(
        -direction.x,
        -direction.z
    );

    vehicle.group.visible = vehicleMode;

    vehicle.group.updateMatrixWorld(true);
}

// Get active vehicle hitboxes
function getActiveVehicleHitboxes() {
    if (!vehicleMode) return [];

    return vehicleHitboxes.filter(part => {
        const vehicle = part.userData.vehicle;
        const occupant = part.userData.occupant;

        return vehicle.active &&
            (!occupant || occupant.active);
    });
}

// Solid vehicle surfaces
function getVehicleObstacles() {
    return getActiveVehicleHitboxes().filter(
        part => !part.userData.occupant
    );
}

// Spawn vehicles
createVehicle(0x3366aa, 0, 0);
createVehicle(0xcc3333, 2.1, 3);
createVehicle(0xdddddd, 4.2, 6);

// Initialize vehicle positions
for (const vehicle of vehicles) {
    respawnVehicle(vehicle);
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
    if (!isPlaying()) return;
    if (
        event.button === 2 &&
        playerAlive &&
        !knockedDown &&
        isWeaponEquipped()
    ) {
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
    if (!isPlaying()) return;
    if (
        event.code === 'KeyQ' &&
        !event.repeat &&
        playerAlive &&
        !knockedDown &&
        isWeaponEquipped()
    ) {
        aiming = !aiming;
    }
});

// Camera transition
let cameraDistance = normalCamera.distance;
let cameraShoulder = normalCamera.shoulder;
let cameraHeight = normalCamera.height;

function updateCamera(delta) {
    const settings = knockedDown
        ? {
            distance: 3.2,
            shoulder: 0.55,
            height: 0.85,
            fov: 65
        }
        : aiming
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

    // Weapon follows camera independently
    weapon.rotation.x = pitch;
    weapon.rotation.y = yaw - bodyYaw;

    const offset = new THREE.Vector3(
        cameraShoulder, 0, cameraDistance
    );

    const rotation = new THREE.Euler(
        pitch, yaw, 0, 'YXZ'
    );

    offset.applyEuler(rotation);

    // Camera pivot
    const pivot = player.position.clone();
    pivot.y += cameraHeight +
        bodyBob * (aiming ? 0.1 : 0.4);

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
    
        ...colliders
            .filter(isActiveCollider)
            .map(c => c.mesh),
    
        ...getVehicleObstacles()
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

// Clear current input
function clearInputs() {
    for (const key of Object.keys(keys)) {
        keys[key] = false;
    }

    firing = false;
    aiming = false;
}

// Reset session statistics
function resetSessionStats() {
    shots = 0;
    totalHits = 0;
    kills = 0;
    headshots = 0;

    botKills = 0;
    vehicleKills = 0;
    occupantKills = 0;

    playerDeaths = 0;
}

// Clear bullet effects
function clearBulletEffects() {
    for (const marker of hitMarkers) {
        scene.remove(marker);
        marker.geometry.dispose();
        marker.material.dispose();
    }

    hitMarkers.length = 0;

    for (const tracer of tracers) {
        scene.remove(tracer.mesh);
        tracer.mesh.geometry.dispose();
        tracer.mesh.material.dispose();
    }

    tracers.length = 0;

    flashTimer = 0;
    muzzleFlash.visible = false;
    muzzleLight.visible = false;

    hitmarkerTimer = 0;
    damageFlashTimer = 0;

    damageOverlay.style.opacity = 0;

    updateHitmarker(0);
}

// Reset the complete training session
function resetTrainingSession() {
    clearInputs();
    resetSessionStats();
    clearBulletEffects();

    // Restore all weapon ammunition
    for (let i = 0; i < weapons.length; i++) {
        weaponInventory[i].ammo =
            weapons[i].magazineSize;

        weaponInventory[i].reserveAmmo =
            weapons[i].reserve;
    }

    currentWeapon = 0;
    weaponSettings = weapons[0];

    sprayIndex = 0;
    timeSinceShot = 1;
    weaponKick = 0;

    unlimitedAmmo = false;

    respawnPlayer();

    // Reset stationary targets
    for (const collider of colliders) {
        const target = collider.mesh;

        if (!target.userData.isTarget) {
            continue;
        }

        target.userData.health =
            target.userData.maxHealth;

        target.userData.active = true;
        target.userData.respawnTimer = 0;
    }

    // Reset infantry
    for (const bot of bots) {
        bot.active = true;

        bot.health = botSettings.health;
        bot.respawnTimer = 0;

        bot.group.position.set(
            bot.spawnX, 0, bot.spawnZ
        );

        bot.fireTimer = 1;
        bot.reactionTimer = 0;

        bot.weapon.visible = combatMode;

        chooseBotDirection(bot);

        bot.group.updateMatrixWorld(true);
    }

    // Reset vehicles
    for (const vehicle of vehicles) {
        respawnVehicle(vehicle);
    }

    applyTrainingMode();

    // Reset camera and animation
    cameraDistance = normalCamera.distance;
    cameraShoulder = normalCamera.shoulder;
    cameraHeight = normalCamera.height;

    animationBlend = 0;
    bodyBob = 0;
    weaponBob = 0;

    sprinting = false;
    movementState = 'Idle';

    updateCharacterAnimation(0);
    updateCamera(0);

    clock.getDelta();
}


// Update visible interface
function updateGameInterface() {
    const playing = gameState === 'playing';
    const paused = gameState === 'paused';
    const menu = gameState === 'menu';

    mainMenu.classList.toggle(
        'hidden', !menu
    );

    pauseMenu.classList.toggle(
        'hidden', !paused
    );

    hud.classList.toggle(
        'hidden', !playing
    );

    crosshair.classList.toggle(
        'hidden', !playing
    );

    pauseButton.classList.toggle(
        'hidden', !playing
    );

    document.body.classList.toggle(
        'playing', playing
    );
}

// Release captured mouse
function releaseMouse() {
    if (
        document.pointerLockElement &&
        document.exitPointerLock
    ) {
        document.exitPointerLock();
    }
}

// Start a new session
function startTraining() {
    trainingMode = selectedTrainingMode;

    combatMode =
        selectedCombatMode &&
        (trainingMode === 0 || trainingMode === 2);

    resetTrainingSession();

    gameState = 'playing';

    updateGameInterface();
}

// Pause gameplay
function pauseTraining() {
    if (!isPlaying()) return;

    gameState = 'paused';

    clearInputs();
    releaseMouse();

    updateGameInterface();
}

// Resume gameplay
function resumeTraining() {
    if (gameState !== 'paused') return;

    clearInputs();

    clock.getDelta();

    gameState = 'playing';

    updateGameInterface();
}

// Restart the current session
function restartTraining() {
    resetTrainingSession();

    gameState = 'playing';

    updateGameInterface();
}

// Return to main menu
function returnToMainMenu() {
    gameState = 'menu';

    clearInputs();
    releaseMouse();

    updateGameInterface();
}

// Update selected menu options
function updateMenuSelection() {
    document.querySelectorAll('.mode-card')
        .forEach(button => {
            const mode =
                Number(button.dataset.mode);

            button.classList.toggle(
                'selected',
                mode === selectedTrainingMode
            );
        });

    const combatAvailable =
        selectedTrainingMode === 0 ||
        selectedTrainingMode === 2;

    if (!combatAvailable) {
        selectedCombatMode = false;
    }

    document.querySelectorAll('.combat-option')
        .forEach(button => {
            const combat =
                button.dataset.combat === 'true';

            button.classList.toggle(
                'selected',
                combat === selectedCombatMode
            );

            button.disabled =
                combat && !combatAvailable;
        });
}

// Training mode selection
document.querySelectorAll('.mode-card')
    .forEach(button => {
        button.addEventListener('click', () => {
            selectedTrainingMode =
                Number(button.dataset.mode);

            updateMenuSelection();
        });
    });

// Combat selection
document.querySelectorAll('.combat-option')
    .forEach(button => {
        button.addEventListener('click', () => {
            selectedCombatMode =
                button.dataset.combat === 'true';

            updateMenuSelection();
        });
    });

// Menu button events
document.getElementById('startButton')
    .addEventListener('click', startTraining);

document.getElementById('resumeButton')
    .addEventListener('click', resumeTraining);

document.getElementById('restartButton')
    .addEventListener('click', restartTraining);

document.getElementById('mainMenuButton')
    .addEventListener('click', returnToMainMenu);

pauseButton.addEventListener(
    'click', pauseTraining
);

// Pause keyboard shortcut
window.addEventListener('keydown', event => {
    if (event.repeat) return;

    if (
        event.code === 'Escape' ||
        event.code === 'KeyP'
    ) {
        event.preventDefault();

        if (gameState === 'playing') {
            pauseTraining();

        } else if (gameState === 'paused') {
            resumeTraining();
        }
    }
});

// Automatically pause if leaving the page
document.addEventListener(
    'visibilitychange',
    () => {
        if (document.hidden && isPlaying()) {
            pauseTraining();
        }
    }
);

// Temporary weapon HUD illustrations
const weaponIcons = [

    // Rifle
    `<svg viewBox="0 0 120 45">
        <path
            d="M5 17 H40 V12 H70 V17
               H85 L110 12 V25
               L88 27 L72 22 H55
               L48 40 L36 35 L43 23 H5 Z"
            fill="#30342f"
        />
        <rect
            x="0" y="16"
            width="20" height="3"
            fill="#222"
        />
        <path
            d="M75 17 H85 L110 12
               V25 L88 27 L75 22 Z"
            fill="#79553b"
        />
        <path
            d="M60 23 L65 35 H71
               L66 23 Z"
            fill="#292929"
        />
    </svg>`,

    // SMG
    `<svg viewBox="0 0 120 45">
        <path
            d="M20 13 H85 V25 H60
               L57 40 H46 L49 25 H20 Z"
            fill="#30332f"
        />
        <rect
            x="4" y="16"
            width="20" height="5"
            fill="#252525"
        />
        <path
            d="M85 17 H112 V21 H85 Z"
            fill="#303030"
        />
        <rect
            x="65" y="24"
            width="10" height="15"
            fill="#353535"
        />
    </svg>`,

    // Pistol
    `<svg viewBox="0 0 120 45">
        <path
            d="M28 8 H95 V20 H67
               L61 40 H45 L50 20 H28 Z"
            fill="#30332f"
        />
        <rect
            x="32" y="9"
            width="60" height="4"
            fill="#50534e"
        />
    </svg>`
];

// Temporary equipment illustrations
const equipmentIcons = {

    armor: `<svg viewBox="0 0 40 45">
        <path
            d="M10 5 H30 L34 12
               V35 L28 40 H12
               L6 35 V12 Z"
            fill="#8799aa"
            stroke="#c2ccd5"
            stroke-width="1.5"
        />
        <path
            d="M12 10 H28 V32 H12 Z"
            fill="#617587"
        />
        <path
            d="M12 15 H28 M12 22 H28"
            stroke="#aab9c5"
            stroke-width="1"
        />
    </svg>`,

    stim: `<svg viewBox="0 0 40 45">
        <g transform="rotate(35 20 22)">
            <rect
                x="14" y="10"
                width="12" height="23"
                rx="2"
                fill="#d7b34e"
                stroke="#f2dc85"
            />
            <rect
                x="18" y="4"
                width="4" height="7"
                fill="#cccccc"
            />
            <rect
                x="11" y="9"
                width="18" height="3"
                fill="#aaaaaa"
            />
            <rect
                x="17" y="14"
                width="6" height="14"
                fill="#f0d77a"
            />
            <path
                d="M20 33 V42"
                stroke="#dddddd"
                stroke-width="2"
            />
        </g>
    </svg>`
};

// Build inventory interface
function initializeInventoryHUD() {
    inventoryBar.innerHTML = '';

    inventorySlots.length = 0;
    equipmentSlots.length = 0;

    for (let i = 0; i < 6; i++) {
        const item =
            document.createElement('div');

        item.className = 'inventory-item';

        const slot =
            document.createElement('div');

        slot.className = 'inventory-slot';

        const key =
            document.createElement('div');

        key.className = 'slot-key';
        key.textContent = i + 1;

        // Weapon slots
        if (i < 2) {
            slot.innerHTML = `
                <div class="reload-fill"></div>

                <div class="weapon-icon">
                    ${weaponIcons[i] || ''}
                </div>

                <div class="slot-ammo"></div>
            `;

            inventorySlots.push({
                slot: slot,

                fill: slot.querySelector(
                    '.reload-fill'
                ),

                ammo: slot.querySelector(
                    '.slot-ammo'
                )
            });

        // Equipment slots
        } else if (i === 2 || i === 3) {

            slot.classList.add('utility');

            const type = i === 2
                ? 'armor'
                : 'stim';

            slot.innerHTML = `
                <div class="reload-fill"></div>

                <div class="equipment-icon">
                    ${equipmentIcons[type]}
                </div>

                <div class="equipment-count"></div>
            `;

            equipmentSlots.push({
                index: i,
                type: type,
                slot: slot,

                fill: slot.querySelector(
                    '.reload-fill'
                ),

                count: slot.querySelector(
                    '.equipment-count'
                )
            });

        // Empty slots
        } else {

            slot.classList.add(
                'utility', 'empty'
            );

            slot.innerHTML = `
                <div class="empty-icon">×</div>
            `;
        }

        item.appendChild(slot);
        item.appendChild(key);

        inventoryBar.appendChild(item);
    }
}

// Update gameplay HUD
function updateGameplayHUD() {

    // Health
    const healthPercent =
        THREE.MathUtils.clamp(
            playerHealth, 0, 100
        );

    healthFill.style.width =
        healthPercent + '%';

    // Armor
    updateArmorHUD();

    // Weapon inventory
    for (
        let i = 0;
        i < inventorySlots.length;
        i++
    ) {
        const item = inventorySlots[i];

        const selected =
            i === equippedSlot;

        const current =
            i === currentWeapon;

        item.slot.classList.toggle(
            'selected', selected
        );

        // Current weapon uses live ammo
        const magazine = current
            ? ammo
            : weaponInventory[i].ammo;

        const reserve = current
            ? reserveAmmo
            : weaponInventory[i].reserveAmmo;

        const ammoText = unlimitedAmmo
            ? '∞'
            : magazine + '|' + reserve;

        if (
            item.ammo.textContent !== ammoText
        ) {
            item.ammo.textContent = ammoText;
        }

        item.ammo.classList.toggle(
            'low',
            magazine === 0 && !unlimitedAmmo
        );

        let fillPercent = selected ? 8 : 0;

        // Reload animation
        if (selected && reloading) {
            const reloadProgress =
                1 - (
                    reloadTimer /
                    weaponSettings.reloadTime
                );

            fillPercent =
                THREE.MathUtils.clamp(
                    reloadProgress, 0, 1
                ) * 100;
        }

        item.fill.style.height =
            fillPercent + '%';
    }

    // Equipment inventory
    for (const item of equipmentSlots) {
        const selected =
            item.index === equippedSlot;

        const count = item.type === 'armor'
            ? armorPlates
            : stimShots;

        item.slot.classList.toggle(
            'selected', selected
        );

        item.slot.classList.toggle(
            'depleted', count <= 0
        );

        item.count.textContent = count;

        item.fill.style.height =
            selected ? '8%' : '0%';
    }

    // Player status
    if (!playerAlive) {
        playerStatus.textContent =
            'RESPAWNING IN ' +
            Math.max(
                0, playerRespawnTimer
            ).toFixed(1);

    } else if (knockedDown) {

        playerStatus.textContent =
            'GETTING UP';

    } else {

        playerStatus.textContent = '';
    }
}

// Toggle debugging information
window.addEventListener('keydown', event => {

    if (!isPlaying()) return;
    if (event.repeat) return;

    if (
        event.code === 'F2' ||
        event.code === 'KeyI'
    ) {
        event.preventDefault();

        showDebugHud = !showDebugHud;

        debugHud.classList.toggle(
            'hidden',
            !showDebugHud
        );
    }
});

// Temporary armor testing controls
window.addEventListener('keydown', event => {
    if (!isPlaying()) return;
    if (!playerAlive) return;
    if (event.repeat) return;

    // Cycle armor tiers
    if (event.code === 'KeyJ') {
        setArmorTier(
            (armorTier + 1) % 5
        );
    }

    // Take 25 test damage
    if (event.code === 'KeyK') {
        damagePlayer(25);
    }

    // Restore armor
    if (event.code === 'KeyL') {
        playerArmor = getMaxArmor();
    }
});

// Game loop
function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(
        clock.getDelta(), 0.05
    );

    // Freeze simulation outside gameplay
    if (!isPlaying()) {
        renderer.render(scene, camera);
        return;
    }

    updatePlayerCombat(delta);
    updateKnockdown(delta);
    
    if (playerAlive) {
        if (!knockedDown) {
            updateMovement(delta);
        }
    
        updatePhysics(delta);
    }
    
    updateVehicles(delta);
    resolveVehicleCollisions();
    
    updateCharacterAnimation(delta);
    updateCamera(delta);
    updateBots(delta);
    updateWeapon(delta);
    updateTargets(delta);
    updateHitmarker(delta);
    updateGameplayHUD();

    const locked =
        document.pointerLockElement ===
        renderer.domElement;

    debugHud.innerHTML =
        'RunLab - Training Arena' +
        
        '<br>Practice: ' +
            trainingModes[trainingMode] +
        
        '<br>Knockdown: ' +
            (knockedDown
                ? knockdownTimer.toFixed(1) + 's'
                : 'NO') +

        '<br>Training: ' +
            (combatMode ? 'COMBAT' : 'PASSIVE') +

        '<br>Difficulty: ' +
            difficulties[difficulty].name +

        '<br>Health: ' +
            playerHealth + ' / 100' +
        
        '<br>Armor tier: ' + armorTier +

        '<br>Armor: ' +
            playerArmor + ' / ' + getMaxArmor() +
        
        '<br>Armor plates: ' + armorPlates +
        
        '<br>Stim shots: ' + stimShots +
        
        '<br>Equipped: ' +
            (equippedSlot === 2
                ? 'Armor plate'
                : equippedSlot === 3
                    ? 'Stim shot'
                    : weaponSettings.name) +
        '<br>Player: ' +
            (!playerAlive
                ? 'Respawning (' +
                    Math.max(
                        0, playerRespawnTimer
                    ).toFixed(1) + 's)'
                : spawnProtection > 0
                    ? 'Protected'
                    : 'Alive') +

        '<br>Deaths: ' + playerDeaths +

        '<br>Weapon: ' + weaponSettings.name +

        '<br>Mode: ' +
            (weaponSettings.automatic
                ? 'AUTO'
                : 'SEMI') +

        '<br>Aiming: ' +
            (aiming ? 'YES' : 'NO') +

        '<br>Ammo: ' +
            (unlimitedAmmo
                ? 'Unlimited'
                : ammo + ' / ' + reserveAmmo) +

        '<br>Status: ' +
            (reloading
                ? 'Reloading (' +
                    reloadTimer.toFixed(1) + 's)'
                : ammo === 0 && !unlimitedAmmo
                    ? 'EMPTY - Press R'
                    : 'Ready') +

        '<br>Movement: ' + movementState +

        '<br>Speed: ' +
            movementSpeed.toFixed(2) + ' m/s' +

        '<br>Shots fired: ' + shots +
        '<br>Hits: ' + totalHits +
        '<br>Kills: ' + kills +
        '<br>Bot kills: ' + botKills +
        '<br>Headshots: ' + headshots +
        '<br>Vehicles: ' +
            (vehicleMode ? 'ON' : 'OFF') +
        
        '<br>Vehicle kills: ' + vehicleKills +
        
        '<br>Occupant kills: ' + occupantKills +
        
        '<br>Active vehicles: ' +
            (vehicleMode
                ? vehicles.filter(v => v.active).length
                : 0) +
            ' / ' + vehicles.length +
        '<br>Active bots: ' +
            (infantryMode
                ? bots.filter(bot => bot.active).length
                : 0) +
            ' / ' + bots.length +

        '<br>Accuracy: ' +
            (shots > 0
                ? (totalHits / shots * 100).toFixed(1)
                : '0.0') + '%' +

        '<br>Audio: ' +
            (audioContext
                ? audioContext.state
                : 'Not initialized') +

        '<br>Mouse locked: ' +
            (locked ? 'YES' : 'NO') +

        '<br>WASD | Shift | Space | Q | R' +
        '<br>1: Rifle | 2: SMG | 3: Armor | 4: Stim' +
        '<br>J: Armor Tier | K: Damage | L: Restore' +
        '<br>U: Unlimited Ammo | T: Reset Stats' +
        '<br>B: Combat | N: Difficulty | H: Heal' +
        '<br>V: Cycle Training Mode' +
        '<br>P / Esc: Pause';

    renderer.render(scene, camera);
}

initializeInventoryHUD();
initializeArmorHUD();

applyTrainingMode();

updateMenuSelection();
updateGameInterface();

updateCamera(0);

updateGameplayHUD();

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




