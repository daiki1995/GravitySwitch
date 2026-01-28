// 敵キャラクタークラス

// センチネル・アイ（固定・索敵型）
class SentinelEye {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 30;
        this.detectionRange = CONSTANTS.SENTINEL_DETECTION_RANGE;
        
        this.state = 'idle'; // 'idle', 'charging', 'warning', 'firing', 'cooldown'
        this.chargeTimer = 0;
        this.warningTimer = 0;
        this.cooldownTimer = 0;
        this.targetPlayer = null;
        this.aimOffsetX = 0;  // 照準のずれ
        this.aimOffsetY = 0;
        
        this.laserStartX = 0;
        this.laserStartY = 0;
        this.laserEndX = 0;
        this.laserEndY = 0;
    }

    update(player, deltaTime) {
        switch (this.state) {
            case 'idle':
                this.updateIdle(player);
                break;
            case 'charging':
                this.updateCharging(player, deltaTime);
                break;
            case 'warning':
                this.updateWarning(player, deltaTime);
                break;
            case 'firing':
                this.updateFiring(deltaTime);
                break;
            case 'cooldown':
                this.updateCooldown(deltaTime);
                break;
        }
    }

    updateIdle(player) {
        // プレイヤーとの距離をチェック
        const dx = player.x + player.size / 2 - this.x;
        const dy = player.y + player.size / 2 - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= this.detectionRange) {
            // Raycastでプレイヤーが視界にいるかチェック（簡易版）
            this.state = 'charging';
            this.chargeTimer = 0;
            this.targetPlayer = { x: player.x, y: player.y };
        }
    }

    updateCharging(player, deltaTime) {
        this.chargeTimer += deltaTime;
        
        // プレイヤーの少し前の位置を記録（避けられるように）
        const predictTime = 0.3; // 0.3秒前の位置を狙う
        this.targetPlayer = { 
            x: player.x + player.size / 2 - player.vx * predictTime, 
            y: player.y + player.size / 2 - player.vy * predictTime
        };

        if (this.chargeTimer >= CONSTANTS.SENTINEL_CHARGE_TIME) {
            this.state = 'warning';
            this.warningTimer = 0;
            // 照準をロック（少しずらす）
            this.aimOffsetX = (Math.random() - 0.5) * 60; // ±30のランダムなずれ
            this.aimOffsetY = (Math.random() - 0.5) * 60;
        }
    }

    updateWarning(player, deltaTime) {
        this.warningTimer += deltaTime;
        
        // 1秒間の警告状態（予備動作）
        if (this.warningTimer >= 1000) {
            this.state = 'firing';
            this.fireLaser();
        }
    }

    fireLaser() {
        // レーザーの始点と終点を計算（照準のずれを適用）
        this.laserStartX = this.x;
        this.laserStartY = this.y;
        
        const targetX = this.targetPlayer.x + this.aimOffsetX;
        const targetY = this.targetPlayer.y + this.aimOffsetY;
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        // 画面端まで延長
        const extend = 1000;
        this.laserEndX = this.x + (dx / length) * extend;
        this.laserEndY = this.y + (dy / length) * extend;
    }

    updateFiring(deltaTime) {
        // 発射は一瞬
        this.state = 'cooldown';
        this.cooldownTimer = 0;
    }

    updateCooldown(deltaTime) {
        this.cooldownTimer += deltaTime;
        
        if (this.cooldownTimer >= CONSTANTS.SENTINEL_COOLDOWN) {
            this.state = 'idle';
        }
    }

    checkLaserHit(player) {
        if (this.state !== 'firing') return false;

        // レーザーとプレイヤーの衝突判定
        const laserWidth = CONSTANTS.SENTINEL_LASER_WIDTH;
        
        // 線分とプレイヤーの矩形の衝突判定（簡易版）
        return this.lineRectCollision(
            this.laserStartX, this.laserStartY,
            this.laserEndX, this.laserEndY,
            player.x, player.y, player.size, player.size,
            laserWidth
        );
    }

    lineRectCollision(x1, y1, x2, y2, rx, ry, rw, rh, lineWidth) {
        // 矩形の中心点との距離をチェック
        const cx = rx + rw / 2;
        const cy = ry + rh / 2;
        
        const dist = this.pointToLineDistance(cx, cy, x1, y1, x2, y2);
        return dist < (Math.max(rw, rh) / 2 + lineWidth);
    }

    pointToLineDistance(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.sqrt(dx * dx + dy * dy);
        
        if (len === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
        
        const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (len * len)));
        const projX = x1 + t * dx;
        const projY = y1 + t * dy;
        
        return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2);
    }

    draw(ctx) {
        // センチネル本体
        ctx.fillStyle = CONSTANTS.COLORS.SENTINEL;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 目
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 4, 0, Math.PI * 2);
        ctx.fill();

        // チャージ中のエフェクト
        if (this.state === 'charging') {
            const chargeProgress = this.chargeTimer / CONSTANTS.SENTINEL_CHARGE_TIME;
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 3;
            ctx.globalAlpha = chargeProgress;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size / 2 + 5, 0, Math.PI * 2 * chargeProgress);
            ctx.stroke();
            ctx.globalAlpha = 1;

            // 照準線（薄く）
            if (this.targetPlayer) {
                ctx.strokeStyle = 'rgba(255, 170, 0, 0.3)';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(this.targetPlayer.x, this.targetPlayer.y);
                ctx.stroke();
                ctx.setLineDash([]);
            }
        }

        // 警告状態（予備動作）
        if (this.state === 'warning') {
            // 強く点滅する警告エフェクト
            const flashIntensity = Math.sin(this.warningTimer * 0.02) * 0.5 + 0.5;
            
            // 赤く点滅する輪
            ctx.strokeStyle = `rgba(255, 0, 0, ${flashIntensity})`;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size / 2 + 10, 0, Math.PI * 2);
            ctx.stroke();
            
            // 警告の照準線（太く、点滅）
            if (this.targetPlayer) {
                const targetX = this.targetPlayer.x + this.aimOffsetX;
                const targetY = this.targetPlayer.y + this.aimOffsetY;
                
                ctx.strokeStyle = `rgba(255, 0, 0, ${flashIntensity * 0.7})`;
                ctx.lineWidth = 4;
                ctx.setLineDash([10, 5]);
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(targetX, targetY);
                ctx.stroke();
                ctx.setLineDash([]);
            }
        }

        // レーザー発射
        if (this.state === 'firing') {
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = CONSTANTS.SENTINEL_LASER_WIDTH;
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ff0000';
            ctx.beginPath();
            ctx.moveTo(this.laserStartX, this.laserStartY);
            ctx.lineTo(this.laserEndX, this.laserEndY);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
    }
}

// グラビティ・ドロイド（移動・同調型）
class GravityDroid {
    constructor(x, y, gravityManager) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.size = CONSTANTS.DROID_SIZE;
        this.speed = CONSTANTS.DROID_SPEED;
        
        this.gravityManager = gravityManager;
        this.gravityManager.subscribe(this);
        
        this.direction = 1; // 1: right, -1: left
        this.isGrounded = false;
    }

    onGravityChanged(direction) {
        // 重力変更時、新しい方向に落下する
    }

    update(stage) {
        // 重力を適用
        const gravity = this.gravityManager.getGravityVector();
        this.vx += gravity.x;
        this.vy += gravity.y;

        // パトロール移動
        const gravityDir = this.gravityManager.currentDirection;
        if (gravityDir === CONSTANTS.GRAVITY_DIRECTIONS.DOWN || 
            gravityDir === CONSTANTS.GRAVITY_DIRECTIONS.UP) {
            this.vx = this.direction * this.speed;
        } else if (gravityDir === CONSTANTS.GRAVITY_DIRECTIONS.LEFT || 
                   gravityDir === CONSTANTS.GRAVITY_DIRECTIONS.RIGHT) {
            this.vy = this.direction * this.speed;
        }

        // 速度制限
        const maxSpeed = 15;
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > maxSpeed) {
            this.vx = (this.vx / speed) * maxSpeed;
            this.vy = (this.vy / speed) * maxSpeed;
        }

        // 位置更新
        this.x += this.vx;
        this.y += this.vy;

        // 衝突判定
        this.handleCollisions(stage);
    }

    handleCollisions(stage) {
        this.isGrounded = false;

        // 壁との衝突
        for (const wall of stage.walls) {
            if (this.checkRectCollision(wall)) {
                this.resolveCollision(wall);
                this.direction *= -1; // 壁にぶつかったら反転
            }
        }

        // 床との衝突
        for (const ground of stage.grounds) {
            if (this.checkRectCollision(ground)) {
                this.resolveCollision(ground);
            }
        }
    }

    checkRectCollision(rect) {
        return this.x < rect.x + rect.width &&
               this.x + this.size > rect.x &&
               this.y < rect.y + rect.height &&
               this.y + this.size > rect.y;
    }

    resolveCollision(rect) {
        const droidCenterX = this.x + this.size / 2;
        const droidCenterY = this.y + this.size / 2;
        const rectCenterX = rect.x + rect.width / 2;
        const rectCenterY = rect.y + rect.height / 2;

        const overlapX = (this.size + rect.width) / 2 - Math.abs(droidCenterX - rectCenterX);
        const overlapY = (this.size + rect.height) / 2 - Math.abs(droidCenterY - rectCenterY);

        if (overlapX < overlapY) {
            if (droidCenterX < rectCenterX) {
                this.x = rect.x - this.size;
            } else {
                this.x = rect.x + rect.width;
            }
            this.vx = 0;
        } else {
            if (droidCenterY < rectCenterY) {
                this.y = rect.y - this.size;
            } else {
                this.y = rect.y + rect.height;
            }
            this.vy = 0;
            this.isGrounded = true;
        }
    }

    checkPlayerCollision(player) {
        return player.x < this.x + this.size &&
               player.x + player.size > this.x &&
               player.y < this.y + this.size &&
               player.y + player.size > this.y;
    }

    draw(ctx) {
        ctx.fillStyle = CONSTANTS.COLORS.DROID;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        
        ctx.strokeStyle = '#6a0dad';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.size, this.size);
        
        // ドロイドの目
        ctx.fillStyle = '#ff0000';
        const eyeSize = 5;
        ctx.fillRect(this.x + 5, this.y + 8, eyeSize, eyeSize);
        ctx.fillRect(this.x + this.size - 10, this.y + 8, eyeSize, eyeSize);
    }
}
