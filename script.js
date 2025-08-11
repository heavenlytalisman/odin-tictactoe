
function createPlayer(name, marker) {
    return { name, marker};
}

const gameBoard = (function() {
    let board = ["", "", "", "", "", "", "", "", ""];

    return {
        getBoard() {
            return board;
        },
        setMark(index, marker) {
            if (board[index] === "") {
                board[index] = marker;
                return true;
            }
            return false;
        },
        reset() {
            board = ["", "", "", "", "", "", "", "", ""];
        },
        checkWinner() {
            const winConditions = [
                [0,1,2],[3,4,5],[6,7,8],
                [0,3,6],[1,4,7],[2,5,8],
                [0,4,8],[2,4,6]
            ];
            for (let [a,b,c] of winConditions) {
                if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                    return board[a];
                }
            }
            return null;
        },
        isFull() {
            return board.every(cell => cell !== "");
        }
    };
})();

const gameController = (function() {
    let player1, player2, currentPlayer, active = false;

    function switchPlayer() {
        currentPlayer = (currentPlayer === player1) ? player2 : player1;
    }

    return {
        startGame(name1, name2) {
            player1 = createPlayer(name1, "X");
            player2 = createPlayer(name2, "O");

            currentPlayer = player1;
            active = true;
            gameBoard.reset();
        },
        playTurn(index) {
            if (!active) {
                return;
            }
            if (gameBoard.setMark(index, currentPlayer.marker)) {
                const winner = gameBoard.checkWinner();
                if(winner) {
                    active = false;
                    return { result : "Win", winner : currentPlayer};
                }
                if (gameBoard.isFull()) {
                    active = false;
                    return { result : "Draw"};
                }
                switchPlayer();
                return { result: "Continue" };
            }
        },
        getCurrentPlayer() {
            return currentPlayer;
        },
        isActive() {
            return active;
        },
        resetGame() {
            active = false;
            gameBoard.reset();
            if(player1 && player2) {
                active = true;
                currentPlayer = player1;
            }
        }
    };
})();

const displayController = (function() {
    const setupDiv = document.getElementById("player-setup");
    const boardDiv = document.getElementById("game-board");
    const cells = document.querySelectorAll(".cell");
    const currentText = document.getElementById("current-player");
    const resultText = document.getElementById("game-result");
    const startBtn = document.getElementById("start-game");
    const restartBtn = document.getElementById("restart-game");
    const name1Input = document.getElementById("player1-name");
    const name2Input = document.getElementById("player2-name");

    function updateBoard() {
        const board = gameBoard.getBoard();
        cells.forEach((cell, i) => {
            cell.textContent= board[i];
            cell.classList.toggle("taken", board[i] !== "");
        });
    }

    function showBoard() {
        setupDiv.classList.add("hidden");
        boardDiv.classList.remove("hidden");
    }

    function showSetup() {
        setupDiv.classList.remove("hidden");
        boardDiv.classList.add("hidden");
        resultText.textContent = "";
    }

    function displayResult(data) {
        if(data.result === "Win") {
            resultText.textContent = `${data.winner.name} wins!`;
        } else {
            resultText.textContent = "It's a draw";
        }
    }

    startBtn.addEventListener("click", () => {
        const n1 = name1Input.value || "Player 1";
        const n2 = name2Input.value || "Player 2";
        gameController.startGame(n1, n2);
        showBoard();
        updateBoard();
        currentText.textContent = `${gameController.getCurrentPlayer().name}'s turn!`;
    });

    restartBtn.addEventListener("click", () => {
        gameController.resetGame();
        updateBoard();
        resultText.textContent = "";
        currentText.textContent = `${gameController.getCurrentPlayer().name}'s turn`;
    });

    cells.forEach(cell => {
        cell.addEventListener("click", () => {
            const idx = parseInt(cell.dataset.index);
            const outcome = gameController.playTurn(idx);
            if (outcome) {
                updateBoard();
                if(outcome.result === "Continue") {
                    currentText.textContent = `${gameController.getCurrentPlayer().name}'s turn`;
                } else {
                    displayResult(outcome);
                }
            }
        });
    });

    showSetup();
})();