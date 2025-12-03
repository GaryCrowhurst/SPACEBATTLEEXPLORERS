// AudioManager.js - Sound effects system
class AudioManager {
    constructor() {
        this.sounds = new Map();
        this.enabled = true;
        this.volume = 0.5;
        
        this.initSounds();
    }
    
    initSounds() {
        // Create Web Audio API context
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioContext = new AudioContext();
        
        // Generate procedural sounds
        this.createShootSound();
        this.createHitSound();
        this.createChestSound();
        this.createExplosionSound();
        this.createJumpSound();
        
        console.log('Audio Manager initialized');
    }
    
    // Generate laser shoot sound
    createShootSound() {
        const duration = 0.2;
        const frequency = 800;
        
        this.sounds.set('shoot', {
            generate: () => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(
                    frequency * 0.5,
                    this.audioContext.currentTime + duration
                );
                
                gainNode.gain.setValueAtTime(this.volume * 0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + duration
                );
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + duration);
            }
        });
    }
    
    // Generate hit/damage sound
    createHitSound() {
        const duration = 0.15;
        
        this.sounds.set('hit', {
            generate: () => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(
                    50,
                    this.audioContext.currentTime + duration
                );
                
                gainNode.gain.setValueAtTime(this.volume * 0.5, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + duration
                );
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + duration);
            }
        });
    }
    
    // Generate chest opening sound
    createChestSound() {
        const duration = 0.5;
        
        this.sounds.set('chest', {
            generate: () => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(
                    800,
                    this.audioContext.currentTime + duration
                );
                
                gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(
                    this.volume * 0.4,
                    this.audioContext.currentTime + 0.1
                );
                gainNode.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + duration
                );
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + duration);
            }
        });
    }
    
    // Generate explosion sound
    createExplosionSound() {
        const duration = 0.8;
        
        this.sounds.set('explosion', {
            generate: () => {
                // Use noise for explosion
                const bufferSize = this.audioContext.sampleRate * duration;
                const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
                const data = buffer.getChannelData(0);
                
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
                }
                
                const noise = this.audioContext.createBufferSource();
                noise.buffer = buffer;
                
                const gainNode = this.audioContext.createGain();
                gainNode.gain.setValueAtTime(this.volume * 0.6, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + duration
                );
                
                // Low-pass filter for rumble
                const filter = this.audioContext.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(500, this.audioContext.currentTime);
                filter.frequency.exponentialRampToValueAtTime(
                    50,
                    this.audioContext.currentTime + duration
                );
                
                noise.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                noise.start(this.audioContext.currentTime);
            }
        });
    }
    
    // Generate jump sound
    createJumpSound() {
        const duration = 0.2;
        
        this.sounds.set('jump', {
            generate: () => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(
                    600,
                    this.audioContext.currentTime + duration
                );
                
                gainNode.gain.setValueAtTime(this.volume * 0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + duration
                );
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + duration);
            }
        });
    }
    
    play(soundName) {
        if (!this.enabled) return;
        
        const sound = this.sounds.get(soundName);
        if (sound && sound.generate) {
            // Resume audio context if needed (browser autoplay policy)
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            
            sound.generate();
        }
    }
    
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }
    
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// ============================================
// SOUND EXPANSION GUIDE
// ============================================
//
// To add custom sound files:
//
// 1. Load audio files:
//    async loadSound(name, url) {
//        const response = await fetch(url);
//        const arrayBuffer = await response.arrayBuffer();
//        const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
//        this.sounds.set(name, { buffer: audioBuffer });
//    }
//
// 2. Play loaded sounds:
//    playLoaded(name) {
//        const sound = this.sounds.get(name);
//        if (!sound.buffer) return;
//        
//        const source = this.audioContext.createBufferSource();
//        source.buffer = sound.buffer;
//        const gainNode = this.audioContext.createGain();
//        gainNode.gain.value = this.volume;
//        source.connect(gainNode);
//        gainNode.connect(this.audioContext.destination);
//        source.start();
//    }
//
// 3. Add background music:
//    playMusic(url, loop = true) {
//        const audio = new Audio(url);
//        audio.loop = loop;
//        audio.volume = this.volume * 0.5;
//        audio.play();
//        this.backgroundMusic = audio;
//    }
//
// 4. Free sound resources:
//    - Freesound.org
//    - OpenGameArt.org
//    - Zapsplat.com
//    - Mixkit.co
