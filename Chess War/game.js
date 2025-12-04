const SIZE = 16;
const TILE = 40;

let board = [];
let currentPlayer = 1;
let selected = null;
let validMoves = [];

function nextPlayer() {
    currentPlayer++;
    if (currentPlayer > 4) currentPlayer = 1;
}

function initBoard() {
    for (let y = 0; y < SIZE; y++) {
        board[y] = [];
        for (let x = 0; x < SIZE; x++) {
            board[y][x] = {
                units: [],
                mines: 0
            };
        }
    }
}

function startGame() {
    initBoard();
    generateStartingCaves();
    placeKings();
    drawBoard();
}

function placeKings() {
    placeKingForPlayer(1, 0, 0);      // Top-left
    placeKingForPlayer(2, 15, 0);     // Top-right
    placeKingForPlayer(3, 0, 15);     // Bottom-left
    placeKingForPlayer(4, 15, 15);    // Bottom-right
}

function placeKingForPlayer(player, x, y) {
    board[y][x].units.push({ type: "King", player: player });
    spawnFreePawn(player, x, y);
}

function spawnFreePawn(player, kingX, kingY) {
    let spawnTiles = [];

    if (kingX + 1 < SIZE) spawnTiles.push({ x: kingX + 1, y: kingY });
    if (kingX - 1 >= 0) spawnTiles.push({ x: kingX - 1, y: kingY });
    if (kingY + 1 < SIZE) spawnTiles.push({ x: kingX, y: kingY + 1 });
    if (kingY - 1 >= 0) spawnTiles.push({ x: kingX, y: kingY - 1 });

    let spot = spawnTiles[Math.floor(Math.random() * spawnTiles.length)];

    board[spot.y][spot.x].units.push({
        type: "Pawn",
        player: player
    });
}

function generateStartingCaves() {
    let caveCount = Math.floor(Math.random() * 2) + 4;

    let placed = 0;

    while (placed < caveCount) {
        let x = Math.floor(Math.random() * SIZE);
        let y = Math.floor(Math.random() * SIZE);

        let tile = board[y][x];

        if (tile.units.some(u => u.type === "King")) continue;
        if (tile.mines > 0) continue;

        tile.mines = 1;
        placed++;
    }
}

function drawBoard() {
    const canvas = document.getElementById("board");
    const ctx = canvas.getContext("2d");

    ctx.font = "20px Arial";

    for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
            ctx.fillStyle = (x + y) % 2 === 0 ? "#444" : "#555";
            ctx.fillRect(x * TILE, y * TILE, TILE, TILE);

            if (board[y][x].mines > 0) {
                ctx.fillStyle = "gold";
                ctx.beginPath();
                ctx.arc(x * TILE + 20, y * TILE + 20, 10, 0, Math.PI * 2);
                ctx.fill();
            }

            if (board[y][x].units.length > 0) {
                ctx.fillStyle = "white";
                ctx.fillText(board[y][x].units[0].type[0], x * TILE + 15, y * TILE + 25);

                
             for (let mv of validMoves) {
                 ctx.fillStyle = "rgba(0, 102, 255, 1)";
                 ctx.fillRect(mv.x * TILE, mv.y * TILE, TILE, TILE);
               }

            }
        }

    }
   
}
function getPawnMoves(x,y,player){
    let move = [];

    const oneStepDris = [
        {dx: 1, dy:0}, {dx: -1, dy:0},
        {dx: 0, dy:1}, {dx: 0, dy:-1},
        {dx: 1, dy:1}, {dx: 1, dy:-1},
        {dx: -1, dy:1}, {dx: -1, dy:-1}

    ];
    for (let d of oneStepDris) {
        let nx = x + d.dx;
        let ny = y + d.dy;

        if (nx < 0 || nx >= SIZE || ny < 0 || ny >= SIZE) continue;

        move.push({x: nx, y: ny});
    }
const diagDris = [];    
    for (let d of diagDris) {
        let nx = x + d.dx;
        let ny = d.dy;

        while (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) {
            
            if (board[ny][nx].units.length === 0) {
                move.push({x: nx, y: ny});
            } else {
                if (board[ny][nx].units.some(u => u.player !== player)) {
                move.push({x: nx, y:ny});
                }

                break;
            }

            nx += d.dx;
            ny += d.dy;
        }
    }

    return move;
}

const canvas = document.getElementById("board");
canvas.addEventListener("pointerdown", handleClick);

function handleClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / TILE);
    const y = Math.floor((e.clientY - rect.top) / TILE);

    onTileClicked(x,y);
}

function onTileClicked(x,y) {
    const tile = board[y][x];

    if (tile.units.length > 0) {
        let unit = tile.units[0];

        if (unit.player === currentPlayer) {
            selected = {x,y,unit};

            if (unit.type === "Pawn") {          
                validMoves = getPawnMoves(x,y,currentPlayer);
            }
        
          drawBoard();
          return;
       }
    }

    if (selected) {
          for (let mv of validMoves) {
             if (mv.x === x && mv.y === y) {
              moveUnit(selected.x, selected.y, x, y);
              selected = null;
              validMoves = [];
              drawBoard();
              nextPlayer();
              return;
         }
     }  
  }      
}

function moveUnit(fromX, fromY, toX, toY) {

    const unit = board[fromY][fromX].units.shift();

    let enemy = board[toY][toX].units.find(u => u.player !== unit.player);

    if (enemy) {
        board[toY][toX].units = [];
    }

    board[toY][toX].units.push(unit);
    
}
  
startGame();