// Game.js - Main game engine
class Game {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.player = null;
        this.environment = null;
        this.networkManager = null;
        this.audioManager = null;
        
        this.players = new Map(); // Other players
        this.chests = [];
        this.projectiles = [];
        
        this.clock = new THREE.Clock();
        this.isRunning = false;
        this.isPaused = false;
        
        // Input state
        this.keys = {};
        this.mouse = { x: 0, y: 0, locked: false };
        
        // UI Elements
        this.initUIElements();
        
        // Bind methods
        this.update = this.update.bind(this);
        this.onKeyDown = this.onKeyDown.bind(this);
        this.onKeyUp = this.onKeyUp.bind(this);
        this.onMouseMove = this.onMouseMove.bind(this);
        this.onMouseDown = this.onMouseDown.bind(this);
        this.onPointerLockChange = this.onPointerLockChange.bind(this);
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    initUIElements() {
        this.ui = {
            startMenu: document.getElementById('start-menu'),
            startButton: document.getElementById('start-button'),
            playerNameInput: document.getElementById('player-name'),
            hud: document.getElementById('hud'),
            crosshair: document.getElementById('crosshair'),
            killFeed: document.getElementById('kill-feed'),
            minimap: document.getElementById('minimap'),
            controlsHelp: document.getElementById('controls-help'),
            messageOverlay: document.getElementById('message-overlay'),
            playerNameDisplay: document.getElementById('player-name-display'),
            modeDisplay: document.getElementById('mode-display'),
            rankDisplay: document.getElementById('rank-display'),
            healthBar: document.getElementById('health-bar'),
            shieldBar: document.getElementById('shield-bar'),
            weaponDisplay: document.getElementById('weapon-display'),
            ammoDisplay: document.getElementById('ammo-display'),
            scoreDisplay: document.getElementById('score-display'),
            modeControls: document.getElementById('mode-controls')
        };
    }
    
    setupEventListeners() {
        // Start button
        this.ui.startButton.addEventListener('click', () => this.startGame());
        
        // Keyboard
        document.addEventListener('keydown', this.onKeyDown);
        document.addEventListener('keyup', this.onKeyUp);
        
        // Mouse
        document.addEventListener('mousemove', this.onMouseMove);
        document.addEventListener('mousedown', this.onMouseDown);
        
        // Pointer lock
        document.addEventListener('pointerlockchange', this.onPointerLockChange);
        document.addEventListener('mozpointerlockchange', this.onPointerLockChange);
        document.addEventListener('webkitpointerlockchange', this.onPointerLockChange);
        
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    async startGame() {
        const playerName = this.ui.playerNameInput.value || 'Pilot';
        
        // Hide start menu
        this.ui.startMenu.classList.add('hidden');
        
        // Show game UI
        this.ui.hud.classList.remove('hidden');
        this.ui.crosshair.classList.remove('hidden');
        this.ui.killFeed.classList.remove('hidden');
        this.ui.minimap.classList.remove('hidden');
        this.ui.controlsHelp.classList.remove('hidden');
        
        // Initialize game
        this.initThree();
        this.initManagers();
        await this.initEnvironment();
        this.initPlayer(playerName);
        
        // Request pointer lock
        document.body.requestPointerLock();
        
        // Start game loop
        this.isRunning = true;
        this.update();
        
        console.log('Game started!');
    }
    
    initThree() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000033, 0.0008);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            10000
        );
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('gameCanvas').appendChild(this.renderer.domElement);
        
        // Lights
        const ambientLight = new THREE.AmbientLight(0x404040, 1);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(100, 200, 100);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.far = 1000;
        this.scene.add(directionalLight);
        
        // Point light for space atmosphere
        const pointLight = new THREE.PointLight(0x4444ff, 0.5, 500);
        pointLight.position.set(0, 100, 0);
        this.scene.add(pointLight);
    }
    
    initManagers() {
        this.networkManager = new NetworkManager(this);
        this.audioManager = new AudioManager();
    }
    
    async initEnvironment() {
        this.environment = new Environment(this.scene);
        await this.environment.generate();
        
        // Spawn chests
        this.spawnChests(10);
    }
    
    initPlayer(name) {
        this.player = new Player(this, name);
        this.player.spawn();
        
        // Update UI
        this.ui.playerNameDisplay.textContent = `Player: ${name}`;
        this.updateControlsDisplay();
    }
    
    spawnChests(count) {
        for (let i = 0; i < count; i++) {
            // Random position (some on planet, some in space)
            let position;
            if (Math.random() > 0.5) {
                // On planet
                const angle = Math.random() * Math.PI * 2;
                const distance = 50 + Math.random() * 150;
                position = new THREE.Vector3(
                    Math.cos(angle) * distance,
                    5,
                    Math.sin(angle) * distance
                );
            } else {
                // In space
                position = new THREE.Vector3(
                    (Math.random() - 0.5) * 1000,
                    100 + Math.random() * 300,
                    (Math.random() - 0.5) * 1000
                );
            }
            
            const chest = new Chest(this.scene, position);
            this.chests.push(chest);
        }
    }
    
    update() {
        if (!this.isRunning || this.isPaused) return;
        
        requestAnimationFrame(this.update);
        
        const delta = this.clock.getDelta();
        
        // Update player
        if (this.player) {
            this.player.update(delta, this.keys, this.mouse);
            this.updateCamera();
        }
        
        // Update other players
        this.players.forEach(player => player.update(delta));
        
        // Update projectiles
        this.updateProjectiles(delta);
        
        // Update chests
        this.chests.forEach(chest => chest.update(delta));
        
        // Check chest interactions
        this.checkChestInteractions();
        
        // Update HUD
        this.updateHUD();
        
        // Render
        this.renderer.render(this.scene, this.camera);
    }
    
    updateCamera() {
        if (!this.player) return;
        
        if (this.player.inShip && this.player.ship) {
            // Third-person camera for ship
            const ship = this.player.ship;
            const offset = new THREE.Vector3(0, 5, -15);
            offset.applyQuaternion(ship.mesh.quaternion);
            
            this.camera.position.copy(ship.mesh.position).add(offset);
            this.camera.lookAt(ship.mesh.position);
        } else {
            // First-person camera for on-foot
            this.camera.position.copy(this.player.mesh.position);
            this.camera.position.y += 1.6; // Eye height
            
            this.camera.rotation.order = 'YXZ';
            this.camera.rotation.y = this.player.rotation.y;
            this.camera.rotation.x = this.player.rotation.x;
        }
    }
    
    updateProjectiles(delta) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            
            proj.position.add(proj.velocity.clone().multiplyScalar(delta));
            proj.lifetime -= delta;
            
            // Remove if expired
            if (proj.lifetime <= 0) {
                this.scene.remove(proj);
                this.projectiles.splice(i, 1);
                continue;
            }
            
            // Check collisions with players
            this.players.forEach(otherPlayer => {
                if (this.checkProjectileCollision(proj, otherPlayer)) {
                    this.handleHit(proj.owner, otherPlayer, proj.damage);
                    this.scene.remove(proj);
                    this.projectiles.splice(i, 1);
                }
            });
            
            // Check collision with environment (simple ground check)
            if (proj.position.y < 0) {
                this.scene.remove(proj);
                this.projectiles.splice(i, 1);
            }
        }
    }
    
    checkProjectileCollision(projectile, target) {
        if (!target.mesh) return false;
        const distance = projectile.position.distanceTo(target.mesh.position);
        return distance < 2; // Hit radius
    }
    
    handleHit(attacker, target, damage) {
        if (target === this.player) {
            this.player.takeDamage(damage);
        }
        
        this.audioManager.play('hit');
        
        // Add to kill feed if player died
        if (target.health <= 0) {
            this.addToKillFeed(`${attacker.name} eliminated ${target.name}`);
            if (attacker === this.player) {
                this.player.addScore(100);
            }
        }
    }
    
    checkChestInteractions() {
        if (!this.player || this.keys['KeyE'] !== true) return;
        
        for (let i = this.chests.length - 1; i >= 0; i--) {
            const chest = this.chests[i];
            if (chest.opened) continue;
            
            const distance = this.player.mesh.position.distanceTo(chest.mesh.position);
            
            if (distance < 5) {
                chest.open();
                this.player.collectChest(chest);
                this.showMessage(`Chest Opened! Rank Up!`, 2000);
                this.audioManager.play('chest');
                
                // Spawn new chest somewhere else
                setTimeout(() => {
                    this.chests.splice(i, 1);
                    this.spawnChests(1);
                }, 3000);
                
                break;
            }
        }
    }
    
    updateHUD() {
        if (!this.player) return;
        
        // Mode
        this.ui.modeDisplay.textContent = this.player.inShip ? 'Mode: IN SHIP 🚀' : 'Mode: ON FOOT 👤';
        
        // Rank
        this.ui.rankDisplay.textContent = `Rank: ${this.player.rank} ${'⭐'.repeat(Math.min(this.player.rank, 5))}`;
        
        // Health
        const healthPercent = (this.player.health / this.player.maxHealth) * 100;
        this.ui.healthBar.style.width = healthPercent + '%';
        this.ui.healthBar.parentElement.querySelector('.stat-label').textContent = 
            `Health: ${Math.round(this.player.health)}`;
        
        // Shield
        const shieldPercent = (this.player.shield / this.player.maxShield) * 100;
        this.ui.shieldBar.style.width = shieldPercent + '%';
        this.ui.shieldBar.parentElement.querySelector('.stat-label').textContent = 
            `Shield: ${Math.round(this.player.shield)}`;
        
        // Weapon
        this.ui.weaponDisplay.textContent = `Weapon: ${this.player.currentWeapon.name}`;
        this.ui.ammoDisplay.textContent = this.player.currentWeapon.infiniteAmmo ? 
            'Ammo: ∞' : `Ammo: ${this.player.currentWeapon.ammo}`;
        
        // Score
        this.ui.scoreDisplay.textContent = `Score: ${this.player.score}`;
    }
    
    updateControlsDisplay() {
        if (!this.player) return;
        
        if (this.player.inShip) {
            this.ui.modeControls.innerHTML = 
                'W/S - Forward/Back<br>A/D - Turn<br>SPACE - Up | SHIFT - Down<br>CLICK - Shoot | F - Exit Ship';
        } else {
            this.ui.modeControls.innerHTML = 
                'WASD - Move<br>SPACE - Jump | SHIFT - Sprint<br>CLICK - Shoot | E - Interact<br>F - Enter Ship';
        }
    }
    
    addToKillFeed(message) {
        const notification = document.createElement('div');
        notification.className = 'kill-notification';
        notification.textContent = message;
        this.ui.killFeed.appendChild(notification);
        
        setTimeout(() => notification.remove(), 5000);
    }
    
    showMessage(text, duration = 3000) {
        this.ui.messageOverlay.textContent = text;
        this.ui.messageOverlay.classList.remove('hidden');
        
        setTimeout(() => {
            this.ui.messageOverlay.classList.add('hidden');
        }, duration);
    }
    
    // Input handlers
    onKeyDown(e) {
        this.keys[e.code] = true;
        
        // ESC to pause/unlock pointer
        if (e.code === 'Escape') {
            document.exitPointerLock();
        }
    }
    
    onKeyUp(e) {
        this.keys[e.code] = false;
    }
    
    onMouseMove(e) {
        if (!this.mouse.locked) return;
        
        this.mouse.x = e.movementX || 0;
        this.mouse.y = e.movementY || 0;
    }
    
    onMouseDown(e) {
        if (!this.mouse.locked) {
            document.body.requestPointerLock();
            return;
        }
        
        if (this.player) {
            this.player.shoot();
        }
    }
    
    onPointerLockChange() {
        this.mouse.locked = document.pointerLockElement === document.body ||
                           document.mozPointerLockElement === document.body ||
                           document.webkitPointerLockElement === document.body;
    }
    
    onWindowResize() {
        if (!this.camera || !this.renderer) return;
        
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    // Public methods for spawning objects
    addProjectile(projectile) {
        this.scene.add(projectile);
        this.projectiles.push(projectile);
    }
}

// Start game when page loads
window.addEventListener('load', () => {
    window.game = new Game();
});
