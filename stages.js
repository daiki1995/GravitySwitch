// ステージデータ定義

const STAGES = {
    // ステージ1: チュートリアル - 重力切り替えの基本
    stage1: {
        playerStart: { x: 50, y: 500 },
        grounds: [
            { x: 0, y: 550, width: 800, height: 50 }
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 }
        ],
        goal: { x: 700, y: 450, width: 50, height: 50 },
        lasers: [
            { x: 250, y: 300, width: 10, height: 250, type: 'periodic', onDuration: 2000, offDuration: 2000 },
            { x: 450, y: 200, width: 10, height: 350, type: 'periodic', onDuration: 1800, offDuration: 1800 }
        ],
        switches: [],
        doors: [],
        boxes: [],
        nullZones: [],
        spikes: [],
        sentinels: [],
        droids: []
    },

    // ステージ2: 重力切り替えで障害物を越える
    stage2: {
        playerStart: { x: 50, y: 500 },
        grounds: [
            { x: 0, y: 550, width: 300, height: 50 },
            { x: 500, y: 550, width: 300, height: 50 }
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 },
            { x: 300, y: 400, width: 20, height: 200 }
        ],
        goal: { x: 700, y: 450, width: 50, height: 50 },
        lasers: [
            { x: 200, y: 250, width: 10, height: 300, type: 'periodic', onDuration: 1600, offDuration: 1400 },
            { x: 600, y: 300, width: 10, height: 250, type: 'periodic', onDuration: 1700, offDuration: 1300 }
        ],
        switches: [],
        doors: [],
        boxes: [],
        nullZones: [],
        spikes: [
            { x: 320, y: 520, width: 160, height: 30 }
        ],
        sentinels: [
            { x: 400, y: 300 },
            { x: 650, y: 250 }
        ],
        droids: []
    },

    // ステージ3: レーザーと重力切り替え
    stage3: {
        playerStart: { x: 50, y: 500 },
        grounds: [
            { x: 0, y: 550, width: 800, height: 50 },
            { x: 0, y: 0, width: 800, height: 20 }
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 }
        ],
        goal: { x: 700, y: 450, width: 50, height: 50 },
        lasers: [
            { x: 300, y: 100, width: 10, height: 450, type: 'gravity', linkedGravity: CONSTANTS.GRAVITY_DIRECTIONS.DOWN, activeWhenMatch: true },
            { x: 150, y: 250, width: 10, height: 300, type: 'periodic', onDuration: 1500, offDuration: 1500 },
            { x: 550, y: 200, width: 10, height: 350, type: 'periodic', onDuration: 1400, offDuration: 1600 }
        ],
        switches: [],
        doors: [],
        boxes: [],
        nullZones: [],
        spikes: [],
        sentinels: [
            { x: 250, y: 150 },
            { x: 600, y: 200 }
        ],
        droids: []
    },

    // ステージ4: 慣性ジャンプと時間差ボタン（仕様書のStage 4）
    stage4: {
        playerStart: { x: 40, y: 520 },
        grounds: [
            { x: 0, y: 550, width: 200, height: 50 },
            { x: 600, y: 550, width: 200, height: 50 }
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 },
            { x: 0, y: 0, width: 800, height: 20 }
        ],
        goal: { x: 720, y: 80, width: 50, height: 50 },
        lasers: [
            { x: 350, y: 200, width: 10, height: 350, type: 'periodic', onDuration: 1800, offDuration: 1200 },
            { x: 500, y: 150, width: 10, height: 400, type: 'periodic', onDuration: 1300, offDuration: 1700 }
        ],
        switches: [
            { x: 400, y: 50 } // 天井のボタン
        ],
        doors: [
            { x: 600, y: 50, width: 20, height: 200, openDirection: 'up' } // シャッター
        ],
        boxes: [],
        nullZones: [],
        spikes: [
            { x: 200, y: 520, width: 400, height: 30 } // トゲの床
        ],
        sentinels: [
            { x: 300, y: 300 },
            { x: 650, y: 250 }
        ],
        droids: []
    },

    // ステージ5: 周期型レーザー
    stage5: {
        playerStart: { x: 50, y: 500 },
        grounds: [
            { x: 0, y: 550, width: 800, height: 50 }
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 }
        ],
        goal: { x: 700, y: 450, width: 50, height: 50 },
        lasers: [
            { x: 300, y: 300, width: 10, height: 250, type: 'periodic', onDuration: 1500, offDuration: 1500 },
            { x: 500, y: 300, width: 10, height: 250, type: 'periodic', onDuration: 1500, offDuration: 1500 }
        ],
        switches: [],
        doors: [],
        boxes: [],
        nullZones: [],
        spikes: [],
        sentinels: [
            { x: 200, y: 200 },
            { x: 600, y: 200 }
        ],
        droids: []
    },

    // ステージ6: ドロイドを囮にする（仕様書のStage 6）
    stage6: {
        playerStart: { x: 40, y: 520 },
        grounds: [
            { x: 0, y: 550, width: 400, height: 50 },
            { x: 600, y: 550, width: 200, height: 50 },
            { x: 300, y: 200, width: 200, height: 20 } // ドロイドの巡回エリア
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 },
            { x: 300, y: 220, width: 20, height: 330 },
            { x: 480, y: 220, width: 20, height: 330 }
        ],
        goal: { x: 700, y: 450, width: 50, height: 50 },
        lasers: [
            { x: 600, y: 200, width: 10, height: 350, type: 'fixed' }, // レーザーゲート
            { x: 150, y: 300, width: 10, height: 250, type: 'periodic', onDuration: 1600, offDuration: 1400 },
            { x: 550, y: 350, width: 10, height: 200, type: 'periodic', onDuration: 1500, offDuration: 1500 }
        ],
        switches: [
            { x: 400, y: 170 } // ドロイドエリア内のボタン
        ],
        doors: [],
        boxes: [],
        nullZones: [
            { x: 480, y: 350, width: 100, height: 150 } // 重力禁止ゾーン
        ],
        spikes: [],
        sentinels: [
            { x: 200, y: 300 },
            { x: 700, y: 250 }
        ],
        droids: [
            { x: 350, y: 170 } // グラビティ・ドロイド
        ]
    },

    // ステージ7: センチネル・アイ
    stage7: {
        playerStart: { x: 50, y: 500 },
        grounds: [
            { x: 0, y: 550, width: 800, height: 50 }
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 }
        ],
        goal: { x: 700, y: 450, width: 50, height: 50 },
        lasers: [
            { x: 250, y: 300, width: 10, height: 250, type: 'periodic', onDuration: 1700, offDuration: 1300 },
            { x: 550, y: 250, width: 10, height: 300, type: 'periodic', onDuration: 1400, offDuration: 1600 }
        ],
        switches: [],
        doors: [],
        boxes: [],
        nullZones: [],
        spikes: [],
        sentinels: [
            { x: 200, y: 150 },
            { x: 400, y: 200 },
            { x: 600, y: 150 },
            { x: 500, y: 350 }
        ],
        droids: []
    },

    // ステージ8: 物理箱とスイッチ
    stage8: {
        playerStart: { x: 50, y: 500 },
        grounds: [
            { x: 0, y: 550, width: 800, height: 50 },
            { x: 300, y: 350, width: 200, height: 20 }
        ],
        walls: [
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 }
        ],
        goal: { x: 700, y: 450, width: 50, height: 50 },
        lasers: [
            { x: 550, y: 300, width: 10, height: 250, type: 'fixed' },
            { x: 200, y: 300, width: 10, height: 250, type: 'periodic', onDuration: 1500, offDuration: 1500 },
            { x: 650, y: 250, width: 10, height: 300, type: 'periodic', onDuration: 1800, offDuration: 1200 }
        ],
        switches: [
            { x: 400, y: 320 }
        ],
        doors: [],
        boxes: [
            { x: 100, y: 500 }
        ],
        nullZones: [],
        spikes: [],
        sentinels: [
            { x: 350, y: 200 },
            { x: 600, y: 250 }
        ],
        droids: []
    }
};

// ステージの総数
const TOTAL_STAGES = Object.keys(STAGES).length;
