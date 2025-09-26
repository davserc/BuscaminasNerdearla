const ROWS = 8;
const COLS = 8;
const MINES = 10;

let board = [];
let gameOver = false;
let firstClick = true;
let minesLeft = MINES;

function createBoard() {
    board = [];
    for (let i = 0; i < ROWS; i++) {
        board[i] = [];
        for (let j = 0; j < COLS; j++) {
            board[i][j] = {
                mine: false,
                revealed: false,
                flagged: false,
                count: 0
            };
        }
    }
}

function placeMines(excludeRow, excludeCol) {
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        const row = Math.floor(Math.random() * ROWS);
        const col = Math.floor(Math.random() * COLS);
        
        if (!board[row][col].mine && !(row === excludeRow && col === excludeCol)) {
            board[row][col].mine = true;
            minesPlaced++;
            
            // Actualizar contadores alrededor
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const newRow = row + i;
                    const newCol = col + j;
                    if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
                        board[newRow][newCol].count++;
                    }
                }
            }
        }
    }
}

function renderBoard() {
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.onclick = () => revealCell(i, j);
            cell.oncontextmenu = (e) => {
                e.preventDefault();
                toggleFlag(i, j);
            };
            
            const cellData = board[i][j];
            
            if (cellData.flagged) {
                cell.classList.add('flagged');
                cell.textContent = '🚩';
            } else if (cellData.revealed) {
                cell.classList.add('revealed');
                if (cellData.mine) {
                    cell.classList.add('mine');
                    cell.textContent = '💣';
                } else if (cellData.count > 0) {
                    cell.textContent = cellData.count;
                    cell.style.color = getNumberColor(cellData.count);
                }
            }
            
            grid.appendChild(cell);
        }
    }
}

function getNumberColor(count) {
    const colors = ['', '#0000ff', '#008000', '#ff0000', '#800080', '#800000', '#008080', '#000000', '#808080'];
    return colors[count] || '#000000';
}

function revealCell(row, col) {
    if (gameOver || board[row][col].revealed || board[row][col].flagged) return;
    
    if (firstClick) {
        placeMines(row, col);
        firstClick = false;
    }
    
    board[row][col].revealed = true;
    
    if (board[row][col].mine) {
        gameOver = true;
        document.getElementById('status').textContent = '💥 ¡Perdiste!';
        document.getElementById('status').className = 'game-over';
        revealAllMines();
    } else {
        if (board[row][col].count === 0) {
            // Revelar celdas vacías adyacentes
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const newRow = row + i;
                    const newCol = col + j;
                    if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
                        revealCell(newRow, newCol);
                    }
                }
            }
        }
        
        checkWin();
    }
    
    renderBoard();
}

function toggleFlag(row, col) {
    if (gameOver || board[row][col].revealed) return;
    
    board[row][col].flagged = !board[row][col].flagged;
    minesLeft += board[row][col].flagged ? -1 : 1;
    document.getElementById('mines-count').textContent = minesLeft;
    renderBoard();
}

function revealAllMines() {
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            if (board[i][j].mine) {
                board[i][j].revealed = true;
            }
        }
    }
}

function checkWin() {
    let revealedCount = 0;
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            if (board[i][j].revealed && !board[i][j].mine) {
                revealedCount++;
            }
        }
    }
    
    if (revealedCount === ROWS * COLS - MINES) {
        gameOver = true;
        document.getElementById('status').textContent = '🎉 ¡Ganaste!';
        document.getElementById('status').className = 'win';
    }
}

function newGame() {
    gameOver = false;
    firstClick = true;
    minesLeft = MINES;
    document.getElementById('mines-count').textContent = MINES;
    document.getElementById('status').textContent = 'Haz clic para empezar';
    document.getElementById('status').className = '';
    createBoard();
    renderBoard();
}

// Inicializar juego
newGame();