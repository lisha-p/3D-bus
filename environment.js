import * as THREE from 'three';

export class Environment {
    constructor(scene) {
        this.scene = scene;
        this.roadSegments = [];
        this.trees = [];

        // Recycling configuration
        this.segmentLength = 200;
        this.numSegments = 4;
        this.totalRoadLength = this.segmentLength * this.numSegments;

        this._initSkyAndFog();
        this._initLighting();
        this._initGrass();
        this._initRoad();
        this._initTrees();
    }

    _initSkyAndFog() {
        // Sky background color
        this.scene.background = new THREE.Color(0x060814); // Sleek midnight blue
        
        // Fog to smoothly fade assets in the distance
        this.scene.fog = new THREE.FogExp2(0x060814, 0.004);

        // Starfield background
        const starCount = 300;
        const starGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount; i++) {
            // Randomly position stars in a dome
            const radius = 250 + Math.random() * 150;
            const theta = Math.random() * Math.PI; 
            const phi = Math.random() * Math.PI * 2;

            positions[i * 3] = radius * Math.sin(theta) * Math.cos(phi);
            positions[i * 3 + 1] = Math.abs(radius * Math.cos(theta)) + 15; // keep above ground
            positions[i * 3 + 2] = radius * Math.sin(theta) * Math.sin(phi);
        }

        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1.2,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);
    }

    _initLighting() {
        // Ambient room illumination
        const ambientLight = new THREE.AmbientLight(0x1a2135, 1.2);
        this.scene.add(ambientLight);

        // Sunlight casting shadows
        const sunLight = new THREE.DirectionalLight(0xffb27a, 2.5); // Warm gold sunset tone
        sunLight.position.set(60, 80, -40);
        sunLight.castShadow = true;
        
        // Optimizing shadows for smooth rendering
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 300;
        
        const d = 100;
        sunLight.shadow.camera.left = -d;
        sunLight.shadow.camera.right = d;
        sunLight.shadow.camera.top = d;
        sunLight.shadow.camera.bottom = -d;
        
        this.scene.add(sunLight);
        this.sunLight = sunLight;
    }

    _initGrass() {
        // Giant green ground plane representing grass terrain fields
        const grassGeo = new THREE.PlaneGeometry(1200, 1200);
        const grassMat = new THREE.MeshStandardMaterial({
            color: 0x112316, // Rich dark forest green grass
            roughness: 0.9,
            metalness: 0.1
        });
        
        this.grassMesh = new THREE.Mesh(grassGeo, grassMat);
        this.grassMesh.rotation.x = -Math.PI / 2;
        this.grassMesh.position.y = -0.05; // Slightly below road
        this.grassMesh.receiveShadow = true;
        this.scene.add(this.grassMesh);
    }

    _initRoad() {
        const roadWidth = 14;

        for (let i = 0; i < this.numSegments; i++) {
            const segment = new THREE.Group();

            // 1. Asphalt Road Surface
            const roadGeo = new THREE.PlaneGeometry(roadWidth, this.segmentLength);
            const roadMat = new THREE.MeshStandardMaterial({
                color: 0x1e2128, // Slate gray
                roughness: 0.8
            });
            const road = new THREE.Mesh(roadGeo, roadMat);
            road.rotation.x = -Math.PI / 2;
            road.receiveShadow = true;
            segment.add(road);

            // 2. Concrete side curbs (left and right)
            const curbWidth = 1.2;
            const curbGeo = new THREE.PlaneGeometry(curbWidth, this.segmentLength);
            const curbMat = new THREE.MeshStandardMaterial({
                color: 0x484e5a,
                roughness: 0.9
            });
            
            const leftCurb = new THREE.Mesh(curbGeo, curbMat);
            leftCurb.rotation.x = -Math.PI / 2;
            leftCurb.position.x = -(roadWidth / 2 + curbWidth / 2);
            leftCurb.receiveShadow = true;
            segment.add(leftCurb);

            const rightCurb = leftCurb.clone();
            rightCurb.position.x = (roadWidth / 2 + curbWidth / 2);
            segment.add(rightCurb);

            // 3. Center White Lane Dashed Marks
            const dashLength = 6;
            const dashGap = 12;
            const numDashes = Math.ceil(this.segmentLength / (dashLength + dashGap));
            const dashGeo = new THREE.PlaneGeometry(0.2, dashLength);
            const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

            for (let d = 0; d < numDashes; d++) {
                const dash = new THREE.Mesh(dashGeo, dashMat);
                dash.rotation.x = -Math.PI / 2;
                const zPos = -this.segmentLength / 2 + (d * (dashLength + dashGap)) + (dashLength / 2);
                dash.position.set(0, 0.01, zPos);
                segment.add(dash);
            }

            // Distribute segments sequentially along the negative Z axis
            const zPosition = -i * this.segmentLength;
            segment.position.set(0, 0, zPosition);
            this.scene.add(segment);
            this.roadSegments.push(segment);
        }
    }

    _initTrees() {
        const spacing = 40; // meters between trees
        const startZ = 20;
        const numTreesSide = Math.ceil(this.totalRoadLength / spacing);
        const roadsideOffset = 14; // distance from road center line to tree

        for (let i = 0; i < numTreesSide; i++) {
            const z = startZ - (i * spacing);
            
            // Left tree
            const treeLeft = this._createTree(-roadsideOffset, z);
            this.scene.add(treeLeft);
            this.trees.push(treeLeft);

            // Right tree
            const treeRight = this._createTree(roadsideOffset, z);
            this.scene.add(treeRight);
            this.trees.push(treeRight);
        }
    }

    _createTree(x, z) {
        const treeGroup = new THREE.Group();
        treeGroup.position.set(x, 0, z);

        // 1. Trunk
        const trunkHeight = 3.5 + Math.random() * 1.5;
        const trunkGeo = new THREE.CylinderGeometry(0.25, 0.4, trunkHeight, 6);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x422c1d, roughness: 0.9 });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = trunkHeight / 2;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);

        // 2. Low-Poly Foliage Cones
        const coneMat = new THREE.MeshStandardMaterial({ color: 0x1a4628, roughness: 0.8 });
        const sections = 3;
        const scale = 0.8 + Math.random() * 0.4;
        
        for (let s = 0; s < sections; s++) {
            const coneRadius = (2.0 - s * 0.4) * scale;
            const coneHeight = (2.2 - s * 0.3) * scale;
            const coneGeo = new THREE.ConeGeometry(coneRadius, coneHeight, 5);
            const cone = new THREE.Mesh(coneGeo, coneMat);
            
            cone.position.y = trunkHeight + (s * 1.1 * scale) - 0.2;
            cone.castShadow = true;
            treeGroup.add(cone);
        }

        return treeGroup;
    }

    /**
     * Loops road lines, side trees, stars, and moves lighting
     * relative to the bus coordinate position.
     */
    update(busZ) {
        // 1. Scrolling Road loop
        this.roadSegments.forEach(segment => {
            if (segment.position.z > busZ + this.segmentLength) {
                segment.position.z -= this.totalRoadLength;
            }
        });

        // 2. Scrolling Trees loop
        this.trees.forEach(tree => {
            if (tree.position.z > busZ + 50) {
                tree.position.z -= this.totalRoadLength;
                
                // Add minor random placement shift along x for natural variation
                tree.position.x = (tree.position.x < 0 ? -14 : 14) + (Math.random() * 3 - 1.5);
            }
        });

        // 3. Keep Grass ground centered on the bus position
        if (this.grassMesh) {
            this.grassMesh.position.z = busZ;
        }

        // 4. Translate Starfield particles
        if (this.stars) {
            this.stars.position.z = busZ;
        }

        // 5. Shift sunlight shadow focus range
        if (this.sunLight) {
            this.sunLight.position.z = busZ - 50;
            this.sunLight.target.position.set(0, 0, busZ);
        }
    }
}
