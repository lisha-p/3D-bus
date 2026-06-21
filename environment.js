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
        // Bright morning sky blue
        this.scene.background = new THREE.Color(0xaedbf2);
        
        // Warm golden morning sun-kissed fog
        this.scene.fog = new THREE.FogExp2(0xffebd6, 0.0035);

        // No star particles are visible in the bright morning, so we omit stars.
    }

    _initLighting() {
        // Warm bright morning ambient lighting
        const ambientLight = new THREE.AmbientLight(0xfff3e0, 1.6);
        this.scene.add(ambientLight);

        // Sunkissing golden morning sunlight casting shadows at a low angle
        const sunLight = new THREE.DirectionalLight(0xffe6b3, 3.2);
        sunLight.position.set(70, 35, -45); // low morning sun coordinates
        sunLight.castShadow = true;
        
        // Shadow map settings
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
        // Bright sunkissed green grass fields
        const grassGeo = new THREE.PlaneGeometry(1200, 1200);
        const grassMat = new THREE.MeshStandardMaterial({
            color: 0x5c9646, // Sunkissed warm green
            roughness: 0.9,
            metalness: 0.05
        });
        
        this.grassMesh = new THREE.Mesh(grassGeo, grassMat);
        this.grassMesh.rotation.x = -Math.PI / 2;
        this.grassMesh.position.y = -0.05;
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
                color: 0x4a4e57, // Warm medium-gray morning asphalt
                roughness: 0.85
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

        // 1. Curved Trunk (simulated with random slight tilt)
        const trunkHeight = 5.0 + Math.random() * 1.5;
        const trunkGeo = new THREE.CylinderGeometry(0.18, 0.32, trunkHeight, 6);
        const trunkMat = new THREE.MeshStandardMaterial({
            color: 0x5e483a, // Palm wood brown
            roughness: 0.95
        });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = trunkHeight / 2;
        trunk.rotation.z = (Math.random() * 0.16 - 0.08); // Tilt slightly left/right
        trunk.rotation.x = (Math.random() * 0.16 - 0.08); // Tilt slightly front/back
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);

        // Calculate bent top position of the trunk
        const topX = -Math.sin(trunk.rotation.z) * (trunkHeight / 2);
        const topZ = Math.sin(trunk.rotation.x) * (trunkHeight / 2);
        const topY = trunkHeight * Math.cos(trunk.rotation.z) * Math.cos(trunk.rotation.x);

        // 2. Palm Leaves (7 long narrow boxes radiating outwards and drooped)
        const leafMat = new THREE.MeshStandardMaterial({
            color: 0x27743e, // Warm tropical palm green
            roughness: 0.7
        });
        
        const numLeaves = 7;
        const leafGeo = new THREE.BoxGeometry(0.24, 0.03, 2.5); // long flat box
        
        for (let i = 0; i < numLeaves; i++) {
            const leafPivot = new THREE.Group();
            // Position pivot at the tilted top of the trunk
            leafPivot.position.set(topX, topY, topZ);
            leafPivot.rotation.y = (i * Math.PI * 2) / numLeaves; // rotate radially

            const leafMesh = new THREE.Mesh(leafGeo, leafMat);
            leafMesh.position.z = 1.25; // offset outward so it hinges at base
            leafMesh.rotation.x = -0.28; // droop downwards
            leafMesh.castShadow = true;

            leafPivot.add(leafMesh);
            treeGroup.add(leafPivot);
        }

        // 3. Cluster of Coconuts (3 brown spheres at top joint)
        const coconutGeo = new THREE.SphereGeometry(0.22, 8, 8);
        const coconutMat = new THREE.MeshStandardMaterial({
            color: 0x483a2e, // Dark coconut shell brown
            roughness: 0.9
        });

        for (let c = 0; c < 3; c++) {
            const coconut = new THREE.Mesh(coconutGeo, coconutMat);
            const angle = (c * Math.PI * 2) / 3;
            coconut.position.set(
                topX + Math.sin(angle) * 0.28,
                topY - 0.18,
                topZ + Math.cos(angle) * 0.28
            );
            coconut.castShadow = true;
            treeGroup.add(coconut);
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

        // 4. Track sun to follow the bus position for correct shadow coverage
        if (this.sunLight) {
            this.sunLight.target.position.set(busZ * 0, 0, busZ);
            this.sunLight.target.updateMatrixWorld();
        }
    }
}
