// SpaceShip.js - Spaceship controller
class SpaceShip {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        
        // Physics
        this.velocity = new THREE.Vector3();
        this.angularVelocity = new THREE.Vector3();
        this.thrust = 50;
        this.maxSpeed = 100;
        this.turnSpeed = 2;
        this.drag = 0.98;
        
        // Combat
        this.lastShot = 0;
        this.fireRate = 0.2;
        
        this.initMesh();
    }
    
    initMesh() {
        // Create a spaceship mesh
        const shipGroup = new THREE.Group();
        
        // Main body (fuselage)
        const bodyGeometry = new THREE.CylinderGeometry(0.5, 1, 4, 8);
        const bodyMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x4444ff,
            emissive: 0x000044,
            shininess: 100
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.z = Math.PI / 2; // Point forward
        body.castShadow = true;
        body.receiveShadow = true;
        shipGroup.add(body);
        
        // Cockpit
        const cockpitGeometry = new THREE.SphereGeometry(0.7, 8, 8);
        const cockpitMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x00ffff,
            emissive: 0x004444,
            transparent: true,
            opacity: 0.7
        });
        const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
        cockpit.position.x = 1.5;
        cockpit.scale.set(1, 0.8, 0.8);
        shipGroup.add(cockpit);
        
        // Wings
        const wingGeometry = new THREE.BoxGeometry(0.5, 4, 2);
        const wingMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x4444ff,
            emissive: 0x000044
        });
        
        const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        leftWing.position.set(-0.5, 0, 2.5);
        leftWing.castShadow = true;
        shipGroup.add(leftWing);
        
        const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        rightWing.position.set(-0.5, 0, -2.5);
        rightWing.castShadow = true;
        shipGroup.add(rightWing);
        
        // Engine exhausts
        const exhaustGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.8, 6);
        const exhaustMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xff4444,
            emissive: 0xff0000
        });
        
        const leftExhaust = new THREE.Mesh(exhaustGeometry, exhaustMaterial);
        leftExhaust.rotation.z = Math.PI / 2;
        leftExhaust.position.set(-2, 0, 1.5);
        shipGroup.add(leftExhaust);
        
        const rightExhaust = new THREE.Mesh(exhaustGeometry, exhaustMaterial);
        rightExhaust.rotation.z = Math.PI / 2;
        rightExhaust.position.set(-2, 0, -1.5);
        shipGroup.add(rightExhaust);
        
        // Engine glow
        const engineLight1 = new THREE.PointLight(0xff4400, 2, 10);
        engineLight1.position.set(-2.5, 0, 1.5);
        shipGroup.add(engineLight1);
        
        const engineLight2 = new THREE.PointLight(0xff4400, 2, 10);
        engineLight2.position.set(-2.5, 0, -1.5);
        shipGroup.add(engineLight2);
        
        this.mesh = shipGroup;
        this.scene.add(this.mesh);
    }
    
    spawn(position) {
        this.mesh.position.copy(position);
        this.velocity.set(0, 0, 0);
        this.angularVelocity.set(0, 0, 0);
    }
    
    update(delta, keys, mouse) {
        // Get forward direction
        const forward = new THREE.Vector3(1, 0, 0);
        forward.applyQuaternion(this.mesh.quaternion);
        
        const up = new THREE.Vector3(0, 1, 0);
        up.applyQuaternion(this.mesh.quaternion);
        
        const right = new THREE.Vector3(0, 0, 1);
        right.applyQuaternion(this.mesh.quaternion);
        
        // Thrust controls
        if (keys['KeyW']) {
            this.velocity.add(forward.clone().multiplyScalar(this.thrust * delta));
        }
        if (keys['KeyS']) {
            this.velocity.sub(forward.clone().multiplyScalar(this.thrust * delta * 0.5));
        }
        
        // Vertical movement
        if (keys['Space']) {
            this.velocity.add(up.clone().multiplyScalar(this.thrust * delta * 0.5));
        }
        if (keys['ShiftLeft']) {
            this.velocity.sub(up.clone().multiplyScalar(this.thrust * delta * 0.5));
        }
        
        // Rotation with keys
        if (keys['KeyA']) {
            this.angularVelocity.y += this.turnSpeed * delta;
        }
        if (keys['KeyD']) {
            this.angularVelocity.y -= this.turnSpeed * delta;
        }
        
        // Mouse rotation (pitch and yaw)
        if (mouse.x !== 0 || mouse.y !== 0) {
            this.angularVelocity.y -= mouse.x * 0.001;
            this.angularVelocity.x -= mouse.y * 0.001;
        }
        
        // Apply angular velocity
        const rotationQuaternion = new THREE.Quaternion();
        rotationQuaternion.setFromEuler(new THREE.Euler(
            this.angularVelocity.x * delta,
            this.angularVelocity.y * delta,
            this.angularVelocity.z * delta,
            'XYZ'
        ));
        this.mesh.quaternion.multiply(rotationQuaternion);
        
        // Apply drag
        this.angularVelocity.multiplyScalar(this.drag);
        
        // Limit speed
        if (this.velocity.length() > this.maxSpeed) {
            this.velocity.normalize().multiplyScalar(this.maxSpeed);
        }
        
        // Apply velocity drag
        this.velocity.multiplyScalar(this.drag);
        
        // Update position
        this.mesh.position.add(this.velocity.clone().multiplyScalar(delta));
        
        // Keep ship in bounds (soft boundary)
        const maxDistance = 2000;
        if (this.mesh.position.length() > maxDistance) {
            const direction = this.mesh.position.clone().normalize();
            this.mesh.position.copy(direction.multiplyScalar(maxDistance));
            this.velocity.set(0, 0, 0);
        }
    }
    
    shoot(weapon) {
        const now = Date.now() / 1000;
        if (now - this.lastShot < this.fireRate) return;
        
        this.lastShot = now;
        
        // Create two projectiles (dual cannons)
        const positions = [
            new THREE.Vector3(1.5, 0, 1),
            new THREE.Vector3(1.5, 0, -1)
        ];
        
        const forward = new THREE.Vector3(1, 0, 0);
        forward.applyQuaternion(this.mesh.quaternion);
        
        positions.forEach(offset => {
            const worldOffset = offset.clone().applyQuaternion(this.mesh.quaternion);
            const projectile = this.createProjectile(worldOffset, forward, weapon);
            
            if (this.scene.parent && this.scene.parent.game) {
                this.scene.parent.game.addProjectile(projectile);
            } else if (window.game) {
                window.game.addProjectile(projectile);
            }
        });
    }
    
    createProjectile(offset, direction, weapon) {
        const geometry = new THREE.SphereGeometry(0.3);
        const material = new THREE.MeshBasicMaterial({ 
            color: weapon.color || 0x00ff00,
            emissive: weapon.color || 0x00ff00
        });
        const projectile = new THREE.Mesh(geometry, material);
        
        projectile.position.copy(this.mesh.position).add(offset);
        
        // Add ship velocity to projectile
        projectile.velocity = direction.clone()
            .multiplyScalar(150)
            .add(this.velocity.clone());
        
        projectile.owner = this;
        projectile.damage = weapon.damage;
        projectile.lifetime = 8;
        
        // Add glow
        const light = new THREE.PointLight(weapon.color || 0x00ff00, 2, 15);
        projectile.add(light);
        
        return projectile;
    }
    
    destroy() {
        this.scene.remove(this.mesh);
    }
}
