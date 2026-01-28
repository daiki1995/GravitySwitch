// メインゲームクラス
class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = CONSTANTS.CANVAS_WIDTH;
        this.canvas.height = CONSTANTS.CANVAS_HEIGHT;

        this.gravityManager = new GravityManager();
        this.currentStageNumber = 1;
        this.gameState = 'title'; // 'title', 'playing', 'gameover', 'clear', 'complete'
        
        this.player = null;
        this.stage = null;
        
        this.lastTime = 0;
        this.gameOverTimer = 0;

        // BGM
        this.bgm = document.getElementById('bgm');
        this.bgm.volume = 0.5; // 音量を50%に設定

        this.initializeUI();
        this.setupInputHandlers();
    }

    initializeUI() {
        // スタートボタン
        document.getElementById('start-button').addEventListener('click', () => {
            this.startGame();
        });

        // 次のステージボタン
        document.getElementById('next-stage-button').addEventListener('click', () => {
            this.nextStage();
        });

        // リスタートボタン
        document.getElementById('restart-button').addEventListener('click', () => {
            this.currentStageNumber = 1;
            this.startGame();
        });
    }

    setupInputHandlers() {
        // キーボード入力
        document.addEventListener('keydown', (e) => {
            if (this.player) {
                this.player.keys[e.key] = true;
            }
        });

        document.addEventListener('keyup', (e) => {
            if (this.player) {
                this.player.keys[e.key] = false;
            }
        });
    }

    startGame() {
        this.gameState = 'playing';
        this.loadStage(this.currentStageNumber);
        this.showScreen('game-screen');
        
        // BGMを再生
        if (this.bgm.paused) {
            this.bgm.play().catch(e => console.log('BGM再生エラー:', e));
        }
        
        this.gameLoop();
    }

    loadStage(stageNum) {
        const stageKey = `stage${stageNum}`;
        const stageData = STAGES[stageKey];

        if (!stageData) {
            console.error('Stage not found:', stageKey);
            return;
        }

        // 古いプレイヤーの購読を解除
        if (this.player) {
            this.gravityManager.unsubscribe(this.player);
        }

        // 重力をリセット
        this.gravityManager.setGravityDirection(CONSTANTS.GRAVITY_DIRECTIONS.DOWN);

        // プレイヤーを作成
        this.player = new Player(
            stageData.playerStart.x,
            stageData.playerStart.y,
            this.gravityManager
        );

        // ステージオブジェクトを構築
        this.stage = {
            number: stageNum,
            grounds: stageData.grounds || [],
            walls: stageData.walls || [],
            boxes: [],
            lasers: [],
            switches: [],
            doors: [],
            nullZones: [],
            spikes: [],
            sentinels: [],
            droids: [],
            goal: null
        };

        // ゴールを作成
        if (stageData.goal) {
            this.stage.goal = new Goal(
                stageData.goal.x,
                stageData.goal.y,
                stageData.goal.width,
                stageData.goal.height
            );
        }

        // レーザーを作成
        for (const laserData of stageData.lasers || []) {
            const laser = new LaserGrid(
                laserData.x,
                laserData.y,
                laserData.width,
                laserData.height,
                laserData.type || 'fixed',
                {
                    gravityManager: this.gravityManager,
                    linkedGravity: laserData.linkedGravity,
                    activeWhenMatch: laserData.activeWhenMatch,
                    onDuration: laserData.onDuration,
                    offDuration: laserData.offDuration
                }
            );
            this.stage.lasers.push(laser);
        }

        // ドアを作成
        for (const doorData of stageData.doors || []) {
            const door = new Door(
                doorData.x,
                doorData.y,
                doorData.width,
                doorData.height,
                doorData.openDirection
            );
            this.stage.doors.push(door);
        }

        // スイッチを作成（ドアやレーザーと接続）
        for (const switchData of stageData.switches || []) {
            const connectedObjects = [];
            
            // 最初のレーザーと接続（簡略化）
            if (this.stage.lasers.length > 0) {
                connectedObjects.push(this.stage.lasers[0]);
            }
            
            // 最初のドアと接続
            if (this.stage.doors.length > 0) {
                connectedObjects.push(this.stage.doors[0]);
            }

            const pressureSwitch = new PressureSwitch(
                switchData.x,
                switchData.y,
                connectedObjects
            );
            this.stage.switches.push(pressureSwitch);
        }

        // 箱を作成
        for (const boxData of stageData.boxes || []) {
            const box = new PhysicsBox(boxData.x, boxData.y, this.gravityManager);
            this.stage.boxes.push(box);
        }

        // 重力禁止ゾーンを作成
        for (const zoneData of stageData.nullZones || []) {
            const zone = new GravityNullZone(
                zoneData.x,
                zoneData.y,
                zoneData.width,
                zoneData.height
            );
            this.stage.nullZones.push(zone);
        }

        // トゲを作成
        for (const spikeData of stageData.spikes || []) {
            const spike = new Spike(
                spikeData.x,
                spikeData.y,
                spikeData.width,
                spikeData.height
            );
            this.stage.spikes.push(spike);
        }

        // センチネルを作成
        for (const sentinelData of stageData.sentinels || []) {
            const sentinel = new SentinelEye(sentinelData.x, sentinelData.y);
            this.stage.sentinels.push(sentinel);
        }

        // ドロイドを作成
        for (const droidData of stageData.droids || []) {
            const droid = new GravityDroid(
                droidData.x,
                droidData.y,
                this.gravityManager
            );
            this.stage.droids.push(droid);
        }

        // HUD更新
        this.updateHUD();
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        // 重力禁止ゾーンのチェック
        let inNullZone = false;
        for (const zone of this.stage.nullZones) {
            if (zone.checkPlayerInside(this.player)) {
                inNullZone = true;
                break;
            }
        }
        this.player.setGravitySwitchEnabled(!inNullZone);

        // プレイヤー更新
        this.player.update(this.stage);

        // 箱の更新
        for (const box of this.stage.boxes) {
            box.update(this.stage);
        }

        // レーザー更新
        for (const laser of this.stage.lasers) {
            laser.update(deltaTime);
            if (laser.checkPlayerCollision(this.player)) {
                this.playerDied();
            }
        }

        // スイッチ更新
        for (const pressureSwitch of this.stage.switches) {
            pressureSwitch.update(this.player, this.stage.boxes);
        }

        // ドア更新
        for (const door of this.stage.doors) {
            door.update();
        }

        // トゲの衝突判定
        for (const spike of this.stage.spikes) {
            if (spike.checkPlayerCollision(this.player)) {
                this.playerDied();
            }
        }

        // センチネル更新
        for (const sentinel of this.stage.sentinels) {
            sentinel.update(this.player, deltaTime);
            if (sentinel.checkLaserHit(this.player)) {
                this.playerDied();
            }
        }

        // ドロイド更新
        for (const droid of this.stage.droids) {
            droid.update(this.stage);
            if (droid.checkPlayerCollision(this.player)) {
                this.playerDied();
            }
        }

        // ゴール更新とチェック
        if (this.stage.goal) {
            this.stage.goal.update();
            if (this.stage.goal.checkPlayerReached(this.player)) {
                this.stageClear();
            }
        }

        // 画面外に落ちた場合
        if (this.player.y > CONSTANTS.CANVAS_HEIGHT + 100 ||
            this.player.y < -100 ||
            this.player.x > CONSTANTS.CANVAS_WIDTH + 100 ||
            this.player.x < -100) {
            this.playerDied();
        }

        // HUD更新
        this.updateHUD();
    }

    draw() {
        // 背景クリア
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 床を描画
        this.ctx.fillStyle = CONSTANTS.COLORS.GROUND;
        for (const ground of this.stage.grounds) {
            this.ctx.fillRect(ground.x, ground.y, ground.width, ground.height);
        }

        // 壁を描画
        this.ctx.fillStyle = CONSTANTS.COLORS.WALL;
        for (const wall of this.stage.walls) {
            this.ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
        }

        // 重力禁止ゾーンを描画
        for (const zone of this.stage.nullZones) {
            zone.draw(this.ctx);
        }

        // トゲを描画
        for (const spike of this.stage.spikes) {
            spike.draw(this.ctx);
        }

        // レーザーを描画
        for (const laser of this.stage.lasers) {
            laser.draw(this.ctx);
        }

        // ドアを描画
        for (const door of this.stage.doors) {
            door.draw(this.ctx);
        }

        // スイッチを描画
        for (const pressureSwitch of this.stage.switches) {
            pressureSwitch.draw(this.ctx);
        }

        // 箱を描画
        for (const box of this.stage.boxes) {
            box.draw(this.ctx);
        }

        // センチネルを描画
        for (const sentinel of this.stage.sentinels) {
            sentinel.draw(this.ctx);
        }

        // ドロイドを描画
        for (const droid of this.stage.droids) {
            droid.draw(this.ctx);
        }

        // ゴールを描画
        if (this.stage.goal) {
            this.stage.goal.draw(this.ctx);
        }

        // プレイヤーを描画
        this.player.draw(this.ctx);
    }

    updateHUD() {
        document.getElementById('current-stage').textContent = this.currentStageNumber;
        document.getElementById('current-gravity').textContent = this.gravityManager.getDirectionName();
    }

    playerDied() {
        if (this.gameState !== 'playing') return;
        
        this.gameState = 'gameover';
        this.showScreen('game-over-screen');
        
        // 2秒後にリスタート
        setTimeout(() => {
            this.loadStage(this.currentStageNumber);
            this.gameState = 'playing';
            this.showScreen('game-screen');
        }, 2000);
    }

    stageClear() {
        if (this.gameState !== 'playing') return;
        
        this.gameState = 'clear';
        
        if (this.currentStageNumber >= TOTAL_STAGES) {
            // 全ステージクリア
            this.showScreen('complete-screen');
        } else {
            this.showScreen('clear-screen');
        }
    }

    nextStage() {
        this.currentStageNumber++;
        this.startGame();
    }

    showScreen(screenId) {
        // すべての画面を非表示
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => screen.classList.remove('active'));

        // 指定された画面を表示
        document.getElementById(screenId).classList.add('active');
    }

    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        if (this.gameState === 'playing') {
            this.update(deltaTime);
            this.draw();
        }

        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// ゲーム開始
window.addEventListener('load', () => {
    const game = new Game();
});
