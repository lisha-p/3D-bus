import * as THREE from 'three';

export class Bus {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new THREE.Group();

        // Physics State Variables
        this.position = new THREE.Vector3(0, 0.1, 0);
        this.speed = 0;
        this.maxSpeed = 25;       // m/s max forward speed
        this.maxReverseSpeed = -8; // m/s max reverse speed
        this.acceleration = 6.0;   // m/s^2 acceleration rate
        this.braking = 12.0;       // m/s^2 braking rate
        this.friction = 1.5;       // m/s^2 natural coasting drag

        this.steerAngle = 0;
        this.maxSteerAngle = 0.5;  // ~28 degrees in radians
        this.steerSpeed = 1.5;     // Wheel turning sensitivity
        this.steerReturn = 2.0;    // Rate at which wheel centers itself

        // 3D Parts for animations
        this.wheels = [];
        this.frontLeftPivot = null;
        this.frontRightPivot = null;

        this._buildModel();
        this.scene.add(this.mesh);
    }

    _buildModel() {
        const w = 3.2;
        const h = 3.4;
        const l = 12;

        // 1. Lower Body Chassis (Bright Red)
        const bodyGeo = new THREE.BoxGeometry(w, h * 0.8, l);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0xcc1b1b, // Sunkissed Red
            roughness: 0.3,
            metalness: 0.5
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = (h * 0.8) / 2 + 0.4;
        this.mesh.add(body);

        // 2. Black Trim Roof
        const roofGeo = new THREE.BoxGeometry(w, 0.2, l);
        const roofMat = new THREE.MeshStandardMaterial({
            color: 0x181818, // Matte Black Roof
            roughness: 0.5
        });
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.y = h * 0.8 + 0.4 + 0.1; // Sits on top of chassis
        this.mesh.add(roof);

        // 3. Roof AC Units (2 Grey air cooling units)
        const acGeo = new THREE.BoxGeometry(1.6, 0.4, 2.2);
        const acMat = new THREE.MeshStandardMaterial({
            color: 0xcccccc, // Air conditioner grey casing
            roughness: 0.4
        });
        
        const acUnitFront = new THREE.Mesh(acGeo, acMat);
        acUnitFront.position.set(0, h * 0.8 + 0.7, -2.5);
        this.mesh.add(acUnitFront);

        const acUnitRear = acUnitFront.clone();
        acUnitRear.position.z = 2.5;
        this.mesh.add(acUnitRear);

        // 4. Dynamic Canvas Banners (AC slogans on both sides)
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        // Draw glossy black banner backing
        ctx.fillStyle = '#0f0f12';
        ctx.fillRect(0, 0, 512, 128);

        // Draw golden/yellow border frame
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, 496, 112);

        // Write driving slogan texts
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AC TRANSIT EXPRESS', 256, 46);

        ctx.fillStyle = '#ff9f1c';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('SAFE JOURNEY • RIDE WITH CARE', 256, 88);

        const bannerTexture = new THREE.CanvasTexture(canvas);
        const bannerMat = new THREE.MeshStandardMaterial({
            map: bannerTexture,
            roughness: 0.2
        });

        const bannerGeo = new THREE.PlaneGeometry(6.0, 1.4);
        
        // Left side text banner
        const leftBanner = new THREE.Mesh(bannerGeo, bannerMat);
        leftBanner.position.set(-w / 2 - 0.01, h * 0.5, 0);
        leftBanner.rotation.y = -Math.PI / 2; // outward face
        this.mesh.add(leftBanner);

        // Right side text banner
        const rightBanner = new THREE.Mesh(bannerGeo, bannerMat);
        rightBanner.position.set(w / 2 + 0.01, h * 0.5, 0);
        rightBanner.rotation.y = Math.PI / 2; // outward face
        this.mesh.add(rightBanner);

        // 5. Windshield (reflective glass)
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x0c0c0e,
            roughness: 0.1,
            metalness: 0.9
        });
        const windshieldGeo = new THREE.BoxGeometry(w - 0.1, h * 0.3, 0.1);
        const windshield = new THREE.Mesh(windshieldGeo, glassMat);
        windshield.position.set(0, h * 0.8, -l / 2 + 0.05);
        this.mesh.add(windshield);

        // 3. Wheels & Tires
        const wheelRadius = 0.75;
        const wheelWidth = 0.6;
        const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 16);
        wheelGeo.rotateZ(Math.PI / 2); // Orient outward

        const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
        const rimMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8, roughness: 0.3 });

        const createWheelGroup = () => {
            const group = new THREE.Group();
            const tire = new THREE.Mesh(wheelGeo, tireMat);
            group.add(tire);
            
            // Add a visual rim disk to see the wheel spinning
            const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.6, wheelRadius * 0.6, wheelWidth + 0.02, 8);
            rimGeo.rotateZ(Math.PI / 2);
            const rim = new THREE.Mesh(rimGeo, rimMat);
            group.add(rim);
            
            return group;
        };

        const axleZFront = -3.8;
        const axleZRear = 3.6;
        const trackWidth = w / 2;

        // Front Left Wheel (Steerable)
        this.frontLeftPivot = new THREE.Group();
        this.frontLeftPivot.position.set(-trackWidth, wheelRadius, axleZFront);
        const flWheel = createWheelGroup();
        this.frontLeftPivot.add(flWheel);
        this.wheels.push(flWheel);
        this.mesh.add(this.frontLeftPivot);

        // Front Right Wheel (Steerable)
        this.frontRightPivot = new THREE.Group();
        this.frontRightPivot.position.set(trackWidth, wheelRadius, axleZFront);
        const frWheel = createWheelGroup();
        this.frontRightPivot.add(frWheel);
        this.wheels.push(frWheel);
        this.mesh.add(this.frontRightPivot);

        // Rear Left Wheel (Fixed)
        const rlGroup = new THREE.Group();
        rlGroup.position.set(-trackWidth, wheelRadius, axleZRear);
        const rlWheel = createWheelGroup();
        rlGroup.add(rlWheel);
        this.wheels.push(rlWheel);
        this.mesh.add(rlGroup);

        // Rear Right Wheel (Fixed)
        const rrGroup = new THREE.Group();
        rrGroup.position.set(trackWidth, wheelRadius, axleZRear);
        const rrWheel = createWheelGroup();
        rrGroup.add(rrWheel);
        this.wheels.push(rrWheel);
        this.mesh.add(rrGroup);
    }

    /**
     * Physics and visual updates based on current Gear and Active Keys.
     */
    update(dt, controls) {
        const keys = controls.keys;
        const gear = controls.gear;

        // 1. Gear Transmission Physics
        if (gear === 'P') {
            // Park locks wheels instantly
            this.speed = 0;
        } else if (gear === 'N') {
            // Neutral coasts with friction
            if (this.speed > 0) {
                this.speed = Math.max(0, this.speed - this.friction * dt);
            } else if (this.speed < 0) {
                this.speed = Math.min(0, this.speed + this.friction * dt);
            }
        } else if (gear === 'D') {
            // Drive mode
            if (keys.forward) {
                this.speed += this.acceleration * dt;
            } else if (keys.backward) {
                // Foot brake (reduces speed to 0, cannot go in reverse)
                this.speed = Math.max(0, this.speed - this.braking * dt);
            } else {
                // Friction coasting deceleration
                this.speed = Math.max(0, this.speed - this.friction * dt);
            }
        } else if (gear === 'R') {
            // Reverse mode: W accelerates backward, S brakes
            if (keys.forward) {
                this.speed -= this.acceleration * dt;
            } else if (keys.backward) {
                // Foot brake (increases speed back to 0, cannot go forward)
                this.speed = Math.min(0, this.speed + this.braking * dt);
            } else {
                // Friction coasting deceleration in reverse
                this.speed = Math.min(0, this.speed + this.friction * dt);
            }
        }

        // Cap speeds based on gear limits
        if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
        if (this.speed < this.maxReverseSpeed) this.speed = this.maxReverseSpeed;

        // 2. Steering Input
        if (keys.left) {
            this.steerAngle += this.steerSpeed * dt;
            if (this.steerAngle > this.maxSteerAngle) this.steerAngle = this.maxSteerAngle;
        } else if (keys.right) {
            this.steerAngle -= this.steerSpeed * dt;
            if (this.steerAngle < -this.maxSteerAngle) this.steerAngle = -this.maxSteerAngle;
        } else {
            // Return steer angle to center automatically
            const centerFactor = this.steerReturn * dt;
            if (Math.abs(this.steerAngle) <= centerFactor) {
                this.steerAngle = 0;
            } else {
                this.steerAngle -= Math.sign(this.steerAngle) * centerFactor;
            }
        }

        // 3. Movement Integration (Z is forward/backward, X is side-to-side)
        this.position.z -= this.speed * dt;
        
        // Horizontal shift scales with steering angle and current speed
        this.position.x += this.speed * Math.sin(this.steerAngle) * dt;

        // Bound bus within road boundaries (-5.5m to 5.5m side range)
        const roadLimit = 5.4;
        if (this.position.x > roadLimit) this.position.x = roadLimit;
        if (this.position.x < -roadLimit) this.position.x = -roadLimit;

        // Apply position to Three.js group
        this.mesh.position.copy(this.position);

        // 4. Wheels Animations
        // Spin wheels based on speed
        const wheelRadius = 0.75;
        const spinAngle = (this.speed * dt) / wheelRadius;
        this.wheels.forEach(wheel => {
            wheel.rotation.x -= spinAngle;
        });

        // Rotate front steering pivots
        if (this.frontLeftPivot && this.frontRightPivot) {
            this.frontLeftPivot.rotation.y = this.steerAngle;
            this.frontRightPivot.rotation.y = this.steerAngle;
        }
    }
}
