# Sleek Transit - 3D Bus Simulator

Welcome to **Sleek Transit**, a lightweight, performance-tuned 3D Bus Driving Simulator built directly in the browser with **HTML5**, **CSS3**, and **Three.js** (WebGL). 

This project was built from scratch using clean ES6 Javascript modules. It requires **zero installation** and **no bundlers/compilers** (like Vite, Webpack, etc.) to run, making it ideal for beginners starting out with 3D game development.

---

## 🚀 How to Run the Game

Since the game uses JavaScript ES Modules (`import`/`export`), modern browsers require it to be served via a local web server (instead of double-clicking `index.html`).

Here are the simplest ways to start a local server:

### Option A: VS Code Live Server Extension (Recommended)
1. Open this folder (`3D core project`) in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Click the **Go Live** button in the bottom-right corner of VS Code.
4. Your browser will automatically open the game at `http://127.0.0.1:5500`.

### Option B: Python (Pre-installed on most systems)
Open your terminal/command prompt in this folder and run:
```bash
# Python 3
python -m http.server 8000
```
Then, open your browser and go to: `http://localhost:8000`

### Option C: NodeJS Serve
If you have NodeJS installed, run:
```bash
npx serve
```
Then, open the URL printed in your terminal (usually `http://localhost:3000`).

---

## 🎮 Game Controls

- **Start Engine Button / Space**: Turns on the engine and activates HUD.
- **Drive Gears**:
  - `P` (Park): Locks the bus in position.
  - `R` (Reverse): Accelerate backwards.
  - `N` (Neutral): Drift freely with friction.
  - `D` (Drive): Drive forward at standard speed.
- **Steering / Driving Keys**:
  - `W` / `▲ (Arrow Up)`: Gas / Accelerator (drives forward in D, drives backward in R).
  - `S` / `▼ (Arrow Down)`: Foot Brake (slows the vehicle down in both gears).
  - `A` / `◄ (Arrow Left)`: Steer Left.
  - `D` / `► (Arrow Right)`: Steer Right.
- **Gear Hotkeys**:
  - `1` : Shift to Park (P)
  - `2` : Shift to Reverse (R)
  - `3` : Shift to Neutral (N)
  - `4` : Shift to Drive (D)
- **Visuals & Toggles**:
  - `C` : Toggle camera between **Chase Camera** (Exterior) and **Cockpit View** (Interior).
  - `L` : Toggle Headlight spotlights.

---

## 📁 Code Structure

Here is how the code is structured:

```text
├── index.html          # HTML Layout, importmaps, and CSS-based HUD panel.
├── style.css           # Glassmorphism cockpit elements, speedometer, and layout.
├── main.js             # Initializes WebGL, renderer, cameras, and loops the frames.
├── controls.js         # Listens to keyboard inputs and click triggers.
├── bus.js              # Build procedural 3D bus model & runs movement physics.
├── environment.js      # Creates lighting, road lines, skybox stars, and recycling.
└── README.md           # You are here! Developer guide.
```

---

## 🛠️ Beginner Tweaking Guide

Here are a few quick changes you can make to experiment with game development:

### 1. Speed and Power
Open [bus.js](file:///c:/Users/DELL/Desktop/3D%20core%20project/bus.js) and modify the following variables in the constructor (`constructor`):
*   **Max Speed**: Change `this.maxSpeed = 22.2;` (measured in meters per second. 22.2 m/s = 80 km/h). Raise it to `35.0` for a high-speed racing bus!
*   **Acceleration Power**: Change `this.accelerationRate = 3.0;` to `6.0` to make the bus accelerate twice as fast.

### 2. Steering Snappiness
In [bus.js](file:///c:/Users/DELL/Desktop/3D%20core%20project/bus.js):
*   **Max Turn Angle**: Change `this.maxSteerAngle = 0.52;` to `0.7` to make the wheels turn sharper.
*   **Auto-Center Speed**: Change `this.steerReturnSpeed = 1.8;` to make the steering wheel spring back faster or slower when keys are released.

### 3. Change the Bus Color
In [bus.js](file:///c:/Users/DELL/Desktop/3D%20core%20project/bus.js#L35):
*   Find the `lowerBody` material:
    ```javascript
    color: 0x0f2a5c, // Sleek navy blue coach color
    ```
    Change `0x0f2a5c` to a classic school bus yellow (`0xfbb034`) or a futuristic green (`0x00ff88`).

### 4. Adjust the Environment Density
In [environment.js](file:///c:/Users/DELL/Desktop/3D%20core%20project/environment.js#L14):
*   **Tree Spacing**: Change `const spacing = 35;` in `_initTrees()` to `15` to pack the forest denser, or `60` to make it sparse.
*   **Star density**: Change `const starCount = 600;` in `_initSky()` to create more or fewer background stars.

---

## 📐 How 3D Coordinate Recycling Works

Normally, driving games require giant maps. To save memory and make it run on low-spec computers:
1. The **Bus** drives forward down the negative Z-axis (`position.z` decreases).
2. The **Camera** follows right behind the bus.
3. The road is made of **4 segments** of length `200` each.
4. When a road segment falls behind the bus's Z position, the code in [environment.js](file:///c:/Users/DELL/Desktop/3D%20core%20project/environment.js#L201) immediately relocates it `800` units forward in front of the bus.
5. Trees are recycled in the same way, generating a seamless **infinite road scrolling loop**!
