// 重力管理システム（Observerパターン）
class GravityManager {
    constructor() {
        this.currentDirection = CONSTANTS.GRAVITY_DIRECTIONS.DOWN;
        this.subscribers = [];
    }

    // 購読者を登録
    subscribe(subscriber) {
        if (!this.subscribers.includes(subscriber)) {
            this.subscribers.push(subscriber);
        }
    }

    // 購読者を解除
    unsubscribe(subscriber) {
        this.subscribers = this.subscribers.filter(s => s !== subscriber);
    }

    // 重力方向を変更
    setGravityDirection(direction) {
        if (this.currentDirection === direction) return;
        
        this.currentDirection = direction;
        this.notifySubscribers();
    }

    // すべての購読者に通知
    notifySubscribers() {
        this.subscribers.forEach(subscriber => {
            if (subscriber.onGravityChanged) {
                subscriber.onGravityChanged(this.currentDirection);
            }
        });
    }

    // 現在の重力ベクトルを取得
    getGravityVector() {
        // X方向とY方向で異なる重力加速度を適用
        const magnitude = (this.currentDirection.x !== 0) ? 
            CONSTANTS.GRAVITY_MAGNITUDE_X : 
            CONSTANTS.GRAVITY_MAGNITUDE_Y;
        
        return {
            x: this.currentDirection.x * magnitude,
            y: this.currentDirection.y * magnitude
        };
    }

    // ジャンプ方向を取得（重力の逆方向）
    getJumpDirection() {
        return {
            x: -this.currentDirection.x,
            y: -this.currentDirection.y
        };
    }

    // ノックバック方向を取得
    getKnockbackDirection() {
        return {
            x: -this.currentDirection.x,
            y: -this.currentDirection.y
        };
    }

    // 現在の重力方向名を取得
    getDirectionName() {
        return this.currentDirection.name;
    }
}
