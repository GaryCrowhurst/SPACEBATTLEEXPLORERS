# 🎨 CUSTOMIZATION GUIDE

## Quick Changes for Beginners

### 🎨 Change Colors

#### Player Color
**File:** `js/Player.js` (Line ~48)
```javascript
const material = new THREE.MeshPhongMaterial({ 
    color: 0x00ff00,  // Change this! (0xff0000 = red, 0x0000ff = blue)
    emissive: 0x003300
});
```

#### Spaceship Color
**File:** `js/SpaceShip.js` (Line ~36)
```javascript
const bodyMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x4444ff,  // Change this!
    emissive: 0x000044
});
```

#### Space Background
**File:** `js/Environment.js` (Line ~36)
```javascript
this.scene.background = new THREE.Color(0x000011);  // Change this!
```

### ⚡ Change Game Speed

#### Player Movement
**File:** `js/Player.js` (Line ~25)
```javascript
this.speed = 15;        // Normal speed (try 25 for fast!)
this.sprintSpeed = 25;  // Sprint speed (try 40!)
this.jumpForce = 8;     // Jump height (try 12!)
```

#### Ship Speed
**File:** `js/SpaceShip.js` (Line ~10)
```javascript
this.thrust = 50;      // Acceleration (try 100!)
this.maxSpeed = 100;   // Top speed (try 200!)
this.turnSpeed = 2;    // Turn rate (try 4!)
```

### 💪 Change Starting Stats

**File:** `js/Player.js` (Line ~16)
```javascript
this.health = 100;      // Starting health (try 200!)
this.maxHealth = 100;
this.shield = 100;      // Starting shield (try 200!)
this.maxShield = 100;
this.rank = 1;          // Starting rank (try 5 for testing!)
```

### 🔫 Change Weapon Damage

**File:** `js/Weapon.js` (Line ~49)
```javascript
'laser': {
    name: 'Laser Blaster',
    color: 0x00ff00,
    damage: 10,         // Change this! (try 50 for powerful!)
    fireRate: 0.3       // Lower = faster (try 0.1!)
}
```

## Intermediate Changes

### 🎁 Change Chest Spawn

**File:** `js/Game.js` (Line ~147)
```javascript
this.spawnChests(10);  // Number of chests (try 20 or 50!)
```

**File:** `js/Game.js` (Lines ~150-180)
Change chest spawn locations:
```javascript
// More chests on planet
if (Math.random() > 0.3) {  // Change 0.5 to 0.3
    // On planet
}
```

### 🌟 Add More Asteroids

**File:** `js/Environment.js` (Line ~203)
```javascript
const asteroidCount = 100;  // Try 200 or 500!
```

### 🚀 Change Starting Position

**File:** `js/SpaceShip.js` - spawn method (Line ~77)
```javascript
spawn(position) {
    // Start higher in space
    position.y = 500;  // Change from 100 to 500!
    this.mesh.position.copy(position);
}
```

## Advanced Customizations

### 🎮 Add New Weapon Type

**File:** `js/Weapon.js`

Add to WeaponFactory (Line ~80):
```javascript
'rocket': {
    name: 'Rocket Launcher',
    color: 0xff8800,     // Orange
    damage: 75,          // High damage
    fireRate: 1.0        // Slow fire rate
}
```

Then in `js/Player.js` (Line ~357), use it:
```javascript
const newWeapon = WeaponFactory.createWeapon('rocket', tier);
```

### 🗺️ Add a Second Planet

**File:** `js/Environment.js`

Add this method:
```javascript
createSecondPlanet() {
    const planet = new THREE.Mesh(
        new THREE.CylinderGeometry(200, 200, 5, 64),
        new THREE.MeshPhongMaterial({ 
            color: 0xff4444,  // Red planet
            emissive: 0x220000
        })
    );
    planet.position.set(1500, 0, 1500);  // Far away
    planet.receiveShadow = true;
    this.scene.add(planet);
    return planet;
}
```

Call it from `generate()` (Line ~14):
```javascript
async generate() {
    this.createSpace();
    this.createPlanet();
    this.createSecondPlanet();  // Add this!
    this.createSpaceStation();
    this.createAsteroids();
}
```

### 🎵 Change Sound Effects

**File:** `js/AudioManager.js`

Modify any sound (example: shoot sound, Line ~24):
```javascript
createShootSound() {
    const duration = 0.2;
    const frequency = 800;  // Change pitch (higher = higher pitch)
    
    // Change to 'sine' for softer, 'sawtooth' for harsher
    oscillator.type = 'square';
}
```

### 💥 Add Bigger Explosions

**File:** `js/Player.js` - in the shoot() method

Add explosion on projectile hit:
```javascript
createProjectile() {
    // ... existing code ...
    
    // Make projectile bigger for visual impact
    const geometry = new THREE.SphereGeometry(0.5);  // Change from 0.2!
    
    // Add more glow
    const light = new THREE.PointLight(this.currentWeapon.color || 0x00ff00, 2, 20);
}
```

### 🎯 Add Power-Up System

**File:** Create new file `js/PowerUp.js`:
```javascript
class PowerUp extends Chest {
    constructor(scene, position, type) {
        super(scene, position);
        this.powerUpType = type;  // 'speed', 'damage', 'health'
        
        // Change color based on type
        if (type === 'speed') {
            this.glow.material.color.setHex(0x00ffff);
        } else if (type === 'damage') {
            this.glow.material.color.setHex(0xff0000);
        }
    }
    
    apply(player) {
        switch(this.powerUpType) {
            case 'speed':
                player.speed *= 1.5;
                break;
            case 'damage':
                player.currentWeapon.damage *= 2;
                break;
            case 'health':
                player.health = player.maxHealth;
                break;
        }
    }
}
```

### 🤖 Add Simple AI Enemies

**File:** Create new file `js/Enemy.js`:
```javascript
class Enemy extends Player {
    constructor(game, name) {
        super(game, name);
        this.isAI = true;
        this.mesh.material.color.setHex(0xff0000);  // Red color
    }
    
    update(delta, keys, mouse) {
        // Simple AI: move towards player
        if (this.game.player) {
            const direction = new THREE.Vector3()
                .subVectors(this.game.player.mesh.position, this.mesh.position)
                .normalize();
            
            // Move towards player
            this.velocity.x = direction.x * this.speed;
            this.velocity.z = direction.z * this.speed;
            
            // Shoot at player occasionally
            if (Math.random() < 0.01) {
                this.shoot();
            }
        }
        
        // Call parent update for physics
        super.updateOnFoot(delta, keys || {}, mouse || {x: 0, y: 0});
    }
}
```

Then in `js/Game.js`, spawn enemies:
```javascript
spawnEnemies(count) {
    for (let i = 0; i < count; i++) {
        const enemy = new Enemy(this, `Enemy${i}`);
        const angle = Math.random() * Math.PI * 2;
        const distance = 100 + Math.random() * 100;
        enemy.mesh.position.set(
            Math.cos(angle) * distance,
            5,
            Math.sin(angle) * distance
        );
        this.scene.add(enemy.mesh);
        this.players.set(`enemy${i}`, enemy);
    }
}
```

Call it from `startGame()`:
```javascript
this.initPlayer(playerName);
this.spawnEnemies(3);  // Add this line!
```

## 🎨 Visual Upgrades

### Add Ship Trails

**File:** `js/SpaceShip.js` - in update method:
```javascript
// Add at end of update()
if (this.velocity.length() > 10) {
    const trail = new THREE.Mesh(
        new THREE.SphereGeometry(0.5),
        new THREE.MeshBasicMaterial({ 
            color: 0xff4400,
            transparent: true,
            opacity: 0.6
        })
    );
    trail.position.copy(this.mesh.position);
    this.scene.add(trail);
    
    // Fade out trail
    setTimeout(() => this.scene.remove(trail), 500);
}
```

### Add Starfield Animation

**File:** `js/Environment.js` - add to createSpace:
```javascript
// After creating stars
this.animateStars();
```

Add new method:
```javascript
animateStars() {
    const animate = () => {
        this.stars.rotation.y += 0.0001;
        requestAnimationFrame(animate);
    };
    animate();
}
```

## 📝 Tips for Customization

1. **Always make backups** before changing code
2. **Test small changes** one at a time
3. **Use browser console** (F12) to check for errors
4. **Start simple** and gradually add complexity
5. **Copy-paste carefully** - indentation matters!

## 🆘 Common Mistakes

❌ **Wrong:** `color: #ff0000` (CSS style)
✅ **Right:** `color: 0xff0000` (Three.js hex)

❌ **Wrong:** Changing only one value
✅ **Right:** Change both `value` and `maxValue`

❌ **Wrong:** Forgetting to call new functions
✅ **Right:** Add to `generate()` or `startGame()`

---

**Remember:** The best way to learn is by experimenting! 🚀

Start with small color changes, then work your way up to adding new features!
