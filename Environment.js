// Environment.js - World generation and management
class Environment {
    constructor(scene) {
        this.scene = scene;
        this.planet = null;
        this.spaceStation = null;
        this.asteroids = [];
        this.stars = null;
    }
    
    async generate() {
        this.createSpace();
        this.createPlanet();
        this.createSpaceStation();
        this.createAsteroids();
    }
    
    createSpace() {
        // Starfield background
        const starsGeometry = new THREE.BufferGeometry();
        const starPositions = [];
        
        for (let i = 0; i < 10000; i++) {
            const x = (Math.random() - 0.5) * 4000;
            const y = (Math.random() - 0.5) * 4000;
            const z = (Math.random() - 0.5) * 4000;
            starPositions.push(x, y, z);
        }
        
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
        
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 2,
            sizeAttenuation: true
        });
        
        this.stars = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(this.stars);
        
        // Add space fog
        this.scene.fog = new THREE.FogExp2(0x000033, 0.0003);
        this.scene.background = new THREE.Color(0x000011);
    }
    
    createPlanet() {
        const planetGroup = new THREE.Group();
        
        // Planet surface
        const planetGeometry = new THREE.CylinderGeometry(250, 250, 5, 64);
        const planetMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x228B22,
            emissive: 0x001100,
            flatShading: false
        });
        const planetMesh = new THREE.Mesh(planetGeometry, planetMaterial);
        planetMesh.receiveShadow = true;
        planetMesh.rotation.x = 0;
        planetMesh.position.y = -2.5;
        planetGroup.add(planetMesh);
        
        // Add texture variation with displaced vertices
        const positions = planetGeometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const y = positions.getY(i);
            const noise = Math.sin(i * 0.1) * Math.cos(i * 0.15) * 2;
            positions.setY(i, y + noise);
        }
        positions.needsUpdate = true;
        planetGeometry.computeVertexNormals();
        
        // Grid lines for sci-fi look
        const gridHelper = new THREE.PolarGridHelper(250, 16, 8, 64, 0x00ff00, 0x004400);
        gridHelper.position.y = 0.1;
        planetGroup.add(gridHelper);
        
        // Add some surface features (rocks, structures)
        this.addSurfaceFeatures(planetGroup);
        
        this.planet = planetGroup;
        this.scene.add(planetGroup);
    }
    
    addSurfaceFeatures(planetGroup) {
        const featureCount = 50;
        
        for (let i = 0; i < featureCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = 50 + Math.random() * 180;
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;
            
            // Random feature type
            const type = Math.floor(Math.random() * 3);
            let feature;
            
            if (type === 0) {
                // Rock
                const size = 2 + Math.random() * 4;
                const geometry = new THREE.DodecahedronGeometry(size);
                const material = new THREE.MeshPhongMaterial({ 
                    color: 0x666666,
                    flatShading: true
                });
                feature = new THREE.Mesh(geometry, material);
                feature.castShadow = true;
            } else if (type === 1) {
                // Crystal
                const size = 3 + Math.random() * 5;
                const geometry = new THREE.ConeGeometry(size * 0.5, size, 6);
                const material = new THREE.MeshPhongMaterial({ 
                    color: 0x00ffff,
                    emissive: 0x004444,
                    shininess: 100,
                    transparent: true,
                    opacity: 0.8
                });
                feature = new THREE.Mesh(geometry, material);
                feature.castShadow = true;
                
                // Add glow
                const light = new THREE.PointLight(0x00ffff, 0.5, 20);
                light.position.y = size / 2;
                feature.add(light);
            } else {
                // Structure
                const height = 5 + Math.random() * 10;
                const geometry = new THREE.BoxGeometry(2, height, 2);
                const material = new THREE.MeshPhongMaterial({ 
                    color: 0x444444,
                    emissive: 0x111111
                });
                feature = new THREE.Mesh(geometry, material);
                feature.position.y = height / 2;
                feature.castShadow = true;
            }
            
            feature.position.x = x;
            feature.position.z = z;
            feature.rotation.y = Math.random() * Math.PI * 2;
            
            planetGroup.add(feature);
        }
    }
    
    createSpaceStation() {
        const stationGroup = new THREE.Group();
        
        // Central hub
        const hubGeometry = new THREE.SphereGeometry(15, 16, 16);
        const hubMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x888888,
            emissive: 0x222222
        });
        const hub = new THREE.Mesh(hubGeometry, hubMaterial);
        hub.castShadow = true;
        stationGroup.add(hub);
        
        // Rings
        const ringCount = 3;
        for (let i = 0; i < ringCount; i++) {
            const radius = 20 + i * 8;
            const ringGeometry = new THREE.TorusGeometry(radius, 2, 8, 32);
            const ringMaterial = new THREE.MeshPhongMaterial({ 
                color: 0x666666,
                emissive: 0x111111
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.3;
            ring.rotation.y = (Math.random() - 0.5) * 0.3;
            ring.castShadow = true;
            stationGroup.add(ring);
        }
        
        // Docking arms
        for (let i = 0; i < 4; i++) {
            const armGeometry = new THREE.CylinderGeometry(1, 1, 30, 8);
            const armMaterial = new THREE.MeshPhongMaterial({ 
                color: 0x555555,
                emissive: 0x111111
            });
            const arm = new THREE.Mesh(armGeometry, armMaterial);
            arm.rotation.z = Math.PI / 2;
            arm.rotation.y = (Math.PI / 2) * i;
            arm.position.x = Math.cos((Math.PI / 2) * i) * 15;
            arm.position.z = Math.sin((Math.PI / 2) * i) * 15;
            arm.castShadow = true;
            stationGroup.add(arm);
            
            // End cap
            const capGeometry = new THREE.BoxGeometry(4, 4, 4);
            const cap = new THREE.Mesh(capGeometry, armMaterial);
            cap.position.x = Math.cos((Math.PI / 2) * i) * 30;
            cap.position.z = Math.sin((Math.PI / 2) * i) * 30;
            cap.castShadow = true;
            stationGroup.add(cap);
        }
        
        // Lights
        const lightPositions = [
            [0, 20, 0],
            [0, -20, 0],
            [30, 0, 0],
            [-30, 0, 0],
            [0, 0, 30],
            [0, 0, -30]
        ];
        
        lightPositions.forEach(pos => {
            const light = new THREE.PointLight(0x00ff00, 1, 50);
            light.position.set(pos[0], pos[1], pos[2]);
            stationGroup.add(light);
        });
        
        // Position station in space
        stationGroup.position.set(-400, 200, -400);
        
        this.spaceStation = stationGroup;
        this.scene.add(stationGroup);
        
        // Add rotation animation
        this.animateStation();
    }
    
    animateStation() {
        if (!this.spaceStation) return;
        
        const animate = () => {
            this.spaceStation.rotation.y += 0.001;
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    createAsteroids() {
        const asteroidCount = 100;
        
        for (let i = 0; i < asteroidCount; i++) {
            const size = 5 + Math.random() * 15;
            const geometry = new THREE.DodecahedronGeometry(size, 0);
            
            // Deform for irregular shape
            const positions = geometry.attributes.position;
            for (let j = 0; j < positions.count; j++) {
                const x = positions.getX(j);
                const y = positions.getY(j);
                const z = positions.getZ(j);
                const noise = 0.8 + Math.random() * 0.4;
                positions.setX(j, x * noise);
                positions.setY(j, y * noise);
                positions.setZ(j, z * noise);
            }
            positions.needsUpdate = true;
            geometry.computeVertexNormals();
            
            const material = new THREE.MeshPhongMaterial({ 
                color: 0x555555,
                flatShading: true,
                emissive: 0x111111
            });
            
            const asteroid = new THREE.Mesh(geometry, material);
            asteroid.castShadow = true;
            
            // Random position in space
            const angle = Math.random() * Math.PI * 2;
            const distance = 400 + Math.random() * 1000;
            const height = (Math.random() - 0.5) * 500;
            
            asteroid.position.set(
                Math.cos(angle) * distance,
                height,
                Math.sin(angle) * distance
            );
            
            asteroid.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );
            
            // Add rotation
            asteroid.rotationSpeed = {
                x: (Math.random() - 0.5) * 0.01,
                y: (Math.random() - 0.5) * 0.01,
                z: (Math.random() - 0.5) * 0.01
            };
            
            this.asteroids.push(asteroid);
            this.scene.add(asteroid);
        }
        
        // Animate asteroids
        this.animateAsteroids();
    }
    
    animateAsteroids() {
        const animate = () => {
            this.asteroids.forEach(asteroid => {
                asteroid.rotation.x += asteroid.rotationSpeed.x;
                asteroid.rotation.y += asteroid.rotationSpeed.y;
                asteroid.rotation.z += asteroid.rotationSpeed.z;
            });
            requestAnimationFrame(animate);
        };
        animate();
    }
}

// ============================================
// EASY MAP EXPANSION SECTION
// ============================================
// To add new planets or environments:
// 1. Create a new method like createSecondPlanet()
// 2. Call it from generate()
// 3. Customize colors, sizes, and features
// 
// Example:
// createSecondPlanet() {
//     const planet = new THREE.Mesh(
//         new THREE.SphereGeometry(200, 32, 32),
//         new THREE.MeshPhongMaterial({ color: 0xff4444 })
//     );
//     planet.position.set(1000, 0, 1000);
//     this.scene.add(planet);
// }
