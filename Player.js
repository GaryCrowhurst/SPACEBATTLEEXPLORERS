// Player.js - Player controller
class Player {
    constructor(game, name) {
        this.game = game;
        this.name = name;
        this.mesh = null;
        this.ship = null;
        this.inShip = true; // Start in ship
        
        // Stats
        this.health = 100;
        this.maxHealth = 100;
        this.shield = 100;
        this.maxShield = 100;
        this.rank = 1;
        this.score = 0;
        
        // Movement
        this.velocity = new THREE.Vector3();
        this.rotation = { x: 0, y: 0 };
        this.speed = 15;
        this.sprintSpeed = 25;
        this.jumpForce = 8;
        this.isGrounded = false;
        this.gravity = -20;
        
        // Weapon
        this.currentWeapon = null;
        this.weapons = [];
        
        // Timers
        this.shieldRegenTimer = 0;
        this.invulnerableTimer = 0;
        
        this.initMesh();
        this.initWeapons();
    }
    
    initMesh() {
        // Create a simple character mesh (capsule)
        const geometry = new THREE.CapsuleGeometry(0.5, 1.5, 8, 16);
        const material = new THREE.MeshPhongMaterial({ 
            color: 0x00ff00,
            emissive: 0x003300
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        
        // Add a "head" marker
        const headGeometry = new THREE.SphereGeometry(0.3);
        const headMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x00ffff,
            emissive: 0x004444
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 1.5;
        this.mesh.add(head);
    }
    
    initWeapons() {
        // Start with basic laser blaster
        this.weapons.push(new Weapon('Laser Blaster', 1, 10, 0.3, true));
        this.currentWeapon = this.weapons[0];
    }
    
    spawn() {
        // Create starting ship
        this.ship = new SpaceShip(this.game.scene);
        this.ship.spawn(new THREE.Vector3(0, 100, 0));
        
        // Put player in ship
        this.enterShip();
    }
    
    update(delta, keys, mouse) {
        if (this.inShip) {
            this.updateInShip(delta, keys, mouse);
        } else {
            this.updateOnFoot(delta, keys, mouse);
        }
        
        // Update timers
        this.shieldRegenTimer -= delta;
        this.invulnerableTimer -= delta;
        
        // Shield regeneration
        if (this.shieldRegenTimer <= 0 && this.shield < this.maxShield) {
            this.shield = Math.min(this.shield + delta * 10, this.maxShield);
        }
        
        // Toggle ship entry/exit
        if (keys['KeyF'] && !this.lastF) {
            if (this.inShip) {
                this.exitShip();
            } else {
                this.tryEnterShip();
            }
            this.game.updateControlsDisplay();
        }
        this.lastF = keys['KeyF'];
    }
    
    updateInShip(delta, keys, mouse) {
        if (!this.ship) return;
        
        this.ship.update(delta, keys, mouse);
        
        // Update player mesh position to match ship
        this.mesh.position.copy(this.ship.mesh.position);
        this.mesh.visible = false; // Hide player model when in ship
    }
    
    updateOnFoot(delta, keys, mouse) {
        this.mesh.visible = true;
        
        // Mouse look
        if (mouse.x !== 0 || mouse.y !== 0) {
            this.rotation.y -= mouse.x * 0.002;
            this.rotation.x -= mouse.y * 0.002;
            this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x));
        }
        
        // Movement input
        const moveSpeed = keys['ShiftLeft'] ? this.sprintSpeed : this.speed;
        const forward = new THREE.Vector3();
        const right = new THREE.Vector3();
        
        forward.set(-Math.sin(this.rotation.y), 0, -Math.cos(this.rotation.y));
        right.set(Math.cos(this.rotation.y), 0, -Math.sin(this.rotation.y));
        
        const moveDirection = new THREE.Vector3();
        
        if (keys['KeyW']) moveDirection.add(forward);
        if (keys['KeyS']) moveDirection.sub(forward);
        if (keys['KeyD']) moveDirection.add(right);
        if (keys['KeyA']) moveDirection.sub(right);
        
        if (moveDirection.length() > 0) {
            moveDirection.normalize();
            this.velocity.x = moveDirection.x * moveSpeed;
            this.velocity.z = moveDirection.z * moveSpeed;
        } else {
            this.velocity.x *= 0.8; // Friction
            this.velocity.z *= 0.8;
        }
        
        // Jumping
        if (keys['Space'] && this.isGrounded) {
            this.velocity.y = this.jumpForce;
            this.isGrounded = false;
        }
        
        // Gravity
        if (!this.isGrounded) {
            this.velocity.y += this.gravity * delta;
        }
        
        // Apply velocity
        this.mesh.position.add(this.velocity.clone().multiplyScalar(delta));
        
        // Ground collision (simple)
        const groundLevel = this.getGroundLevel(this.mesh.position);
        if (this.mesh.position.y <= groundLevel) {
            this.mesh.position.y = groundLevel;
            this.velocity.y = 0;
            this.isGrounded = true;
        } else {
            this.isGrounded = false;
        }
        
        // Keep player above absolute ground
        if (this.mesh.position.y < -10) {
            this.mesh.position.y = 100;
            this.velocity.set(0, 0, 0);
        }
    }
    
    getGroundLevel(position) {
        // Check if on planet surface (simple distance check)
        const distanceFromCenter = Math.sqrt(position.x * position.x + position.z * position.z);
        
        if (distanceFromCenter < 250) {
            return 0; // On planet surface
        } else {
            return -1000; // In space (no ground)
        }
    }
    
    shoot() {
        if (!this.currentWeapon) return;
        
        if (this.inShip && this.ship) {
            this.ship.shoot(this.currentWeapon);
        } else {
            const canShoot = this.currentWeapon.shoot();
            if (canShoot) {
                this.createProjectile();
                this.game.audioManager.play('shoot');
            }
        }
    }
    
    createProjectile() {
        // Create projectile
        const geometry = new THREE.SphereGeometry(0.2);
        const material = new THREE.MeshBasicMaterial({ 
            color: this.currentWeapon.color || 0x00ff00,
            emissive: this.currentWeapon.color || 0x00ff00
        });
        const projectile = new THREE.Mesh(geometry, material);
        
        // Position at player's "gun"
        projectile.position.copy(this.game.camera.position);
        
        // Direction from camera
        const direction = new THREE.Vector3();
        this.game.camera.getWorldDirection(direction);
        
        // Add velocity
        projectile.velocity = direction.multiplyScalar(100);
        projectile.owner = this;
        projectile.damage = this.currentWeapon.damage * this.rank;
        projectile.lifetime = 5; // seconds
        
        // Add glow
        const light = new THREE.PointLight(this.currentWeapon.color || 0x00ff00, 1, 10);
        projectile.add(light);
        
        this.game.addProjectile(projectile);
    }
    
    enterShip() {
        if (!this.ship) return;
        
        this.inShip = true;
        this.mesh.visible = false;
        this.mesh.position.copy(this.ship.mesh.position);
    }
    
    exitShip() {
        if (!this.ship) return;
        
        this.inShip = false;
        this.mesh.visible = true;
        
        // Place player near ship
        const exitOffset = new THREE.Vector3(5, 0, 0);
        exitOffset.applyQuaternion(this.ship.mesh.quaternion);
        this.mesh.position.copy(this.ship.mesh.position).add(exitOffset);
        
        // Zero velocity
        this.velocity.set(0, 0, 0);
    }
    
    tryEnterShip() {
        if (!this.ship) return;
        
        const distance = this.mesh.position.distanceTo(this.ship.mesh.position);
        if (distance < 10) {
            this.enterShip();
            this.game.showMessage('Entered Ship', 1000);
        } else {
            this.game.showMessage('Too far from ship!', 1500);
        }
    }
    
    collectChest(chest) {
        // Rank up
        this.rank++;
        
        // Upgrade stats
        this.maxHealth += 20;
        this.health = this.maxHealth;
        this.maxShield += 20;
        this.shield = this.maxShield;
        
        // Add new weapon or upgrade existing
        if (this.rank % 2 === 0 && this.rank <= 10) {
            const newWeapon = this.createUpgradedWeapon();
            this.weapons.push(newWeapon);
            this.currentWeapon = newWeapon;
        } else {
            // Upgrade current weapon
            this.currentWeapon.upgrade();
        }
        
        // Increase speed
        this.speed += 1;
        this.sprintSpeed += 1.5;
        
        // Add score
        this.addScore(50);
    }
    
    createUpgradedWeapon() {
        const tier = Math.floor(this.rank / 2);
        const weaponNames = [
            'Laser Blaster',
            'Plasma Rifle',
            'Ion Cannon',
            'Photon Destroyer',
            'Quantum Disruptor'
        ];
        
        const weaponColors = [
            0x00ff00,
            0x00ffff,
            0xff00ff,
            0xffff00,
            0xff0000
        ];
        
        const name = weaponNames[Math.min(tier, weaponNames.length - 1)];
        const color = weaponColors[Math.min(tier, weaponColors.length - 1)];
        const damage = 10 + tier * 5;
        const fireRate = 0.3 - tier * 0.03;
        
        return new Weapon(name, color, damage, Math.max(fireRate, 0.1), false, 100);
    }
    
    takeDamage(amount) {
        if (this.invulnerableTimer > 0) return;
        
        // Shield absorbs first
        if (this.shield > 0) {
            const shieldDamage = Math.min(amount, this.shield);
            this.shield -= shieldDamage;
            amount -= shieldDamage;
            this.shieldRegenTimer = 3; // Delay shield regen
        }
        
        // Then health
        if (amount > 0) {
            this.health -= amount;
            
            if (this.health <= 0) {
                this.die();
            }
        }
    }
    
    die() {
        this.health = 0;
        this.game.showMessage('You were eliminated!', 3000);
        
        // Respawn after delay
        setTimeout(() => this.respawn(), 3000);
    }
    
    respawn() {
        this.health = this.maxHealth;
        this.shield = this.maxShield;
        this.invulnerableTimer = 3;
        
        // Random spawn position
        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 100;
        this.mesh.position.set(
            Math.cos(angle) * distance,
            5,
            Math.sin(angle) * distance
        );
        
        this.velocity.set(0, 0, 0);
        
        // Respawn ship nearby
        if (this.ship) {
            this.ship.mesh.position.copy(this.mesh.position);
            this.ship.mesh.position.y += 20;
        }
        
        this.game.showMessage('Respawned!', 2000);
    }
    
    addScore(points) {
        this.score += points;
    }
}
