# 🔧 TROUBLESHOOTING GUIDE

## Common Issues & Solutions

### 🖱️ Mouse Problems

#### Mouse Won't Lock
**Symptoms:** Can't look around, cursor visible
**Solutions:**
1. Click anywhere inside the game window
2. Press ESC, then click again
3. Make sure you clicked "START GAME" button first
4. Try refreshing the page (F5)
5. Check if browser allows pointer lock (Chrome, Firefox, Edge)

#### Mouse Movement is Jerky
**Symptoms:** Camera jumps or stutters
**Solutions:**
1. Close other programs using GPU
2. Reduce browser tabs
3. Lower number of asteroids in Environment.js
4. Check your mouse DPI settings

### 🎮 Gameplay Issues

#### Can't Move
**Symptoms:** Character/ship doesn't respond to WASD
**Solutions:**
1. Make sure game window has focus (click in it)
2. Check if pointer is locked (cursor should be hidden)
3. Press ESC and click again
4. Verify keyboard layout is QWERTY
5. Try refreshing (F5)

#### Can't Find Chests
**Symptoms:** No glowing gold boxes visible
**Solutions:**
1. Look around - they glow bright gold
2. Check both space and planet surface
3. Fly up high to see better
4. They float and rotate - hard to miss!
5. Press E when close (within 5 meters)

#### Stuck in Space
**Symptoms:** Lost, can't find planet
**Solutions:**
1. Look down - planet is below you (green circle)
2. Press S to slow down
3. Use Shift to descend
4. Follow the green glow from planet

#### Can't Enter/Exit Ship
**Symptoms:** F key doesn't work
**Solutions:**
1. **To exit ship:** Press F while flying
2. **To enter ship:** Must be within 10 meters, press F
3. Look for "Too far from ship!" message
4. Get closer and try again
5. Ship is the blue spaceship nearby

### 🎨 Visual Problems

#### Black Screen
**Symptoms:** Game loads but screen is black
**Solutions:**
1. Wait 5 seconds for loading
2. Move mouse to activate camera
3. Check browser console (F12) for errors
4. Verify WebGL is supported: chrome://gpu
5. Update graphics drivers

#### Can't See Anything / Too Close
**Symptoms:** Inside an object, textures fill screen
**Solutions:**
1. You spawned inside something
2. Press W to move forward
3. Press Space to move up
4. Scroll mouse wheel if available
5. Refresh page (F5)

#### Low FPS / Laggy
**Symptoms:** Game runs slow, choppy
**Solutions:**
1. Close other browser tabs
2. Close resource-heavy programs
3. Reduce asteroids: `Environment.js` line 203
4. Reduce chests: `Game.js` line 147
5. Lower browser zoom (Ctrl + 0)
6. Try different browser (Chrome recommended)

#### Objects Flashing / Z-Fighting
**Symptoms:** Textures flicker
**Solutions:**
1. Known issue with overlapping geometry
2. Usually near ground level
3. Move slightly to fix
4. Can be ignored (cosmetic only)

### 🔊 Audio Problems

#### No Sound
**Symptoms:** Silent gameplay
**Solutions:**
1. Click anywhere first (browser autoplay policy)
2. Check system volume
3. Check browser tab volume (right-click tab)
4. Verify browser allows audio
5. Look for error in console (F12)

#### Crackling Sound
**Symptoms:** Audio distortion, popping
**Solutions:**
1. Lower game volume (future feature)
2. Close other audio apps
3. Update audio drivers
4. Try different browser

### 🌐 Loading Problems

#### Game Won't Load
**Symptoms:** Stuck on loading, white screen
**Solutions:**
1. Check internet connection (needs CDN for Three.js)
2. Disable browser extensions
3. Clear browser cache (Ctrl + Shift + Del)
4. Try incognito mode
5. Check if file:// protocol (use http server instead)

#### Three.js Not Found
**Symptoms:** "THREE is not defined" error
**Solutions:**
1. Check internet connection
2. Verify CDN is accessible
3. Open index.html, check script src
4. Try offline Three.js version

#### File Not Found Errors
**Symptoms:** "404" or "Failed to load" errors
**Solutions:**
1. Verify folder structure is correct
2. Check js/ folder exists
3. Verify file names match exactly (case-sensitive)
4. Use http server, not file:// protocol
5. Check for typos in script tags

### 🎯 Gameplay Balance Issues

#### Too Hard
**Symptoms:** Die too quickly
**Solutions:**
1. Start with higher rank: `Player.js` line 22
2. Increase health: `Player.js` line 16
3. Reduce enemy count (when added)
4. Increase shield regen

#### Too Easy
**Symptoms:** No challenge
**Solutions:**
1. Reduce starting health
2. Add more enemies (see CUSTOMIZATION.md)
3. Reduce weapon damage
4. Increase enemy health

#### Can't Hit Targets
**Symptoms:** Shots miss
**Solutions:**
1. This is actually realistic space combat!
2. Lead your targets
3. Get closer before shooting
4. Practice aim in safe areas
5. Upgrade to weapons with faster fire rate

### 💻 Technical Issues

#### Memory Leak
**Symptoms:** Game slows down over time
**Solutions:**
1. Refresh page periodically
2. Close and reopen browser
3. Clear browser cache
4. Check for multiple projectiles (shouldn't happen)

#### Crashes After While
**Symptoms:** Browser tab freezes
**Solutions:**
1. Too many objects spawned
2. Reduce asteroid count
3. Limit projectile lifetime
4. Clear unused objects
5. Monitor memory in Dev Tools

#### Console Errors
**Symptoms:** Red errors in F12 console
**Solutions:**
1. Most errors are non-breaking
2. Check line number and file
3. Verify file paths are correct
4. Look for typos in recent changes
5. Restore backup if needed

### 🔌 Server Problems

#### "Connection Refused"
**Symptoms:** Can't connect to localhost
**Solutions:**
1. Verify server is running: `python -m http.server 8000`
2. Check port number matches (8000)
3. Try different port: `python -m http.server 8080`
4. Check firewall settings
5. Use 127.0.0.1:8000 instead of localhost

#### CORS Errors
**Symptoms:** "Cross-Origin Request Blocked"
**Solutions:**
1. Don't use file:// protocol
2. Must use http server
3. Python http.server handles CORS
4. Verify server is running
5. Clear cache and reload

### 📱 Compatibility Issues

#### Browser Not Supported
**Symptoms:** Features don't work
**Solutions:**
- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Edge
- ⚠️ Safari (some issues)
- ❌ Internet Explorer (not supported)
- ❌ Old browsers (need WebGL 2.0)

#### Mobile Doesn't Work
**Symptoms:** Controls don't respond on phone/tablet
**Solutions:**
1. Mobile not yet supported
2. Needs touch controls (future feature)
3. Use desktop/laptop instead
4. See CUSTOMIZATION.md to add mobile support

## 🆘 Still Having Issues?

### Debug Checklist
1. ✅ Open browser console (F12)
2. ✅ Look for red errors
3. ✅ Check Network tab for failed loads
4. ✅ Verify all files present
5. ✅ Try different browser
6. ✅ Clear cache completely
7. ✅ Restart computer
8. ✅ Update browser
9. ✅ Update graphics drivers
10. ✅ Disable antivirus temporarily

### Get Help
- Check console errors (F12)
- Copy error message
- Note which browser/version
- Describe what you were doing
- List what you've already tried

### Emergency Fix
If nothing works:
1. Re-download fresh copy
2. Don't modify anything
3. Test if it works
4. Then add changes one at a time

## 💡 Pro Tips

### Preventing Issues
1. **Make backups** before editing
2. **Test changes** one at a time
3. **Read console** for errors
4. **Start simple** then add complexity
5. **Comment your changes** for reverting

### Development Tips
1. Keep browser console open
2. Use "Preserve log" in console
3. Disable cache while developing
4. Use incognito for clean tests
5. Git version control recommended

### Performance Tips
1. Close unused tabs
2. Monitor FPS in stats
3. Profile with Chrome DevTools
4. Reduce object count first
5. Optimize textures last

---

**Remember:** Most issues are quick fixes! Don't give up! 🚀

If you get stuck, go back to basics:
1. Fresh download
2. Run server: `python -m http.server 8000`
3. Open: http://localhost:8000
4. Click START
5. Click to lock mouse
6. Have fun!
