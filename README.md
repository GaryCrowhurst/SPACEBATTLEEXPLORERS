# 🚀 SPACE BATTLE EXPLORERS

A multiplayer space-themed shooting game where players can pilot spaceships, land on planets, fight on foot, and collect loot to upgrade their abilities!

## 🎮 GAME FEATURES

### Core Gameplay
- **Dual Combat Modes**: Switch between piloting spaceships in space and fighting on foot on the planet surface
- **Progression System**: Collect chests to rank up and unlock better weapons and abilities
- **Space Combat**: Dogfights with laser weapons and space physics
- **Ground Combat**: FPS-style shooting on the planet surface
- **Dynamic Environment**: Explore space, planet surfaces, asteroids, and a space station

### Current Features
✅ First-person and third-person camera modes
✅ Ship flying with physics-based movement
✅ On-foot movement with jumping and sprinting
✅ Weapon system with multiple weapon types
✅ Chest collection for progression
✅ Rank and upgrade system
✅ Procedural sound effects
✅ Beautiful space environment
✅ Kill feed and HUD
✅ Health and shield system

## 🎯 HOW TO RUN

### Option 1: Simple Local Server (Recommended)

1. **Download the game files** to a folder on your computer

2. **Start a local web server**:

   **Using Python 3:**
   ```bash
   cd space-battle-explorers
   python -m http.server 8000
   ```

   **Using Python 2:**
   ```bash
   cd space-battle-explorers
   python -m SimpleHTTPServer 8000
   ```

   **Using Node.js (http-server):**
   ```bash
   npm install -g http-server
   cd space-battle-explorers
   http-server -p 8000
   ```

   **Using PHP:**
   ```bash
   cd space-battle-explorers
   php -S localhost:8000
   ```

3. **Open your browser** and go to:
   ```
   http://localhost:8000
   ```

4. **Enter your name** and click "START GAME"

5. **Lock your mouse** by clicking anywhere in the game window

### Option 2: Direct File Opening (May have limitations)

- Simply open `index.html` in a modern browser (Chrome, Firefox, Edge)
- Note: Some features may not work due to CORS restrictions

### Option 3: Deploy to GitHub Pages

1. Push the game files to a GitHub repository
2. Enable GitHub Pages in repository settings
3. Share the URL with friends to play together (once multiplayer is added)

## 🎮 CONTROLS

### On Foot (👤 Mode)
- **W/A/S/D** - Move forward/left/back/right
- **Mouse** - Look around
- **Left Click** - Shoot
- **Space** - Jump
- **Shift** - Sprint
- **E** - Interact with chests
- **F** - Enter nearby spaceship
- **ESC** - Release mouse lock

### In Spaceship (🚀 Mode)
- **W** - Forward thrust
- **S** - Reverse thrust
- **A/D** - Turn left/right
- **Mouse** - Pitch and yaw
- **Space** - Move up
- **Shift** - Move down
- **Left Click** - Shoot lasers
- **F** - Exit spaceship
- **ESC** - Release mouse lock

## 📁 PROJECT STRUCTURE

```
space-battle-explorers/
│
├── index.html              # Main HTML file
│
└── js/
    ├── Game.js             # Main game engine
    ├── Player.js           # Player controller
    ├── SpaceShip.js        # Spaceship mechanics
    ├── Weapon.js           # Weapon system
    ├── Chest.js            # Loot system
    ├── Environment.js      # World generation
    ├── NetworkManager.js   # Multiplayer (framework)
    └── AudioManager.js     # Sound effects
```

## 🛠️ EASY EXPANSION GUIDE

### 🎨 Adding New Weapons

Edit `js/Weapon.js` and add to the `WeaponFactory`:

```javascript
'yourweapon': {
    name: 'Your Weapon Name',
    color: 0xff0000,  // Hex color
    damage: 30,
    fireRate: 0.4      // Lower = faster
}
```

### 🗺️ Adding New Planets/Maps

Edit `js/Environment.js` and add a new method:

```javascript
createNewPlanet() {
    const planet = new THREE.Mesh(
        new THREE.SphereGeometry(300, 32, 32),
        new THREE.MeshPhongMaterial({ color: 0xff4444 })
    );
    planet.position.set(2000, 0, 2000);
    this.scene.add(planet);
}
```

Then call it from the `generate()` method:
```javascript
async generate() {
    this.createSpace();
    this.createPlanet();
    this.createNewPlanet();  // Add this line
    this.createSpaceStation();
    this.createAsteroids();
}
```

### 🚀 Adding New Ship Types

Edit `js/SpaceShip.js` and create a new class:

```javascript
class FastShip extends SpaceShip {
    constructor(scene) {
        super(scene);
        this.thrust = 100;      // Faster
        this.maxSpeed = 150;
        this.turnSpeed = 3;
    }
}
```

### 🎵 Adding Custom Sounds

Edit `js/AudioManager.js` to add your own sound files:

```javascript
async loadCustomSound(name, url) {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
    this.sounds.set(name, { 
        buffer: audioBuffer,
        play: () => {
            const source = this.audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.audioContext.destination);
            source.start();
        }
    });
}
```

### 👥 Adding Real Multiplayer

The game has a multiplayer framework in `js/NetworkManager.js`. To add real networking:

#### Option 1: WebSockets (Recommended)

1. **Server Setup** (Node.js):
```javascript
// server.js
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

const players = new Map();

wss.on('connection', (ws) => {
    ws.on('message', (message) => {
        const data = JSON.parse(message);
        
        // Broadcast to all other players
        wss.clients.forEach(client => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    });
});
```

2. **Client Update** (in NetworkManager.js):
```javascript
connect(serverUrl) {
    this.socket = new WebSocket(serverUrl);
    
    this.socket.onopen = () => {
        this.connected = true;
        console.log('Connected!');
    };
    
    this.socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        this.receivePlayerData(data);
    };
}

sendPlayerData() {
    if (!this.connected) return;
    
    const data = {
        id: this.playerId,
        position: this.game.player.mesh.position,
        rotation: this.game.player.rotation
    };
    
    this.socket.send(JSON.stringify(data));
}
```

#### Option 2: PeerJS (P2P)

```javascript
// Install: npm install peerjs
const peer = new Peer();
peer.on('open', (id) => {
    console.log('My peer ID:', id);
});
```

### 🎯 Adding New Abilities

Edit `js/Player.js` to add special abilities:

```javascript
activateShield() {
    this.shield = this.maxShield;
    this.invulnerableTimer = 5;
    // Add visual effect
}

dash() {
    const forward = new THREE.Vector3(-Math.sin(this.rotation.y), 0, -Math.cos(this.rotation.y));
    this.velocity.add(forward.multiplyScalar(50));
}
```

Bind to keys in `Game.js`:
```javascript
if (keys['KeyQ']) {
    this.player.activateShield();
}
```

## 🎨 CUSTOMIZATION IDEAS

### Visual Improvements
- Add particle effects for explosions
- Implement ship trails
- Add more detailed ship models
- Create custom skybox textures
- Add weather effects on planet

### Gameplay Additions
- Boss battles
- Different game modes (Deathmatch, Capture the Flag)
- AI enemies
- More weapon types
- Power-ups beyond chests
- Team-based gameplay
- Base building

### Quality of Life
- Settings menu
- Key binding customization
- Graphics quality options
- Save/load progress
- Leaderboards
- Achievements

## 🐛 TROUBLESHOOTING

### Game doesn't load
- Make sure you're using a modern browser (Chrome, Firefox, Edge)
- Check the browser console (F12) for errors
- Ensure all files are in the correct folders

### Mouse won't lock
- Click inside the game window
- Some browsers require user interaction first
- Try pressing ESC then clicking again

### Performance issues
- Reduce the number of asteroids in Environment.js
- Lower the particle count in Chest.js
- Close other browser tabs

### Sounds don't play
- Browser autoplay policies require user interaction
- Click anywhere in the game to enable audio
- Check browser console for audio context errors

## 📚 LEARNING RESOURCES

- **Three.js Documentation**: https://threejs.org/docs/
- **Game Development**: https://developer.mozilla.org/en-US/docs/Games
- **WebGL Tutorial**: https://webglfundamentals.org/
- **Web Audio API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API

## 🌟 FUTURE ROADMAP

- [ ] Real multiplayer networking
- [ ] Mobile controls support
- [ ] VR support
- [ ] More planets and environments
- [ ] NPC enemies
- [ ] Story/campaign mode
- [ ] Ship customization
- [ ] Clan/team system
- [ ] Voice chat integration

## 📝 LICENSE

This game is provided as-is for educational purposes. Feel free to modify, expand, and use as you like!

## 🙏 CREDITS

- Built with Three.js
- Procedural audio generation with Web Audio API
- Created as a learning project

---

**Have fun exploring space! 🚀✨**

For questions or suggestions, feel free to modify and expand the game as you see fit!
