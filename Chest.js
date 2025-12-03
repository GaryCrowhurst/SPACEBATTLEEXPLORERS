// Chest.js - Loot chest system
class Chest {
    constructor(scene, position) {
        this.scene = scene;
        this.position = position;
        this.mesh = null;
        this.opened = false;
        this.animationTime = 0;
        
        this.initMesh();
    }
    
    initMesh() {
        const chestGroup = new THREE.Group();
        
        // Chest base
        const baseGeometry = new THREE.BoxGeometry(2, 1.5, 1.5);
        const baseMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x8B4513,
            emissive: 0x2d1b05
        });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.castShadow = true;
        base.receiveShadow = true;
        chestGroup.add(base);
        
        // Chest lid
        const lidGeometry = new THREE.BoxGeometry(2, 0.3, 1.5);
        const lidMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xA0522D,
            emissive: 0x3d2010
        });
        const lid = new THREE.Mesh(lidGeometry, lidMaterial);
        lid.position.y = 0.9;
        lid.castShadow = true;
        chestGroup.add(lid);
        this.lid = lid;
        
        // Gold bands
        const bandGeometry = new THREE.BoxGeometry(2.1, 0.2, 0.2);
        const bandMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xFFD700,
            emissive: 0x886600,
            shininess: 100
        });
        
        const band1 = new THREE.Mesh(bandGeometry, bandMaterial);
        band1.position.z = -0.6;
        chestGroup.add(band1);
        
        const band2 = new THREE.Mesh(bandGeometry, bandMaterial);
        band2.position.z = 0.6;
        chestGroup.add(band2);
        
        // Lock
        const lockGeometry = new THREE.BoxGeometry(0.3, 0.4, 0.4);
        const lock = new THREE.Mesh(lockGeometry, bandMaterial);
        lock.position.set(1.1, 0, 0);
        chestGroup.add(lock);
        
        // Glow effect
        const glowGeometry = new THREE.SphereGeometry(1.5);
        const glowMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xFFD700,
            transparent: true,
            opacity: 0.2
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.scale.set(1, 0.5, 1);
        chestGroup.add(glow);
        this.glow = glow;
        
        // Point light
        const light = new THREE.PointLight(0xFFD700, 1, 20);
        light.position.y = 2;
        chestGroup.add(light);
        this.light = light;
        
        // Position the chest
        chestGroup.position.copy(this.position);
        
        this.mesh = chestGroup;
        this.scene.add(chestGroup);
        
        // Add floating animation
        this.originalY = this.position.y;
    }
    
    update(delta) {
        if (!this.mesh) return;
        
        this.animationTime += delta;
        
        if (!this.opened) {
            // Floating animation
            this.mesh.position.y = this.originalY + Math.sin(this.animationTime * 2) * 0.3;
            
            // Rotation
            this.mesh.rotation.y += delta * 0.5;
            
            // Pulsing glow
            if (this.glow) {
                this.glow.material.opacity = 0.2 + Math.sin(this.animationTime * 3) * 0.1;
            }
            
            // Pulsing light
            if (this.light) {
                this.light.intensity = 1 + Math.sin(this.animationTime * 3) * 0.5;
            }
        }
    }
    
    open() {
        if (this.opened) return;
        
        this.opened = true;
        
        // Animate lid opening
        if (this.lid) {
            const startRotation = this.lid.rotation.x;
            const targetRotation = -Math.PI / 2;
            let progress = 0;
            
            const animateLid = () => {
                progress += 0.05;
                if (progress >= 1) progress = 1;
                
                this.lid.rotation.x = startRotation + (targetRotation - startRotation) * progress;
                this.lid.position.z = -0.5 * progress;
                
                if (progress < 1) {
                    requestAnimationFrame(animateLid);
                }
            };
            
            animateLid();
        }
        
        // Particle effect
        this.createParticles();
        
        // Change light color to green
        if (this.light) {
            this.light.color.setHex(0x00ff00);
        }
        
        // Fade out after some time
        setTimeout(() => {
            this.fadeOut();
        }, 2000);
    }
    
    createParticles() {
        const particleCount = 20;
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1);
            const material = new THREE.MeshBasicMaterial({ 
                color: 0xFFD700,
                transparent: true,
                opacity: 1
            });
            const particle = new THREE.Mesh(geometry, material);
            
            particle.position.copy(this.mesh.position);
            particle.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 5,
                Math.random() * 5 + 5,
                (Math.random() - 0.5) * 5
            );
            
            this.scene.add(particle);
            particles.push(particle);
        }
        
        // Animate particles
        let time = 0;
        const animateParticles = () => {
            time += 0.016;
            
            particles.forEach(particle => {
                particle.position.add(particle.velocity.clone().multiplyScalar(0.016));
                particle.velocity.y -= 10 * 0.016; // Gravity
                particle.material.opacity = Math.max(0, 1 - time / 2);
            });
            
            if (time < 2) {
                requestAnimationFrame(animateParticles);
            } else {
                particles.forEach(p => this.scene.remove(p));
            }
        };
        
        animateParticles();
    }
    
    fadeOut() {
        let opacity = 1;
        const fadeInterval = setInterval(() => {
            opacity -= 0.05;
            
            this.mesh.children.forEach(child => {
                if (child.material) {
                    if (child.material.transparent !== undefined) {
                        child.material.opacity = opacity;
                    } else {
                        child.material.transparent = true;
                        child.material.opacity = opacity;
                    }
                }
            });
            
            if (opacity <= 0) {
                clearInterval(fadeInterval);
                this.scene.remove(this.mesh);
            }
        }, 50);
    }
    
    destroy() {
        if (this.mesh) {
            this.scene.remove(this.mesh);
        }
    }
}

// Update all chests (call this from main game loop if needed)
function updateChests(chests, delta) {
    chests.forEach(chest => chest.update(delta));
}
