// プレイヤークラス
class Player {
    constructor(x, y, gravityManager) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.size = CONSTANTS.PLAYER_SIZE;
        this.rotation = 0;
        this.targetRotation = 0;
        
        this.gravityManager = gravityManager;
        this.gravityManager.subscribe(this);
        
        this.canSwitchGravity = true;
        this.isGrounded = false;
        this.knockbackEndTime = 0;
        
        this.keys = {};
    }

    // 入力処理
    handleInput() {
        // ノックバック中は操作不可
        if (Date.now() < this.knockbackEndTime) return;

        // 重力切り替え
        if (this.canSwitchGravity) {
            if (this.keys['w'] || this.keys['ArrowUp']) {
                this.switchGravity(CONSTANTS.GRAVITY_DIRECTIONS.UP);
                this.keys['w'] = false;
                this.keys['ArrowUp'] = false;
            } else if (this.keys['s'] || this.keys['ArrowDown']) {
                this.switchGravity(CONSTANTS.GRAVITY_DIRECTIONS.DOWN);
                this.keys['s'] = false;
                this.keys['ArrowDown'] = false;
            } else if (this.keys['a'] || this.keys['ArrowLeft']) {
                this.switchGravity(CONSTANTS.GRAVITY_DIRECTIONS.LEFT);
                this.keys['a'] = false;
                this.keys['ArrowLeft'] = false;
            } else if (this.keys['d'] || this.keys['ArrowRight']) {
                this.switchGravity(CONSTANTS.GRAVITY_DIRECTIONS.RIGHT);
                this.keys['d'] = false;
                this.keys['ArrowRight'] = false;
            }
        }
    }

    // 重力切り替え
    switchGravity(direction) {
        if (this.gravityManager.currentDirection === direction) return;
        
        this.gravityManager.setGravityDirection(direction);
        this.applyKnockback();
    }

    // ノックバック効果
    applyKnockback() {
        const knockback = this.gravityManager.getKnockbackDirection();
        this.vx += knockback.x * CONSTANTS.KNOCKBACK_FORCE;
        this.vy += knockback.y * CONSTANTS.KNOCKBACK_FORCE;
        this.knockbackEndTime = Date.now() + CONSTANTS.KNOCKBACK_DURATION;
    }

    // 重力変更通知を受け取る
    onGravityChanged(direction) {
        // 目標回転角度を更新
        if (direction === CONSTANTS.GRAVITY_DIRECTIONS.DOWN) {
            this.targetRotation = 0;
        } else if (direction === CONSTANTS.GRAVITY_DIRECTIONS.UP) {
            this.targetRotation = Math.PI;
        } else if (direction === CONSTANTS.GRAVITY_DIRECTIONS.LEFT) {
            this.targetRotation = Math.PI / 2;
        } else if (direction === CONSTANTS.GRAVITY_DIRECTIONS.RIGHT) {
            this.targetRotation = -Math.PI / 2;
        }
    }

    // 更新
    update(stage) {
        this.handleInput();

        // ノックバック中でなければ移動処理
        if (Date.now() >= this.knockbackEndTime) {
            this.handleMovement(stage);
        }

        // 重力を適用
        const gravity = this.gravityManager.getGravityVector();
        this.vx += gravity.x;
        this.vy += gravity.y;

        // 速度制限
        const maxSpeed = 4;
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > maxSpeed) {
            this.vx = (this.vx / speed) * maxSpeed;
            this.vy = (this.vy / speed) * maxSpeed;
        }

        // 位置を更新
        this.x += this.vx;
        this.y += this.vy;

        // 衝突判定
        this.handleCollisions(stage);

        // 回転を滑らかに更新
        this.updateRotation();

        // 速度をコンソールに表示（デバッグ用）
        if (Math.random() < 0.02) {  // 2%の確率で表示（ログの量を抑制）
            console.log(`速度 - X: ${this.vx.toFixed(2)}, Y: ${this.vy.toFixed(2)}, 合計: ${speed.toFixed(2)}`);
        }
    }

    // 移動処理
    handleMovement(stage) {
        const gravity = this.gravityManager.currentDirection;
        let moveX = 0;
        let moveY = 0;

        // 重力方向に応じた移動
        if (gravity === CONSTANTS.GRAVITY_DIRECTIONS.DOWN || gravity === CONSTANTS.GRAVITY_DIRECTIONS.UP) {
            // 横移動
            if (this.keys['ArrowLeft']) moveX = -CONSTANTS.PLAYER_SPEED;
            if (this.keys['ArrowRight']) moveX = CONSTANTS.PLAYER_SPEED;
        } else {
            // 縦移動
            if (this.keys['ArrowUp']) moveY = -CONSTANTS.PLAYER_SPEED;
            if (this.keys['ArrowDown']) moveY = CONSTANTS.PLAYER_SPEED;
        }

        this.vx = moveX;
        if (gravity === CONSTANTS.GRAVITY_DIRECTIONS.LEFT || gravity === CONSTANTS.GRAVITY_DIRECTIONS.RIGHT) {
            this.vy = moveY;
        }

        // ジャンプ
        if (this.keys[' '] && this.isGrounded) {
            const jump = this.gravityManager.getJumpDirection();
            this.vx += jump.x * CONSTANTS.PLAYER_JUMP_FORCE;
            this.vy += jump.y * CONSTANTS.PLAYER_JUMP_FORCE;
            this.keys[' '] = false;
            this.isGrounded = false;
        }
    }

    // 衝突判定
    handleCollisions(stage) {
        this.isGrounded = false;

        // ステージの壁との衝突
        for (const wall of stage.walls) {
            if (this.checkRectCollision(wall)) {
                this.resolveCollision(wall);
            }
        }

        // 床との衝突
        for (const ground of stage.grounds) {
            if (this.checkRectCollision(ground)) {
                this.resolveCollision(ground);
            }
        }

        // 箱との衝突
        for (const box of stage.boxes) {
            if (this.checkRectCollision(box)) {
                this.resolveCollision(box);
            }
        }
    }

    // 矩形衝突判定
    checkRectCollision(rect) {
        return this.x < rect.x + rect.width &&
               this.x + this.size > rect.x &&
               this.y < rect.y + rect.height &&
               this.y + this.size > rect.y;
    }

    // 衝突解決
    resolveCollision(rect) {
        const gravity = this.gravityManager.currentDirection;
        
        // 重力方向から接地判定
        const playerCenterX = this.x + this.size / 2;
        const playerCenterY = this.y + this.size / 2;
        const rectCenterX = rect.x + rect.width / 2;
        const rectCenterY = rect.y + rect.height / 2;

        const overlapX = (this.size + rect.width) / 2 - Math.abs(playerCenterX - rectCenterX);
        const overlapY = (this.size + rect.height) / 2 - Math.abs(playerCenterY - rectCenterY);

        if (overlapX < overlapY) {
            // 横方向の衝突
            if (playerCenterX < rectCenterX) {
                this.x = rect.x - this.size;
                if (gravity === CONSTANTS.GRAVITY_DIRECTIONS.RIGHT) this.isGrounded = true;
            } else {
                this.x = rect.x + rect.width;
                if (gravity === CONSTANTS.GRAVITY_DIRECTIONS.LEFT) this.isGrounded = true;
            }
            this.vx = 0;
        } else {
            // 縦方向の衝突
            if (playerCenterY < rectCenterY) {
                this.y = rect.y - this.size;
                if (gravity === CONSTANTS.GRAVITY_DIRECTIONS.DOWN) this.isGrounded = true;
            } else {
                this.y = rect.y + rect.height;
                if (gravity === CONSTANTS.GRAVITY_DIRECTIONS.UP) this.isGrounded = true;
            }
            this.vy = 0;
        }
    }

    // 回転更新
    updateRotation() {
        // 最短経路で回転
        let diff = this.targetRotation - this.rotation;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        
        this.rotation += diff * CONSTANTS.PLAYER_ROTATION_SPEED;
    }

    // 描画
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size / 2);
        ctx.rotate(this.rotation);
        
        // プレイヤーを描画（三角形）
        ctx.fillStyle = CONSTANTS.COLORS.PLAYER;
        ctx.beginPath();
        ctx.moveTo(0, -this.size / 2);
        ctx.lineTo(-this.size / 2, this.size / 2);
        ctx.lineTo(this.size / 2, this.size / 2);
        ctx.closePath();
        ctx.fill();
        
        // 輪郭
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // 内側のハイライト
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(0, -this.size / 3);
        ctx.lineTo(-this.size / 4, this.size / 4);
        ctx.lineTo(this.size / 4, this.size / 4);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }

    // 重力切り替え可否を設定
    setGravitySwitchEnabled(enabled) {
        this.canSwitchGravity = enabled;
    }

    // リセット
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.rotation = 0;
        this.targetRotation = 0;
        this.isGrounded = false;
        this.knockbackEndTime = 0;
    }
}
