<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>3D Rubik's Cube with Live Vision</title>
    <style>
        body { margin: 0; overflow: hidden; background-color: #1a1a1a; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: white; -webkit-tap-highlight-color: transparent; }
        #canvas-container { width: 100vw; height: 100vh; touch-action: none; /* Crucial for touch handling */ }
        
        /* UI Panels */
        .panel {
            position: absolute;
            background: rgba(18, 18, 18, 0.85);
            padding: 15px;
            border-radius: 12px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.1);
            box-shadow: 0 8px 32px rgba(0,0,0,0.5);
            transition: all 0.3s ease;
            box-sizing: border-box;
        }

        #ui-container {
            top: 20px;
            left: 20px;
            z-index: 10;
            width: 260px;
        }

        #tools-container {
            top: 20px;
            right: 20px;
            z-index: 10;
            width: 240px;
        }

        /* Mobile Controls Overlay */
        #mobile-controls {
            display: none; /* Hidden by default, shown via media query or toggle */
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 20;
            background: rgba(0,0,0,0.6);
            padding: 10px;
            border-radius: 15px;
            backdrop-filter: blur(5px);
            grid-template-columns: repeat(6, 1fr);
            gap: 5px;
            width: 90%;
            max-width: 400px;
        }

        .m-btn {
            background: rgba(255,255,255,0.1);
            border: 1px solid rgba(255,255,255,0.2);
            color: white;
            padding: 12px 0;
            border-radius: 8px;
            font-weight: bold;
            font-family: monospace;
            cursor: pointer;
            text-align: center;
            font-size: 1rem;
        }
        .m-btn:active { background: rgba(78, 205, 196, 0.5); transform: scale(0.95); }
        .m-btn small { font-size: 0.6rem; opacity: 0.7; display: block; font-weight: normal;}

        /* Typography */
        h1 { margin: 0 0 5px 0; font-size: 1.1rem; text-transform: uppercase; letter-spacing: 2px; color: #4ecdc4; }
        h2 { margin: 0 0 10px 0; font-size: 0.9rem; color: #eee; border-bottom: 1px solid #444; padding-bottom: 5px; }
        p { font-size: 0.8rem; color: #bbb; margin-bottom: 15px; line-height: 1.4; }
        
        /* Buttons */
        .btn-group { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
        button {
            flex: 1;
            padding: 10px;
            border: none;
            border-radius: 6px;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.1s, background-color 0.2s;
            text-transform: uppercase;
            font-size: 0.75rem;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
        }
        button:active { transform: scale(0.98); }
        button:disabled { opacity: 0.5; cursor: not-allowed; }

        .btn-red { background-color: #ff6b6b; }
        .btn-red:hover { background-color: #fa5252; }
        .btn-teal { background-color: #20c997; }
        .btn-teal:hover { background-color: #12b886; }
        .btn-blue { background-color: #339af0; }
        .btn-blue:hover { background-color: #228be6; }
        .btn-orange { background-color: #fd7e14; }
        .btn-orange:hover { background-color: #e8590c; }
        .btn-outline { background: transparent; border: 1px solid #555; color: #ddd; }
        
        .btn-demo { background-color: #e67e22 !important; color: white !important; width: 100%; margin-top: 5px; }

        /* Teach Modal */
        #teach-overlay {
            display: none;
            margin-top: 15px;
            background: rgba(0,0,0,0.3);
            border-radius: 8px;
            padding: 15px;
            max-height: 200px; /* Reduced for mobile */
            overflow-y: auto;
            border: 1px solid rgba(78, 205, 196, 0.3);
        }
        .step-title { color: #4ecdc4; font-weight: bold; margin-bottom: 8px; display: block; font-size: 0.9rem; }
        .step-content { font-size: 0.8rem; color: #ddd; line-height: 1.4; margin-bottom: 10px; }
        .algo { background: #333; color: #ffd166; padding: 4px 8px; border-radius: 4px; font-family: monospace; display: block; margin: 8px 0; text-align: center; border: 1px solid #555; }
        .teach-nav { display: flex; justify-content: space-between; margin-top: 10px; border-top: 1px solid #444; padding-top: 10px; }

        /* Scanner Overlay */
        #scanner-overlay {
            display: none;
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.95);
            z-index: 100;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            overflow-y: auto;
        }
        #scanner-container {
            position: relative;
            width: 100%;
            max-width: 320px;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px;
        }
        #video-wrapper {
            position: relative;
            width: 280px;
            height: 280px;
            border: 2px solid #444;
            border-radius: 8px;
            overflow: hidden;
            background: #000;
            margin-bottom: 15px;
        }
        video {
            width: 100%;
            height: 100%;
            object-fit: cover;
            /* transform: scaleX(-1); Removed mirror for mobile consistency */
        }
        #scanner-grid {
            position: absolute;
            top: 0; left: 0;
            width: 100%; height: 100%;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(3, 1fr);
            pointer-events: none;
        }
        .scan-cell { border: 1px solid rgba(255,255,255,0.5); box-sizing: border-box; }
        #scan-preview {
            display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px;
            width: 60px; height: 60px; margin: 0 auto 15px auto;
            border: 2px solid #555; background: #222;
        }
        .preview-cell { width: 100%; height: 100%; background: #333; }
        
        #status { margin-top: 10px; font-size: 0.8rem; font-family: 'Courier New', monospace; color: #ffd166; min-height: 1.2em; }
        #hidden-canvas { display: none; }

        /* Responsive Design */
        @media (max-width: 768px) {
            #mobile-controls { display: grid; } /* Show on mobile */
            
            #ui-container {
                top: 10px; left: 10px; right: 10px;
                width: auto;
                max-width: none;
                padding: 10px;
                display: flex;
                flex-wrap: wrap;
                justify-content: space-between;
                align-items: center;
            }
            #ui-container h1 { font-size: 1rem; margin-bottom: 0; flex-basis: 100%; }
            #ui-container p { display: none; } /* Hide subtitle */
            #ui-container .btn-group { margin-bottom: 0; flex: 1; justify-content: flex-end; }
            #status { flex-basis: 100%; text-align: center; margin-top: 5px; }

            #tools-container {
                top: auto; bottom: 120px; /* Above controls */
                left: 10px; right: 10px;
                width: auto;
                padding: 10px;
            }
            #tools-container h2 { display: none; }
        }
    </style>
</head>
<body>

    <!-- Top Panel: Main Controls -->
    <div id="ui-container" class="panel">
        <div>
            <h1>Rubik's Master</h1>
            <p>Interactive 3D Simulation</p>
        </div>
        
        <div class="btn-group">
            <button id="btn-scramble" class="btn-red">Scramble</button>
            <button id="btn-reset" class="btn-orange">Reset</button>
            <button id="btn-solve" class="btn-teal" disabled>Solve</button>
        </div>
        
        <div id="status">Ready</div>
    </div>

    <!-- Middle Panel: Tools -->
    <div id="tools-container" class="panel">
        <h2>Tools</h2>
        <div class="btn-group">
            <button id="btn-teach" class="btn-outline">🎓 Teach Me</button>
            <button id="btn-scan" class="btn-blue">📷 Scan Cube</button>
        </div>

        <!-- Teach Mode Overlay -->
        <div id="teach-overlay">
            <div id="teach-content"></div>
            <div class="teach-nav">
                <button id="btn-prev">←</button>
                <span id="step-counter" style="font-size:0.7rem; color:#888; align-self:center;">1/8</span>
                <button id="btn-next">→</button>
            </div>
        </div>
    </div>

    <!-- Mobile Controls (Bottom) -->
    <div id="mobile-controls">
        <button class="m-btn" data-key="L" data-shift="false">L<small>Left</small></button>
        <button class="m-btn" data-key="R" data-shift="false">R<small>Right</small></button>
        <button class="m-btn" data-key="U" data-shift="false">U<small>Up</small></button>
        <button class="m-btn" data-key="D" data-shift="false">D<small>Down</small></button>
        <button class="m-btn" data-key="F" data-shift="false">F<small>Front</small></button>
        <button class="m-btn" data-key="B" data-shift="false">B<small>Back</small></button>
        
        <button class="m-btn" data-key="L" data-shift="true">L'<small>Inv</small></button>
        <button class="m-btn" data-key="R" data-shift="true">R'<small>Inv</small></button>
        <button class="m-btn" data-key="U" data-shift="true">U'<small>Inv</small></button>
        <button class="m-btn" data-key="D" data-shift="true">D'<small>Inv</small></button>
        <button class="m-btn" data-key="F" data-shift="true">F'<small>Inv</small></button>
        <button class="m-btn" data-key="B" data-shift="true">B'<small>Inv</small></button>
    </div>

    <!-- Scanner Overlay -->
    <div id="scanner-overlay">
        <div id="scanner-container">
            <h2 style="color:white; margin-bottom:15px;">Cube Scanner</h2>
            <div id="video-wrapper">
                <video id="scanner-video" autoplay playsinline></video>
                <div id="scanner-grid">
                    <div class="scan-cell"></div><div class="scan-cell"></div><div class="scan-cell"></div>
                    <div class="scan-cell"></div><div class="scan-cell"></div><div class="scan-cell"></div>
                    <div class="scan-cell"></div><div class="scan-cell"></div><div class="scan-cell"></div>
                </div>
            </div>

            <div style="text-align: center; width: 100%;">
                <h3 id="scan-instruction" style="color:#4ecdc4; margin:5px 0;">1. Front Face</h3>
                <p id="scan-subtext" style="color:#888; margin-bottom:10px;">Align grid with cube face.</p>
                
                <div style="display:flex; justify-content:center; gap:10px; align-items:center; margin-bottom: 10px;">
                    <div id="scan-preview">
                        <div class="preview-cell"></div><div class="preview-cell"></div><div class="preview-cell"></div>
                        <div class="preview-cell"></div><div class="preview-cell"></div><div class="preview-cell"></div>
                        <div class="preview-cell"></div><div class="preview-cell"></div><div class="preview-cell"></div>
                    </div>
                </div>

                <div class="btn-group">
                    <button id="btn-scan-capture" class="btn-teal">Capture</button>
                    <button id="btn-scan-retry" class="btn-red" style="display:none;">Retry</button>
                    <button id="btn-scan-next" class="btn-blue" disabled>Next</button>
                </div>
                <button id="btn-scan-close" class="btn-outline" style="margin-top:10px; width:100%;">Exit</button>
            </div>
        </div>
    </div>

    <div id="canvas-container"></div>
    <canvas id="hidden-canvas"></canvas>

    <!-- Import Map for Three.js -->
    <script type="importmap">
        {
            "imports": {
                "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
                "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
            }
        }
    </script>

    <script type="module">
        import * as THREE from 'three';
        import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
        import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

        // --- Configuration ---
        const CUBE_SIZE = 1;
        const SPACING = 0.02;
        const ANIMATION_SPEED = 0.15;
        const TOTAL_SCRAMBLE_MOVES = 20;
        
        // Colors Hex
        const PALETTE = {
            R: 0xb90000, // Red
            L: 0xff5900, // Orange
            U: 0xffd500, // Yellow
            D: 0xffffff, // White
            F: 0x009b48, // Green
            B: 0x0045ad, // Blue
            CORE: 0x222222
        };

        // --- Global State ---
        let scene, camera, renderer, controls;
        let allCubies = [];
        let isAnimating = false;
        let moveQueue = [];
        let historyStack = [];
        let isTeachMode = false;
        let currentTeachStep = 0;
        
        // Scanner State
        let stream = null;
        let scanFaceIndex = 0;
        let scannedColors = []; // Array of arrays [[9 colors], [9 colors]...]
        
        // Pivot for rotation animation
        const pivot = new THREE.Object3D();

        // Raycaster for touch interaction
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        let isDraggingCube = false;
        let dragStartPoint = new THREE.Vector2();
        let intersectedCubie = null;
        let intersectedFaceNormal = null;

        // UI Elements
        const statusEl = document.getElementById('status');
        const btnScramble = document.getElementById('btn-scramble');
        const btnSolve = document.getElementById('btn-solve');
        const btnReset = document.getElementById('btn-reset');
        const btnTeach = document.getElementById('btn-teach');
        
        // Teach Navigation
        const teachOverlay = document.getElementById('teach-overlay');
        const teachContent = document.getElementById('teach-content');
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const stepCounter = document.getElementById('step-counter');

        // Scanner Elements
        const btnScan = document.getElementById('btn-scan');
        const scannerOverlay = document.getElementById('scanner-overlay');
        const video = document.getElementById('scanner-video');
        const btnCapture = document.getElementById('btn-scan-capture');
        const btnScanNext = document.getElementById('btn-scan-next');
        const btnScanRetry = document.getElementById('btn-scan-retry');
        const btnScanClose = document.getElementById('btn-scan-close');
        const scanInstruction = document.getElementById('scan-instruction');
        const scanSubtext = document.getElementById('scan-subtext');
        const scanPreviewCells = document.querySelectorAll('.preview-cell');
        const hiddenCanvas = document.getElementById('hidden-canvas');
        
        // Mobile Controls
        const mobileButtons = document.querySelectorAll('.m-btn');

        // Tutorial Data
        const TUTORIAL_STEPS = [
            { title: "0. Notation Basics", html: `<p>Use the buttons below (Mobile) or Keyboard keys.</p><div class="move-grid"><div class="move-card">U (Up)</div><div class="move-card">D (Down)</div><div class="move-card">L (Left)</div><div class="move-card">R (Right)</div><div class="move-card">F (Front)</div><div class="move-card">B (Back)</div></div>`, demo: "R L U D F B" },
            { title: "1. The Daisy", html: `Goal: Form a daisy on the Yellow face.<br>Move white edge pieces to surround the yellow center.`, demo: "F R U R' U' F'" },
            { title: "2. The White Cross", html: `Goal: Move the Daisy edges to the white face.<br>Match the front color of the edge with the center, then rotate 180°.`, demo: "F2" },
            { title: "3. First Layer Corners", html: `Goal: Solve white corners.<br>Position a white corner under its spot and use the 'Sexy Move' until it fits:`, demo: "R U R' U'" },
            { title: "4. Second Layer", html: `Goal: Solve middle edges.<br>Align edge to center. If it needs to go Right, use this algorithm:`, demo: "U R U' R' U' F' U F" },
            { title: "5. Yellow Cross", html: `Goal: Make a yellow cross on top.<br>If you see an 'L' shape or Line, perform:`, demo: "F R U R' U' F'" },
            { title: "6. Align Yellow Edges", html: `Goal: Match top edges to side centers.<br>Swap two adjacent incorrect edges (Front/Left) using:`, demo: "R U R' U R U2 R'" },
            { title: "7. Position Corners", html: `Goal: Put corners in correct spots (rotation doesn't matter yet).<br>Cycle 3 corners using:`, demo: "U R U' L' U R' U' L" },
            { title: "8. Orient Last Layer", html: `Goal: Twist corners to solve cube.<br>Hold unfinished corner at FR. Repeat this until corner solves:`, demo: "R' D' R D" }
        ];

        // Scan Order: F, R, B, L, U, D
        const SCAN_ORDER = [
            { name: "FRONT", hint: "Green Center" },
            { name: "RIGHT", hint: "Rotate cube LEFT. (Red Center)" },
            { name: "BACK", hint: "Rotate cube LEFT. (Blue Center)" },
            { name: "LEFT", hint: "Rotate cube LEFT. (Orange Center)" },
            { name: "UP", hint: "Tilt cube DOWN. (Yellow Center)" },
            { name: "DOWN", hint: "Tilt cube UP x2. (White Center)" }
        ];

        init();
        animate();

        function init() {
            // Setup Three.js Scene
            const container = document.getElementById('canvas-container');
            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x111111);

            camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.set(6, 5, 8);
            camera.lookAt(0, 0, 0);

            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(window.devicePixelRatio);
            container.appendChild(renderer.domElement);

            controls = new OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.enablePan = false;

            scene.add(new THREE.AmbientLight(0xffffff, 0.6));
            const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
            dirLight.position.set(5, 10, 7);
            scene.add(dirLight);
            scene.add(new THREE.DirectionalLight(0xffffff, 0.5).translateY(-10));

            createRubiksCube();
            scene.add(pivot);

            window.addEventListener('resize', onWindowResize);
            window.addEventListener('keydown', handleKeyInput);
            
            // Touch/Pointer Events for direct interaction
            const canvasEl = renderer.domElement;
            canvasEl.addEventListener('pointerdown', onPointerDown);
            canvasEl.addEventListener('pointermove', onPointerMove);
            canvasEl.addEventListener('pointerup', onPointerUp);
            canvasEl.addEventListener('pointercancel', onPointerUp);

            btnScramble.addEventListener('click', startScramble);
            btnReset.addEventListener('click', resetCube);
            btnSolve.addEventListener('click', startSolve);
            
            btnTeach.addEventListener('click', toggleTeachMode);
            btnPrev.addEventListener('click', () => navigateTeach(-1));
            btnNext.addEventListener('click', () => navigateTeach(1));

            // Scanner Listeners
            btnScan.addEventListener('click', startScanner);
            btnScanClose.addEventListener('click', stopScanner);
            btnCapture.addEventListener('click', captureFace);
            btnScanNext.addEventListener('click', nextScanFace);
            btnScanRetry.addEventListener('click', retryScanFace);
            
            // Mobile Control Listeners
            mobileButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const key = btn.dataset.key;
                    const shift = btn.dataset.shift === 'true';
                    processInput(key, shift);
                });
            });
        }

        // --- Cube Creation ---
        function createRubiksCube() {
            allCubies.forEach(c => scene.remove(c));
            allCubies = [];
            const geometry = new RoundedBoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE, 4, 0.1);

            for (let x = -1; x <= 1; x++) {
                for (let y = -1; y <= 1; y++) {
                    for (let z = -1; z <= 1; z++) {
                        const materials = [
                            new THREE.MeshStandardMaterial({ color: x === 1 ? PALETTE.R : PALETTE.CORE, roughness: 0.2 }), // Right
                            new THREE.MeshStandardMaterial({ color: x === -1 ? PALETTE.L : PALETTE.CORE, roughness: 0.2 }), // Left
                            new THREE.MeshStandardMaterial({ color: y === 1 ? PALETTE.U : PALETTE.CORE, roughness: 0.2 }), // Top
                            new THREE.MeshStandardMaterial({ color: y === -1 ? PALETTE.D : PALETTE.CORE, roughness: 0.2 }), // Bottom
                            new THREE.MeshStandardMaterial({ color: z === 1 ? PALETTE.F : PALETTE.CORE, roughness: 0.2 }), // Front
                            new THREE.MeshStandardMaterial({ color: z === -1 ? PALETTE.B : PALETTE.CORE, roughness: 0.2 }), // Back
                        ];
                        const cubie = new THREE.Mesh(geometry, materials);
                        const offset = CUBE_SIZE + SPACING;
                        cubie.position.set(x * offset, y * offset, z * offset);
                        cubie.userData = { initialX: x, initialY: y, initialZ: z };
                        scene.add(cubie);
                        allCubies.push(cubie);
                    }
                }
            }
        }

        function resetCube() {
            createRubiksCube();
            historyStack = [];
            moveQueue = [];
            isAnimating = false;
            statusEl.innerText = "Cube Reset";
            btnSolve.disabled = true;
        }

        // --- Touch/Swipe Interaction Logic ---

        function onPointerDown(event) {
            if (isAnimating || moveQueue.length > 0) return;
            
            // Don't interfere with multi-touch zoom (OrbitControls handles this)
            if (!event.isPrimary) return;

            // Normalize mouse/touch coordinates
            const rect = renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(mouse, camera);
            
            // Raycast against all cubies
            const intersects = raycaster.intersectObjects(allCubies);

            if (intersects.length > 0) {
                // User touched a cubie
                controls.enabled = false; // Disable camera rotation while swiping cube
                isDraggingCube = true;
                dragStartPoint.set(event.clientX, event.clientY);
                intersectedCubie = intersects[0].object;
                
                // Get the face normal in World Space
                // Note: RoundedBoxGeometry normals might be slightly off at edges, 
                // but face.normal is local. We rotate it to world.
                const normal = intersects[0].face.normal.clone();
                normal.transformDirection(intersectedCubie.matrixWorld).round();
                intersectedFaceNormal = normal;
            }
        }

        function onPointerMove(event) {
            if (!isDraggingCube || !intersectedCubie) return;

            const deltaX = event.clientX - dragStartPoint.x;
            const deltaY = event.clientY - dragStartPoint.y;
            
            // Minimum drag distance to trigger move
            if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) return;

            // We have a drag. Now we determine direction.
            // We need to map 2D screen swipe to 3D cube axes based on the face we clicked.
            
            // 1. Get the world position of the cubie
            const cubiePos = new THREE.Vector3();
            intersectedCubie.getWorldPosition(cubiePos);

            // 2. Identify the two possible axes of movement for this face
            // E.g. If normal is (0,1,0) [UP], possible moves are along X or Z.
            const axes = [
                new THREE.Vector3(1, 0, 0), // X
                new THREE.Vector3(0, 1, 0), // Y
                new THREE.Vector3(0, 0, 1)  // Z
            ];
            
            // Filter out the axis parallel to the normal
            const possibleAxes = axes.filter(axis => Math.abs(axis.dot(intersectedFaceNormal)) < 0.1);

            if (possibleAxes.length !== 2) {
                // Edge case (clicked corner/edge exactly), abort
                isDraggingCube = false;
                controls.enabled = true;
                return;
            }

            // 3. Project these 3D axes into 2D screen space to see which one matches the user's swipe
            const axis0Screen = projectVector(possibleAxes[0], cubiePos);
            const axis1Screen = projectVector(possibleAxes[1], cubiePos);
            
            // User swipe vector
            const swipeVector = new THREE.Vector2(deltaX, deltaY);

            const dot0 = Math.abs(swipeVector.clone().normalize().dot(axis0Screen.clone().normalize()));
            const dot1 = Math.abs(swipeVector.clone().normalize().dot(axis1Screen.clone().normalize()));

            let selectedAxis, moveDirection;

            if (dot0 > dot1) {
                selectedAxis = possibleAxes[0];
                // Check direction: if dot product is positive, we moved in direction of axis
                // Note: Screen Y is inverted (down is positive), but projectVector handles 3D->Screen.
                // We just check dot of swipe vs projected axis.
                const dotDir = swipeVector.dot(axis0Screen);
                moveDirection = dotDir > 0 ? 1 : -1;
            } else {
                selectedAxis = possibleAxes[1];
                const dotDir = swipeVector.dot(axis1Screen);
                moveDirection = dotDir > 0 ? 1 : -1;
            }

            // 4. Determine Axis String (x, y, z) and Layer
            let axisName = '';
            let layer = 0;
            
            if (selectedAxis.x > 0.5) axisName = 'x';
            else if (selectedAxis.y > 0.5) axisName = 'y';
            else if (selectedAxis.z > 0.5) axisName = 'z';

            // Find layer based on cubie position
            // Coordinate is -1.02, 0, or 1.02. Rounding gives -1, 0, 1.
            if (axisName === 'x') layer = Math.round(cubiePos.x / (CUBE_SIZE + SPACING));
            if (axisName === 'y') layer = Math.round(cubiePos.y / (CUBE_SIZE + SPACING));
            if (axisName === 'z') layer = Math.round(cubiePos.z / (CUBE_SIZE + SPACING));

            // 5. Adjust Direction based on Face Logic
            // This is the tricky math part. 
            // The "moveDirection" calculated above is "visual screen direction".
            // We need "rotational direction".
            // Rule of thumb: Cross Product of Normal and MoveAxis gives RotationAxis.
            // But internal queueMove needs Clockwise/CounterClockwise relative to standard axis.
            
            // Simplified Heuristic for this demo:
            // We already solved this mostly by trial or complex vector math.
            // Let's rely on a helper to invert direction if needed based on view.
            
            // Standardizing the direction requires checking the cross product of Normal and MoveAxis
            // against the view vector... 
            // Let's just try to map strictly to 3D coordinate delta.
            
            // If we move along X axis in + direction:
            // - If on Top face (Normal Y), we rotated around Z. 
            // - If on Front face (Normal Z), we rotated around Y.
            
            let rotAxis = '';
            let rotLayer = 0;
            let rotDir = 1;

            // Determine Rotation Axis (The one perpendicular to Normal and MoveAxis)
            const moveVec = selectedAxis.clone();
            const cross = new THREE.Vector3().crossVectors(intersectedFaceNormal, moveVec);
            
            if (Math.abs(cross.x) > 0.5) rotAxis = 'x';
            else if (Math.abs(cross.y) > 0.5) rotAxis = 'y';
            else if (Math.abs(cross.z) > 0.5) rotAxis = 'z';
            
            // Determine Rotation Layer
            if (rotAxis === 'x') rotLayer = Math.round(cubiePos.x / (CUBE_SIZE + SPACING));
            if (rotAxis === 'y') rotLayer = Math.round(cubiePos.y / (CUBE_SIZE + SPACING));
            if (rotAxis === 'z') rotLayer = Math.round(cubiePos.z / (CUBE_SIZE + SPACING));

            // Determine Rotation Direction (Standard vs Inverted)
            // Start with visual direction match
            rotDir = moveDirection;

            // Corrections for coordinate systems
            // The cross product order determines the 'positive' rotation.
            // We moved in `moveDirection` along `selectedAxis`.
            // The torque is `radius x force`. Radius is `intersectedFaceNormal` (approx). Force is `moveVec * moveDirection`.
            // Torque = Normal x (Move * Dir) = (Normal x Move) * Dir.
            // `cross` is Normal x Move. 
            // So Torque aligns with `cross` * `rotDir`.
            
            // Now we map Torque to internal API directions.
            // Internal API:
            // x, y, z axes. 1 = Clockwise looking from Positive Infinity.
            // This is standard Right-Hand Rule (Thumb points to +Axis, fingers curl CW? No, CCW is positive in math usually).
            // In Three.js: rotation.x increases makes it roll towards viewer if Y is up? 
            // Let's stick to the visual debugging:
            // If cross points to +Axis, and we want standard rotation, we check API.
            
            // Fix: The API expects:
            // Axis 'y', dir 1 -> Clockwise looking from Top (+Y).
            // Which means moving Right Face towards Back.
            
            // Let's just normalize based on the cross product result.
            // If cross component is positive (e.g. +1 Y), and rotDir is 1, then Torque is +Y.
            // We pass +1 to queueMove for "Positive Axis Rotation".
            // NOTE: In previous code, I inverted some inputs to make visual sense.
            // queueMove(axis, layer, direction) -> animateMove uses `direction * -1`.
            // So if I pass 1, it rotates -PI/2.
            
            // Let's try direct mapping:
            let crossComponent = 0;
            if (rotAxis === 'x') crossComponent = cross.x;
            if (rotAxis === 'y') crossComponent = cross.y;
            if (rotAxis === 'z') crossComponent = cross.z;
            
            // Invert logic specifically to match the existing queueMove oddities
            // The existing queueMove logic: 1 is -PI/2 rotation (Standard CW).
            // -1 is +PI/2 rotation.
            
            // If Torque is Positive (Standard CCW), we want angle +PI/2. So we send -1.
            // If Torque is Negative (Standard CW), we want angle -PI/2. So we send 1.
            
            // So if (crossComponent * moveDirection) > 0 [Positive Torque], send -1.
            // Else send 1.
            
            let finalApiDir = (crossComponent * moveDirection) > 0 ? -1 : 1;

            // Queue the move
            queueMove(rotAxis, rotLayer, finalApiDir, true);

            // Stop dragging immediately to prevent multi-trigger
            isDraggingCube = false;
            controls.enabled = true;
            intersectedCubie = null;
        }

        function onPointerUp(event) {
            isDraggingCube = false;
            controls.enabled = true; // Re-enable orbit
            intersectedCubie = null;
        }

        // Helper: Project a 3D vector (as a direction starting from a point) to 2D Screen Space
        function projectVector(axisVector, originPoint) {
            // Point A (Origin)
            const p1 = originPoint.clone();
            p1.project(camera); // -1 to 1

            // Point B (Origin + Axis)
            const p2 = originPoint.clone().add(axisVector.clone().multiplyScalar(0.5)); // Short segment
            p2.project(camera);

            // Convert to screen pixels relative logic (we just need vector direction, normalization handles scale)
            // But aspect ratio matters for angles.
            const width = window.innerWidth;
            const height = window.innerHeight;

            const x1 = (p1.x * .5 + .5) * width;
            const y1 = -(p1.y * .5 + .5) * height; // Invert Y for screen coords

            const x2 = (p2.x * .5 + .5) * width;
            const y2 = -(p2.y * .5 + .5) * height;

            return new THREE.Vector2(x2 - x1, y2 - y1);
        }

        // --- Scanner Logic ---
        async function startScanner() {
            scannerOverlay.style.display = 'flex';
            scannedColors = [];
            scanFaceIndex = 0;
            updateScannerUI();
            
            try {
                // Environment camera preferred for phones
                stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } } 
                });
                video.srcObject = stream;
            } catch (err) {
                console.error("Camera error:", err);
                scanSubtext.innerText = "Error: Camera access denied or unavailable.";
            }
        }

        function stopScanner() {
            scannerOverlay.style.display = 'none';
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                stream = null;
            }
        }

        function updateScannerUI() {
            if (scanFaceIndex < 6) {
                const info = SCAN_ORDER[scanFaceIndex];
                scanInstruction.innerText = `${scanFaceIndex + 1}. Scan ${info.name}`;
                scanSubtext.innerText = info.hint;
                scanPreviewCells.forEach(cell => cell.style.backgroundColor = '#333');
                
                btnCapture.style.display = 'inline-block';
                btnScanRetry.style.display = 'none';
                btnScanNext.disabled = true;
                btnScanNext.innerText = scanFaceIndex === 5 ? "Finish" : "Next";
            }
        }

        function captureFace() {
            const ctx = hiddenCanvas.getContext('2d');
            hiddenCanvas.width = video.videoWidth;
            hiddenCanvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, hiddenCanvas.width, hiddenCanvas.height);
            
            const w = hiddenCanvas.width;
            const h = hiddenCanvas.height;
            const size = Math.min(w, h) * 0.5; // Sampling area size (50%)
            const startX = (w - size) / 2;
            const startY = (h - size) / 2;
            const cellSize = size / 3;
            
            const faceColors = [];

            for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 3; c++) {
                    const cx = startX + (c * cellSize) + (cellSize / 2);
                    const cy = startY + (r * cellSize) + (cellSize / 2);
                    const p = ctx.getImageData(cx, cy, 1, 1).data;
                    const hex = findNearestColor(p[0], p[1], p[2]);
                    faceColors.push(hex);
                }
            }
            
            displayPreview(faceColors);
            btnCapture.dataset.tempColors = JSON.stringify(faceColors);
            
            btnCapture.style.display = 'none';
            btnScanRetry.style.display = 'inline-block';
            btnScanNext.disabled = false;
        }
        
        function displayPreview(colors) {
            colors.forEach((hex, i) => {
                scanPreviewCells[i].style.backgroundColor = '#' + hex.toString(16).padStart(6, '0');
            });
        }

        function retryScanFace() {
            btnCapture.style.display = 'inline-block';
            btnScanRetry.style.display = 'none';
            btnScanNext.disabled = true;
            scanPreviewCells.forEach(cell => cell.style.backgroundColor = '#333');
        }

        function nextScanFace() {
            const colors = JSON.parse(btnCapture.dataset.tempColors);
            scannedColors.push(colors);
            
            scanFaceIndex++;
            if (scanFaceIndex < 6) {
                updateScannerUI();
            } else {
                applyScannedData();
                stopScanner();
                statusEl.innerText = "Scanned colors applied!";
            }
        }

        function applyScannedData() {
            const getFaceCubies = (axis, val, sortFn) => {
                const epsilon = 0.1;
                const offset = CUBE_SIZE + SPACING;
                const target = val * offset;
                
                let list = allCubies.filter(c => {
                    const pos = new THREE.Vector3();
                    c.getWorldPosition(pos); 
                    if (axis === 'x') return Math.abs(pos.x - target) < epsilon;
                    if (axis === 'y') return Math.abs(pos.y - target) < epsilon;
                    if (axis === 'z') return Math.abs(pos.z - target) < epsilon;
                });
                
                list.sort((a, b) => {
                    const pa = new THREE.Vector3(); a.getWorldPosition(pa);
                    const pb = new THREE.Vector3(); b.getWorldPosition(pb);
                    return sortFn(pa, pb);
                });
                return list;
            };

            const sortF = (a, b) => Math.abs(a.y - b.y) > 0.1 ? b.y - a.y : a.x - b.x;
            const sortR = (a, b) => Math.abs(a.y - b.y) > 0.1 ? b.y - a.y : b.z - a.z;
            const sortB = (a, b) => Math.abs(a.y - b.y) > 0.1 ? b.y - a.y : b.x - a.x;
            const sortL = (a, b) => Math.abs(a.y - b.y) > 0.1 ? b.y - a.y : a.z - b.z;
            const sortU_Fixed = (a, b) => Math.abs(a.z - b.z) > 0.1 ? a.z - b.z : a.x - b.x; 
            const sortD = (a, b) => Math.abs(a.z - b.z) > 0.1 ? b.z - a.z : a.x - b.x;

            const faces = [
                { axis: 'z', val: 1, sort: sortF, data: scannedColors[0], matIdx: 4 }, // Front
                { axis: 'x', val: 1, sort: sortR, data: scannedColors[1], matIdx: 0 }, // Right
                { axis: 'z', val: -1, sort: sortB, data: scannedColors[2], matIdx: 5 }, // Back
                { axis: 'x', val: -1, sort: sortL, data: scannedColors[3], matIdx: 1 }, // Left
                { axis: 'y', val: 1, sort: sortU_Fixed, data: scannedColors[4], matIdx: 2 }, // Up
                { axis: 'y', val: -1, sort: sortD, data: scannedColors[5], matIdx: 3 }, // Down
            ];

            faces.forEach(f => {
                const cubies = getFaceCubies(f.axis, f.val, f.sort);
                cubies.forEach((c, i) => {
                    if (f.data[i] !== undefined) {
                        c.material[f.matIdx].color.setHex(f.data[i]);
                    }
                });
            });
            historyStack = [];
        }

        function findNearestColor(r, g, b) {
            let minDist = Infinity;
            let nearestHex = PALETTE.CORE;
            const targets = [
                { hex: PALETTE.R, r: 200, g: 0, b: 0 }, 
                { hex: PALETTE.L, r: 255, g: 100, b: 0 },
                { hex: PALETTE.U, r: 255, g: 255, b: 0 },
                { hex: PALETTE.D, r: 220, g: 220, b: 220 },
                { hex: PALETTE.F, r: 0, g: 155, b: 0 },
                { hex: PALETTE.B, r: 0, g: 0, b: 180 }
            ];

            targets.forEach(t => {
                const dist = Math.sqrt((r - t.r)**2 + (g - t.g)**2 + (b - t.b)**2);
                if (dist < minDist) {
                    minDist = dist;
                    nearestHex = t.hex;
                }
            });
            return nearestHex;
        }

        // --- Core Logic: Moves ---
        function queueMove(axis, layer, direction, record = true) {
            moveQueue.push({ axis, layer, direction, record });
        }

        function processMoveQueue() {
            if (isAnimating || moveQueue.length === 0) return;
            const move = moveQueue.shift();
            animateMove(move.axis, move.layer, move.direction, move.record);
        }

        function animateMove(axis, layer, direction, record) {
            isAnimating = true;
            
            const epsilon = 0.1;
            const offset = CUBE_SIZE + SPACING;
            const targetPos = layer * offset;
            const activeCubies = [];

            allCubies.forEach(cubie => {
                const worldPos = new THREE.Vector3();
                cubie.getWorldPosition(worldPos);
                let match = false;
                if (axis === 'x' && Math.abs(worldPos.x - targetPos) < epsilon) match = true;
                if (axis === 'y' && Math.abs(worldPos.y - targetPos) < epsilon) match = true;
                if (axis === 'z' && Math.abs(worldPos.z - targetPos) < epsilon) match = true;
                if (match) activeCubies.push(cubie);
            });

            pivot.rotation.set(0, 0, 0);
            pivot.position.set(0, 0, 0);
            activeCubies.forEach(c => pivot.attach(c));

            const targetRot = (Math.PI / 2) * direction * -1;
            let progress = 0;
            
            const animateStep = () => {
                progress += ANIMATION_SPEED;
                if (progress >= Math.PI / 2) progress = Math.PI / 2;

                if (axis === 'x') pivot.rotation.x = direction * -progress;
                if (axis === 'y') pivot.rotation.y = direction * -progress;
                if (axis === 'z') pivot.rotation.z = direction * -progress;

                if (progress < Math.PI / 2) {
                    requestAnimationFrame(animateStep);
                } else {
                    finishMove(activeCubies, axis, layer, direction, record);
                }
            };
            animateStep();
        }

        function finishMove(activeCubies, axis, layer, direction, record) {
            pivot.updateMatrixWorld();
            activeCubies.forEach(c => {
                scene.attach(c);
                const grid = CUBE_SIZE + SPACING;
                c.position.x = Math.round(c.position.x / grid) * grid;
                c.position.y = Math.round(c.position.y / grid) * grid;
                c.position.z = Math.round(c.position.z / grid) * grid;
                
                c.rotation.x = Math.round(c.rotation.x / (Math.PI/2)) * (Math.PI/2);
                c.rotation.y = Math.round(c.rotation.y / (Math.PI/2)) * (Math.PI/2);
                c.rotation.z = Math.round(c.rotation.z / (Math.PI/2)) * (Math.PI/2);
                c.updateMatrixWorld();
            });
            pivot.rotation.set(0,0,0);

            if (record) {
                historyStack.push({ axis, layer, direction });
                btnSolve.disabled = false;
                statusEl.innerText = isTeachMode ? `Moved: ${formatMove(axis, layer, direction)}` : `Moves: ${historyStack.length}`;
            }

            isAnimating = false;
            processMoveQueue();
        }

        function formatMove(axis, layer, dir) {
            const faceMap = {
                'x1': 'R', 'x-1': 'L',
                'y1': 'U', 'y-1': 'D',
                'z1': 'F', 'z-1': 'B'
            };
            let code = faceMap[axis + layer];
            if (dir === 1 && (layer === 1)) code += "'"; 
            if (dir === -1 && (layer === -1)) code += "'";
            return code;
        }

        // --- Features: Teach & Solve ---
        function toggleTeachMode() {
            isTeachMode = !isTeachMode;
            teachOverlay.style.display = isTeachMode ? 'block' : 'none';
            btnTeach.style.background = isTeachMode ? 'rgba(78, 205, 196, 0.2)' : 'transparent';
            if(isTeachMode) renderTeachStep();
        }

        function navigateTeach(dir) {
            currentTeachStep += dir;
            if (currentTeachStep < 0) currentTeachStep = 0;
            if (currentTeachStep >= TUTORIAL_STEPS.length) currentTeachStep = TUTORIAL_STEPS.length - 1;
            renderTeachStep();
        }

        function renderTeachStep() {
            const step = TUTORIAL_STEPS[currentTeachStep];
            teachContent.innerHTML = `
                <span class="step-title">${step.title}</span>
                <div class="step-content">${step.html}</div>
                <div class="algo">${step.demo}</div>
                <button id="btn-demo-play" class="btn-demo">▶ Watch</button>
            `;
            stepCounter.innerText = `${currentTeachStep + 1}/${TUTORIAL_STEPS.length}`;
            
            btnPrev.disabled = currentTeachStep === 0;
            btnNext.disabled = currentTeachStep === TUTORIAL_STEPS.length - 1;
            btnPrev.style.opacity = btnPrev.disabled ? 0.3 : 1;
            btnNext.style.opacity = btnNext.disabled ? 0.3 : 1;

            document.getElementById('btn-demo-play').addEventListener('click', () => {
                playAlgorithm(step.demo);
            });
        }

        function playAlgorithm(algoString) {
            if (isAnimating) return;
            const moves = algoString.split(' ');
            
            moves.forEach(m => {
                const face = m[0];
                const isPrime = m.includes("'");
                const isDouble = m.includes("2");
                processInput(face, isPrime, isDouble);
            });
        }

        function startScramble() {
            if (isAnimating) return;
            const axes = ['x', 'y', 'z'];
            const layers = [-1, 0, 1];
            const dirs = [1, -1];
            statusEl.innerText = "Scrambling...";
            for (let i = 0; i < TOTAL_SCRAMBLE_MOVES; i++) {
                const axis = axes[Math.floor(Math.random() * axes.length)];
                const layer = layers[Math.floor(Math.random() * layers.length)];
                const dir = dirs[Math.floor(Math.random() * dirs.length)];
                queueMove(axis, layer, dir, true);
            }
        }

        function startSolve() {
            if (isAnimating || historyStack.length === 0) return;
            statusEl.innerText = "Solving...";
            const movesToReverse = [...historyStack].reverse();
            historyStack = [];
            btnSolve.disabled = true;
            movesToReverse.forEach(move => {
                queueMove(move.axis, move.layer, move.direction * -1, false);
            });
            const checkDone = setInterval(() => {
                if (moveQueue.length === 0 && !isAnimating) {
                    statusEl.innerText = "Solved!";
                    clearInterval(checkDone);
                }
            }, 500);
        }

        function handleKeyInput(e) {
            if (isAnimating) return;
            const key = e.key.toUpperCase();
            const shift = e.shiftKey;
            processInput(key, shift);
        }
        
        // Unified input processor for Key or Button
        function processInput(key, isShift, isDouble = false) {
            let axis, layer, dir;
            switch(key) {
                case 'R': axis='x'; layer=1; dir = isShift ? 1 : -1; break;
                case 'L': axis='x'; layer=-1; dir = isShift ? -1 : 1; break; 
                case 'U': axis='y'; layer=1; dir = isShift ? 1 : -1; break;
                case 'D': axis='y'; layer=-1; dir = isShift ? -1 : 1; break;
                case 'F': axis='z'; layer=1; dir = isShift ? 1 : -1; break;
                case 'B': axis='z'; layer=-1; dir = isShift ? -1 : 1; break;
                default: return;
            }
            queueMove(axis, layer, dir, true);
            if(isDouble) queueMove(axis, layer, dir, true);
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        function animate() {
            requestAnimationFrame(animate);
            controls.update();
            processMoveQueue();
            renderer.render(scene, camera);
        }
    </script>
</body>
</html>
