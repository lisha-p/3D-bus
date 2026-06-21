/**
 * Handles all keyboard inputs for driving, gear shifting, and camera switching.
 */
export class Controls {
    constructor() {
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false
        };

        this.gear = 'D'; // P, R, N, D
        this.cameraView = 'chase'; // chase, cockpit

        this._initListeners();
    }

    _initListeners() {
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();

            // Driving input keys
            if (key === 'w' || e.key === 'ArrowUp') this.keys.forward = true;
            if (key === 's' || e.key === 'ArrowDown') this.keys.backward = true;
            if (key === 'a' || e.key === 'ArrowLeft') this.keys.left = true;
            if (key === 'd' || e.key === 'ArrowRight') this.keys.right = true;

            // Gear shifting hotkeys
            if (key === '1') this.gear = 'P';
            if (key === '2') this.gear = 'R';
            if (key === '3') this.gear = 'N';
            if (key === '4') this.gear = 'D';

            // Camera toggle hotkey
            if (key === 'c') {
                this.cameraView = this.cameraView === 'chase' ? 'cockpit' : 'chase';
            }
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();

            if (key === 'w' || e.key === 'ArrowUp') this.keys.forward = false;
            if (key === 's' || e.key === 'ArrowDown') this.keys.backward = false;
            if (key === 'a' || e.key === 'ArrowLeft') this.keys.left = false;
            if (key === 'd' || e.key === 'ArrowRight') this.keys.right = false;
        });
    }
}
