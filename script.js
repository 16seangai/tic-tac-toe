function createPlayer(name, marker) {
	return { name, marker };
}

function createGame(player1Name, player2Name) {
    const player1 = createPlayer(player1Name, 'X');
    const player2 = createPlayer(player2Name, 'O');
    const players = { X: player1, O: player2 };
    let currentPlayer = player1;
    let gameOver = false;

    const gameBoard = (function () {
        const board = [
            ["", "", ""],
            ["", "", ""],
            ["", "", ""]
        ];

        function placeMarker(row, col, player) {
            if (!board[row][col]) {
                board[row][col] = player.marker;
                return true;
            }
            return false;
        }

        function isFull() {
            return board.flat().every(cell => cell !== "");
        }

        function getWinnerMarker() {
            // Check rows
            for (let i = 0; i < 3; i++) {
                if (board[i][0] && board[i][0] === board[i][1] && board[i][1] === board[i][2]) {
                    return board[i][0];
                }
            }

            // Check columns
            for (let i = 0; i < 3; i++) {
                if (board[0][i] && board[0][i] === board[1][i] && board[1][i] === board[2][i]) {
                    return board[0][i];
                }
            }

            // Check diagonals
            if (board[0][0] && board[0][0] === board[1][1] && board[1][1] === board[2][2]) {
                return board[0][0];
            }
            if (board[0][2] && board[0][2] === board[1][1] && board[1][1] === board[2][0]) {
                return board[0][2];
            }

            // No winner
            return null;
        }

        function getWinnerPlayer() {
            const winnerMarker = getWinnerMarker();
            return winnerMarker ? players[winnerMarker] : null;
        }

        function getBoard() {
            // Return a copy of the board
            return board.map(r => [...r]);
        }

        return { getBoard, placeMarker, isFull, getWinnerPlayer };
    })();

    function playMove(row, col) {
        // Invalid move
        if (!gameBoard.placeMarker(row, col, currentPlayer)) {
            return;
        }

        const winnerPlayer = gameBoard.getWinnerPlayer();
        if (winnerPlayer) {
            gameOver = true;
            return;
        } else if (gameBoard.isFull()) {
            gameOver = true;
            return;
        } else {
            currentPlayer = currentPlayer === player1 ? player2 : player1;
        }
    }

    function isGameOver() {
        return gameOver;
    }

    return { playMove, getBoard: gameBoard.getBoard, getWinnerPlayer: gameBoard.getWinnerPlayer, isGameOver };
}

function createDisplayController (game) {
    const boardElement = document.querySelector('#board');
    const messageElement = document.querySelector('#game-message');

    function renderBoard() {
        const board = game.getBoard();
        boardElement.innerHTML = '';
        board.forEach((row, r) => {
            row.forEach((col, c) => {
                const cellElement = document.createElement('div');
                cellElement.classList.add('cell');
                cellElement.textContent = col;

                if (!game.isGameOver()) {
                    cellElement.addEventListener('click', () => {
                        game.playMove(r, c);
                        renderBoard();
                        if (game.isGameOver()) {
                            updateMessage();
                        }
                    });
                }

                boardElement.appendChild(cellElement);
            });
        });
    }

    function updateMessage() {
        const winnerPlayer = game.getWinnerPlayer();
        messageElement.textContent = winnerPlayer ? `${winnerPlayer.name} wins!` : "It's a tie!";
    }

    function resetMessage() {
        messageElement.textContent = '';
    }

    return { renderBoard, resetMessage };
}

// modal elements
const modal = document.querySelector('.modal');
const startBtn = document.getElementById('start-game');

// elements to show after modal closes
const header = document.querySelector('h1');
const board = document.getElementById('board');
const message = document.getElementById('game-message');
const restartBtn = document.getElementById('restart-game');

let player1Name = '';
let player2Name = '';

startBtn.addEventListener('click', () => {
    player1Name = document.getElementById('player1-name').value || 'X';
    player2Name = document.getElementById('player2-name').value || 'O';

    modal.style.display = 'none';

    header.style.display = 'block';
    board.style.display = 'grid';
    message.style.display = 'block';
    restartBtn.style.display = 'inline-block';

    initGame(player1Name, player2Name);
});

function initGame(player1Name, player2Name) {
    const game = createGame(player1Name, player2Name);
    const displayController = createDisplayController(game);
    displayController.renderBoard();
    displayController.resetMessage();
}

restartBtn.addEventListener('click', () => {
    initGame(player1Name, player2Name);
});