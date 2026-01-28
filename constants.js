// ゲーム定数
const CONSTANTS = {
    // Canvas設定
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    TILE_SIZE: 40,

    // 物理定数
    GRAVITY_MAGNITUDE_X: 1.5,  // X方向（左右）の重力加速度
    GRAVITY_MAGNITUDE_Y: 0.6,  // Y方向（上下）の重力加速度
    FRICTION: 0.85,
    
    // プレイヤー設定
    PLAYER_SIZE: 30,
    PLAYER_SPEED: 6,
    PLAYER_JUMP_FORCE: 12,
    PLAYER_ROTATION_SPEED: 0.15,
    KNOCKBACK_FORCE: 5,
    KNOCKBACK_DURATION: 100, // ミリ秒

    // 敵設定
    SENTINEL_CHARGE_TIME: 1200, // 1.2秒
    SENTINEL_COOLDOWN: 1500, // 1.5秒
    SENTINEL_DETECTION_RANGE: 300,
    SENTINEL_LASER_WIDTH: 5,
    
    DROID_SPEED: 2,
    DROID_SIZE: 25,

    // ギミック設定
    LASER_WIDTH: 8,
    DOOR_THICKNESS: 10,
    SWITCH_SIZE: 20,
    BOX_SIZE: 35,

    // 色設定
    COLORS: {
        PLAYER: '#00BFFF',
        GROUND: '#4169E1',
        WALL: '#1E3A8A',
        LASER_ACTIVE: '#FF0000',
        LASER_INACTIVE: '#FFAAAA',
        GRAVITY_NULL_ZONE: 'rgba(138, 43, 226, 0.4)',
        SWITCH_NORMAL: '#888888',
        SWITCH_PRESSED: '#00FF00',
        DOOR: '#A0522D',
        BOX: '#FFD700',
        GOAL: '#00FF00',
        SPIKE: '#FF4500',
        SENTINEL: '#FF1493',
        DROID: '#9370DB'
    },

    // 重力方向
    GRAVITY_DIRECTIONS: {
        DOWN: { x: 0, y: 1, name: '下' },
        UP: { x: 0, y: -1, name: '上' },
        LEFT: { x: -1, y: 0, name: '左' },
        RIGHT: { x: 1, y: 0, name: '右' }
    }
};
