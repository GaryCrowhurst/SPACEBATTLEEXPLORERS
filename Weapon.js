// Weapon.js - Weapon system
class Weapon {
    constructor(name, color, damage, fireRate, infiniteAmmo = true, maxAmmo = 0) {
        this.name = name;
        this.color = color;
        this.damage = damage;
        this.fireRate = fireRate; // Time between shots in seconds
        this.infiniteAmmo = infiniteAmmo;
        this.maxAmmo = maxAmmo;
        this.ammo = maxAmmo;
        
        this.lastShot = 0;
        this.level = 1;
    }
    
    shoot() {
        const now = Date.now() / 1000;
        
        // Check fire rate
        if (now - this.lastShot < this.fireRate) {
            return false;
        }
        
        // Check ammo
        if (!this.infiniteAmmo) {
            if (this.ammo <= 0) {
                return false;
            }
            this.ammo--;
        }
        
        this.lastShot = now;
        return true;
    }
    
    upgrade() {
        this.level++;
        this.damage += 5;
        this.fireRate = Math.max(0.05, this.fireRate - 0.02);
        
        if (!this.infiniteAmmo) {
            this.maxAmmo += 20;
            this.ammo = this.maxAmmo;
        }
    }
    
    reload() {
        if (!this.infiniteAmmo) {
            this.ammo = this.maxAmmo;
        }
    }
    
    getStats() {
        return {
            name: this.name,
            level: this.level,
            damage: this.damage,
            fireRate: this.fireRate,
            ammo: this.infiniteAmmo ? 'Infinite' : `${this.ammo}/${this.maxAmmo}`
        };
    }
}

// ============================================
// WEAPON TEMPLATES - Easy to add new weapons!
// ============================================

class WeaponFactory {
    static createWeapon(type, level = 1) {
        const weapons = {
            'laser': {
                name: 'Laser Blaster',
                color: 0x00ff00,
                damage: 10,
                fireRate: 0.3
            },
            'plasma': {
                name: 'Plasma Rifle',
                color: 0x00ffff,
                damage: 15,
                fireRate: 0.25
            },
            'ion': {
                name: 'Ion Cannon',
                color: 0xff00ff,
                damage: 25,
                fireRate: 0.5
            },
            'photon': {
                name: 'Photon Destroyer',
                color: 0xffff00,
                damage: 35,
                fireRate: 0.4
            },
            'quantum': {
                name: 'Quantum Disruptor',
                color: 0xff0000,
                damage: 50,
                fireRate: 0.35
            },
            'rocket': {
                name: 'Rocket Launcher',
                color: 0xff8800,
                damage: 75,
                fireRate: 1.0
            },
            'minigun': {
                name: 'Laser Minigun',
                color: 0xffaa00,
                damage: 5,
                fireRate: 0.05
            }
        };
        
        const template = weapons[type] || weapons['laser'];
        const weapon = new Weapon(
            template.name,
            template.color,
            template.damage,
            template.fireRate,
            true
        );
        
        // Apply level upgrades
        for (let i = 1; i < level; i++) {
            weapon.upgrade();
        }
        
        return weapon;
    }
    
    static getAllWeaponTypes() {
        return ['laser', 'plasma', 'ion', 'photon', 'quantum', 'rocket', 'minigun'];
    }
}
