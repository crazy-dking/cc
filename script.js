// 游戏配置
const CONFIG = {
    TIME_LIMIT: 60, // 每轮游戏时间（秒）
    HINT_COST: 0,   // 提示不扣分
    SKIP_PENALTY: 5, // 跳过扣分
    CORRECT_SCORE: 10, // 答对得分
    MAX_HINTS: 3    // 最大提示次数
};

// 词库
const WORDS = [
    { word: '太阳', hint: '天上发光发热的星球' },
    { word: '房子', hint: '人们居住的建筑' },
    { word: '汽车', hint: '有四个轮子的交通工具' },
    { word: '猫', hint: '会喵喵叫的宠物' },
    { word: '树', hint: '有树干和树叶的植物' },
    { word: '鱼', hint: '生活在水里的动物' },
    { word: '飞机', hint: '在天上飞的交通工具' },
    { word: '花', hint: '有花瓣，很漂亮' },
    { word: '月亮', hint: '晚上天上的发光体' },
    { word: '苹果', hint: '红色的水果' },
    { word: '眼镜', hint: '戴在眼睛上帮助看清楚' },
    { word: '雨伞', hint: '下雨天用来遮雨' },
    { word: '自行车', hint: '两个轮子的交通工具' },
    { word: '电视', hint: '可以看节目的电器' },
    { word: '笑脸', hint: '开心时的表情' },
    { word: '星星', hint: '晚上天上一闪一闪的' },
    { word: '蝴蝶', hint: '有漂亮翅膀会飞的昆虫' },
    { word: '雪人', hint: '冬天用雪堆的' },
    { word: '蛋糕', hint: '生日时吃的甜点' },
    { word: '足球', hint: '圆形的运动用球' }
];

// 游戏状态
let gameState = {
    isPlaying: false,
    score: 0,
    currentWord: null,
    timeLeft: CONFIG.TIME_LIMIT,
    timer: null,
    hintsLeft: CONFIG.MAX_HINTS,
    correctCount: 0,
    usedWords: []
};

// 画布相关
let canvas, ctx;
let isDrawing = false;
let currentColor = '#000000';
let brushSize = 3;
let isEraser = false;

// DOM 元素
const elements = {
    canvas: document.getElementById('drawCanvas'),
    colorPicker: document.getElementById('colorPicker'),
    brushSize: document.getElementById('brushSize'),
    brushSizeValue: document.getElementById('brushSizeValue'),
    eraserBtn: document.getElementById('eraserBtn'),
    clearBtn: document.getElementById('clearBtn'),
    guessInput: document.getElementById('guessInput'),
    guessBtn: document.getElementById('guessBtn'),
    startBtn: document.getElementById('startBtn'),
    skipBtn: document.getElementById('skipBtn'),
    hintBtn: document.getElementById('hintBtn'),
    wordDisplay: document.getElementById('word-display'),
    hint: document.getElementById('hint'),
    result: document.getElementById('result'),
    score: document.getElementById('score'),
    timer: document.getElementById('timer'),
    gameOverModal: document.getElementById('gameOverModal'),
    finalScore: document.getElementById('finalScore'),
    correctCount: document.getElementById('correctCount'),
    restartBtn: document.getElementById('restartBtn')
};

// 初始化
function init() {
    canvas = elements.canvas;
    ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    setupEventListeners();
    updateDisplay();
}

// 设置事件监听
function setupEventListeners() {
    // 画布事件
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // 触摸事件（移动端支持）
    canvas.addEventListener('touchstart', handleTouch);
    canvas.addEventListener('touchmove', handleTouch);
    canvas.addEventListener('touchend', stopDrawing);
    
    // 工具栏事件
    elements.colorPicker.addEventListener('change', (e) => {
        currentColor = e.target.value;
        isEraser = false;
        elements.eraserBtn.classList.remove('active');
    });
    
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentColor = e.target.dataset.color;
            elements.colorPicker.value = currentColor;
            isEraser = false;
            elements.eraserBtn.classList.remove('active');
            
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        });
    });
    
    elements.brushSize.addEventListener('input', (e) => {
        brushSize = e.target.value;
        elements.brushSizeValue.textContent = brushSize;
    });
    
    elements.eraserBtn.addEventListener('click', toggleEraser);
    elements.clearBtn.addEventListener('click', clearCanvas);
    
    // 游戏控制
    elements.startBtn.addEventListener('click', startGame);
    elements.skipBtn.addEventListener('click', skipWord);
    elements.hintBtn.addEventListener('click', showHint);
    elements.guessBtn.addEventListener('click', checkGuess);
    elements.restartBtn.addEventListener('click', restartGame);
    
    // 输入框回车提交
    elements.guessInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !elements.guessBtn.disabled) {
            checkGuess();
        }
    });
}

// 绘图功能
function startDrawing(e) {
    isDrawing = true;
    const pos = getMousePos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
}

function draw(e) {
    if (!isDrawing) return;
    
    const pos = getMousePos(e);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : currentColor;
    ctx.lineWidth = isEraser ? brushSize * 3 : brushSize;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
}

function stopDrawing() {
    isDrawing = false;
}

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

function handleTouch(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 'mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
}

function toggleEraser() {
    isEraser = !isEraser;
    elements.eraserBtn.classList.toggle('active');
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// 游戏逻辑
function startGame() {
    gameState.isPlaying = true;
    gameState.score = 0;
    gameState.correctCount = 0;
    gameState.usedWords = [];
    
    elements.startBtn.disabled = true;
    elements.guessInput.disabled = false;
    elements.guessBtn.disabled = false;
    elements.skipBtn.disabled = false;
    
    clearCanvas();
    nextWord();
}

function nextWord() {
    // 获取未使用的词
    const availableWords = WORDS.filter(w => !gameState.usedWords.includes(w.word));
    
    if (availableWords.length === 0) {
        // 所有词都用过了，重置
        gameState.usedWords = [];
        return nextWord();
    }
    
    // 随机选择一个词
    const randomIndex = Math.floor(Math.random() * availableWords.length);
    gameState.currentWord = availableWords[randomIndex];
    gameState.usedWords.push(gameState.currentWord.word);
    gameState.hintsLeft = CONFIG.MAX_HINTS;
    gameState.timeLeft = CONFIG.TIME_LIMIT;
    
    // 更新显示
    elements.wordDisplay.innerHTML = `<p class="word">${gameState.currentWord.word}</p>`;
    elements.hint.textContent = '';
    elements.result.textContent = '';
    elements.result.className = 'result';
    elements.guessInput.value = '';
    elements.hintBtn.disabled = false;
    elements.hintBtn.textContent = `💡 提示 (${gameState.hintsLeft})`;
    
    clearCanvas();
    startTimer();
}

function startTimer() {
    clearInterval(gameState.timer);
    
    gameState.timer = setInterval(() => {
        gameState.timeLeft--;
        elements.timer.textContent = gameState.timeLeft;
        
        if (gameState.timeLeft <= 0) {
            timeUp();
        }
    }, 1000);
}

function timeUp() {
    clearInterval(gameState.timer);
    showResult('⏰ 时间到！答案是: ' + gameState.currentWord.word, 'wrong');
    
    setTimeout(() => {
        if (gameState.isPlaying) {
            nextWord();
        }
    }, 2000);
}

function skipWord() {
    gameState.score = Math.max(0, gameState.score - CONFIG.SKIP_PENALTY);
    updateDisplay();
    showResult('⏭️ 已跳过！答案是: ' + gameState.currentWord.word, 'wrong');
    
    setTimeout(() => {
        nextWord();
    }, 1500);
}

function showHint() {
    if (gameState.hintsLeft > 0) {
        gameState.hintsLeft--;
        elements.hint.textContent = '💡 提示: ' + gameState.currentWord.hint;
        elements.hintBtn.textContent = `💡 提示 (${gameState.hintsLeft})`;
        
        if (gameState.hintsLeft === 0) {
            elements.hintBtn.disabled = true;
        }
    }
}

function checkGuess() {
    const guess = elements.guessInput.value.trim();
    
    if (!guess) {
        return;
    }
    
    if (guess === gameState.currentWord.word) {
        // 答对了
        gameState.score += CONFIG.CORRECT_SCORE;
        gameState.correctCount++;
        updateDisplay();
        showResult('🎉 太棒了！答对了！', 'correct');
        
        clearInterval(gameState.timer);
        
        setTimeout(() => {
            nextWord();
        }, 1500);
    } else {
        // 答错了
        showResult('❌ 不对哦，再想想！', 'wrong');
        elements.guessInput.value = '';
        
        setTimeout(() => {
            elements.result.textContent = '';
            elements.result.className = 'result';
        }, 1000);
    }
}

function showResult(message, type) {
    elements.result.textContent = message;
    elements.result.className = 'result ' + type;
}

function updateDisplay() {
    elements.score.textContent = gameState.score;
    elements.timer.textContent = gameState.timeLeft;
}

function endGame() {
    gameState.isPlaying = false;
    clearInterval(gameState.timer);
    
    elements.finalScore.textContent = gameState.score;
    elements.correctCount.textContent = gameState.correctCount;
    elements.gameOverModal.classList.add('show');
    
    elements.guessInput.disabled = true;
    elements.guessBtn.disabled = true;
    elements.skipBtn.disabled = true;
    elements.hintBtn.disabled = true;
}

function restartGame() {
    elements.gameOverModal.classList.remove('show');
    elements.startBtn.disabled = false;
    elements.wordDisplay.innerHTML = '<p>点击"开始游戏"开始挑战！</p>';
    elements.hint.textContent = '';
    elements.result.textContent = '';
    clearCanvas();
    updateDisplay();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
