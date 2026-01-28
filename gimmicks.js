// ギミッククラス群

// 重力禁止ゾーン
class GravityNullZone {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    checkPlayerInside(player) {
        return player.x < this.x + this.width &&
               player.x + player.size > this.x &&
               player.y < this.y + this.height &&
               player.y + player.size > this.y;
    }

    draw(ctx) {
        ctx.fillStyle = CONSTANTS.COLORS.GRAVITY_NULL_ZONE;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // 枠線
        ctx.strokeStyle = '#4a90e2';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}

// レーザーグリッド
class LaserGrid {
    constructor(x, y, width, height, type = 'fixed', options = {}) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type; // 'fixed', 'gravity', 'periodic'
        this.isActive = true;
        this.connectedSwitchPressed = false;

        // 重力連動型の設定
        this.linkedGravity = options.linkedGravity || CONSTANTS.GRAVITY_DIRECTIONS.UP;
        this.activeWhenMatch = options.activeWhenMatch !== undefined ? options.activeWhenMatch : true;

        // 周期型の設定
        this.onDuration = options.onDuration || 2000;
        this.offDuration = options.offDuration || 2000;
        this.timer = 0;

        if (type === 'gravity') {
            // GravityManagerに購読
            this.gravityManager = options.gravityManager;
            if (this.gravityManager) {
                this.gravityManager.subscribe(this);
            }
        }
    }

    onGravityChanged(direction) {
        if (this.type === 'gravity') {
            const matches = direction === this.linkedGravity;
            this.isActive = this.activeWhenMatch ? matches : !matches;
        }
    }

    update(deltaTime) {
        // スイッチで制御されている場合
        if (this.connectedSwitchPressed) {
            this.isActive = false;
            return;
        }

        // 周期型の更新
        if (this.type === 'periodic') {
            this.timer += deltaTime;
            const cycleDuration = this.onDuration + this.offDuration;
            const timeInCycle = this.timer % cycleDuration;
            this.isActive = timeInCycle < this.onDuration;
        }
    }

    checkPlayerCollision(player) {
        if (!this.isActive) return false;
        
        return player.x < this.x + this.width &&
               player.x + player.size > this.x &&
               player.y < this.y + this.height &&
               player.y + player.size > this.y;
    }

    setControlledBySwitch(pressed) {
        this.connectedSwitchPressed = pressed;
    }

    draw(ctx) {
        ctx.fillStyle = this.isActive ? 
            CONSTANTS.COLORS.LASER_ACTIVE : 
            CONSTANTS.COLORS.LASER_INACTIVE;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        if (this.isActive) {
            // 発光エフェクト
            ctx.shadowBlur = 20;
            ctx.shadowColor = CONSTANTS.COLORS.LASER_ACTIVE;
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
    }
}

// 重量感知スイッチ
class PressureSwitch {
    constructor(x, y, connectedObjects = []) {
        this.x = x;
        this.y = y;
        this.width = CONSTANTS.SWITCH_SIZE;
        this.height = CONSTANTS.SWITCH_SIZE;
        this.connectedObjects = connectedObjects;
        this.isPressed = false;
        this.objectsOnSwitch = 0;
    }

    update(player, boxes) {
        this.objectsOnSwitch = 0;

        // プレイヤーがスイッチの上にいるか
        if (this.checkCollision(player)) {
            this.objectsOnSwitch++;
        }

        // 箱がスイッチの上にいるか
        for (const box of boxes) {
            if (this.checkCollisionWithBox(box)) {
                this.objectsOnSwitch++;
            }
        }

        const newPressedState = this.objectsOnSwitch > 0;
        if (newPressedState !== this.isPressed) {
            this.isPressed = newPressedState;
            this.notifyConnectedObjects();
        }
    }

    checkCollision(obj) {
        return obj.x < this.x + this.width &&
               obj.x + obj.size > this.x &&
               obj.y < this.y + this.height &&
               obj.y + obj.size > this.y;
    }

    checkCollisionWithBox(box) {
        return box.x < this.x + this.width &&
               box.x + box.size > this.x &&
               box.y < this.y + this.height &&
               box.y + box.size > this.y;
    }

    notifyConnectedObjects() {
        for (const obj of this.connectedObjects) {
            if (obj.setControlledBySwitch) {
                obj.setControlledBySwitch(this.isPressed);
            } else if (obj.setOpen) {
                obj.setOpen(this.isPressed);
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.isPressed ? 
            CONSTANTS.COLORS.SWITCH_PRESSED : 
            CONSTANTS.COLORS.SWITCH_NORMAL;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}

// ドア
class Door {
    constructor(x, y, width, height, openDirection = 'up') {
        this.closedX = x;
        this.closedY = y;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.openDirection = openDirection;
        this.isOpen = false;

        // 開いた時の位置を計算
        const openDistance = Math.max(width, height) + 20;
        switch (openDirection) {
            case 'up':
                this.openY = y - openDistance;
                this.openX = x;
                break;
            case 'down':
                this.openY = y + openDistance;
                this.openX = x;
                break;
            case 'left':
                this.openX = x - openDistance;
                this.openY = y;
                break;
            case 'right':
                this.openX = x + openDistance;
                this.openY = y;
                break;
        }
    }

    setOpen(open) {
        this.isOpen = open;
    }

    update() {
        // スムーズに移動
        const targetX = this.isOpen ? this.openX : this.closedX;
        const targetY = this.isOpen ? this.openY : this.closedY;
        
        this.x += (targetX - this.x) * 0.1;
        this.y += (targetY - this.y) * 0.1;
    }

    draw(ctx) {
        ctx.fillStyle = CONSTANTS.COLORS.DOOR;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 4;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // 縦線を追加してドアらしさを強調
        ctx.strokeStyle = '#4A3520';
        ctx.lineWidth = 2;
        const lineCount = Math.floor(this.width / 15);
        for (let i = 1; i < lineCount; i++) {
            const x = this.x + (i * this.width) / lineCount;
            ctx.beginPath();
            ctx.moveTo(x, this.y);
            ctx.lineTo(x, this.y + this.height);
            ctx.stroke();
        }
    }
}

// 物理箱
class PhysicsBox {
    constructor(x, y, gravityManager) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.size = CONSTANTS.BOX_SIZE;
        this.gravityManager = gravityManager;
        this.gravityManager.subscribe(this);
    }

    onGravityChanged(direction) {
        // 重力方向が変わった通知を受け取る
    }

    update(stage) {
        // 重力を適用
        const gravity = this.gravityManager.getGravityVector();
        this.vx += gravity.x;
        this.vy += gravity.y;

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
        // 壁との衝突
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
    }

    checkRectCollision(rect) {
        return this.x < rect.x + rect.width &&
               this.x + this.size > rect.x &&
               this.y < rect.y + rect.height &&
               this.y + this.size > rect.y;
    }

    resolveCollision(rect) {
        const boxCenterX = this.x + this.size / 2;
        const boxCenterY = this.y + this.size / 2;
        const rectCenterX = rect.x + rect.width / 2;
        const rectCenterY = rect.y + rect.height / 2;

        const overlapX = (this.size + rect.width) / 2 - Math.abs(boxCenterX - rectCenterX);
        const overlapY = (this.size + rect.height) / 2 - Math.abs(boxCenterY - rectCenterY);

        if (overlapX < overlapY) {
            if (boxCenterX < rectCenterX) {
                this.x = rect.x - this.size;
            } else {
                this.x = rect.x + rect.width;
            }
            this.vx = 0;
        } else {
            if (boxCenterY < rectCenterY) {
                this.y = rect.y - this.size;
            } else {
                this.y = rect.y + rect.height;
            }
            this.vy = 0;
        }
    }

    draw(ctx) {
        ctx.fillStyle = CONSTANTS.COLORS.BOX;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x, this.y, this.size, this.size);
        
        // クレートのデザイン
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.size, this.y + this.size);
        ctx.moveTo(this.x + this.size, this.y);
        ctx.lineTo(this.x, this.y + this.size);
        ctx.stroke();
    }
}

// ゴール
class Goal {
    constructor(x, y, width = 50, height = 50) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.animationFrame = 0;
    }

    checkPlayerReached(player) {
        return player.x < this.x + this.width &&
               player.x + player.size > this.x &&
               player.y < this.y + this.height &&
               player.y + player.size > this.y;
    }

    update() {
        this.animationFrame += 0.1;
    }

    draw(ctx) {
        const pulse = Math.sin(this.animationFrame) * 0.3 + 0.7;
        
        ctx.fillStyle = CONSTANTS.COLORS.GOAL;
        ctx.globalAlpha = pulse;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.globalAlpha = 1;
        
        ctx.strokeStyle = CONSTANTS.COLORS.GOAL;
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // "GOAL"テキスト
        ctx.fillStyle = '#000';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GOAL', this.x + this.width / 2, this.y + this.height / 2);
    }
}

// トゲ（ハザード）
class Spike {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    checkPlayerCollision(player) {
        return player.x < this.x + this.width &&
               player.x + player.size > this.x &&
               player.y < this.y + this.height &&
               player.y + player.size > this.y;
    }

    draw(ctx) {
        ctx.fillStyle = CONSTANTS.COLORS.SPIKE;
        
        // トゲの形を描画
        const spikeCount = Math.floor(this.width / 20);
        ctx.beginPath();
        for (let i = 0; i < spikeCount; i++) {
            const x1 = this.x + (i * this.width) / spikeCount;
            const x2 = this.x + ((i + 0.5) * this.width) / spikeCount;
            const x3 = this.x + ((i + 1) * this.width) / spikeCount;
            
            ctx.moveTo(x1, this.y + this.height);
            ctx.lineTo(x2, this.y);
            ctx.lineTo(x3, this.y + this.height);
        }
        ctx.closePath();
        ctx.fill();
        
        // 輪郭を強調
        ctx.strokeStyle = '#8B0000';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}
