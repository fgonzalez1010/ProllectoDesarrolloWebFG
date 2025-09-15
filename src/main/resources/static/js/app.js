document.addEventListener('DOMContentLoaded', () => {
    const gamePanel = document.getElementById('game-panel');
    const configPanel = document.getElementById('config-panel');
    const grid = document.getElementById('grid');
    const configGrid = document.getElementById('config-grid');
    const robot = document.getElementById('robot');
    const movesList = document.getElementById('moves');
    const message = document.getElementById('message');
    let moves = [];
    let position = { row: 4, col: 0 };
    let direction = 0;
    const cellSize = 60;
    const cellBorder = 1;
    const innerOffset = (cellSize - 2 * cellBorder - 50) / 2;

    if (!grid || !robot || !configGrid) {
        console.error('Required elements not found');
        return;
    }

    robot.style.display = 'block';
    // Generar grid de 5x5
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = row;
            cell.dataset.col = col;
            grid.appendChild(cell);
        }
    }

    let trackPath = grid.dataset.track ? JSON.parse(grid.dataset.track.replace(/'/g, '"')) : [];
    console.log('Initial Track Path:', trackPath);
    
    // Marcar el camino en verde
    trackPath.forEach(pos => {
        const row = pos[0];
        const col = pos[1];
        const index = row * 5 + col;
        if (grid.children[index]) {
            grid.children[index].classList.add('path');
        }
    });

    const startCell = grid.children[position.row * 5 + position.col];
    robot.style.position = 'absolute';
    robot.style.left = `${cellBorder + innerOffset}px`;
    robot.style.top = `${cellBorder + innerOffset}px`;
    startCell.appendChild(robot);

    document.getElementById('forward')?.addEventListener('click', () => addMove('forward'));
    document.getElementById('left')?.addEventListener('click', () => addMove('left'));
    document.getElementById('right')?.addEventListener('click', () => addMove('right'));
    document.getElementById('loop-start')?.addEventListener('click', () => addMove('loop-start'));
    document.getElementById('reset')?.addEventListener('click', reset);
    document.getElementById('clear')?.addEventListener('click', clearMoves);
    document.getElementById('execute')?.addEventListener('click', executeMoves);
    document.getElementById('config')?.addEventListener('click', () => {
        gamePanel.style.display = 'none';
        configPanel.style.display = 'block';
        setupConfigGrid();
    });

    function addMove(type) {
        moves.push(type);
        const li = document.createElement('li');
        switch (type.toLowerCase()) {
            case 'forward':
                li.textContent = 'Avanzar';
                break;
            case 'left':
                li.textContent = 'Izquierda';
                break;
            case 'right':
                li.textContent = 'Derecha';
                break;
            case 'loop-start':
                li.textContent = 'Repetir';
                break;
            default:
                li.textContent = type;
        }
        movesList.appendChild(li);
    }

    function reset() {
        moves = [];
        movesList.innerHTML = '';
        position = { row: 4, col: 0 };
        direction = 0;
        const startCell = grid.children[position.row * 5 + position.col];
        startCell.appendChild(robot);
        robot.style.left = `${cellBorder + innerOffset}px`;
        robot.style.top = `${cellBorder + innerOffset}px`;
        robot.style.transform = 'rotate(0deg)';
        message.textContent = '';
    }

    function clearMoves() {
        moves = [];
        movesList.innerHTML = '';
    }

    function executeMoves() {
        let i = 0;
        const interval = setInterval(() => {
            if (i >= moves.length) {
                clearInterval(interval);
                
                console.log('Final Position:', position, 'Track Path End:', trackPath[trackPath.length - 1]);
                
                if (isAtEnd(position, trackPath)) {
                    message.textContent = '¡Misión satisfactoria!';
                } else {
                    message.textContent = 'Inténtalo de nuevo';
                }
                return;
            }
            let move = moves[i];
            if (move === 'forward') moveForward();
            else if (move === 'left') {
                direction = (direction + 3) % 4;
                robot.style.transform = `rotate(${direction * 90}deg)`;
            } else if (move === 'right') {
                direction = (direction + 1) % 4;
                robot.style.transform = `rotate(${direction * 90}deg)`;
            }
            i++;
        }, 500);
    }

    function moveForward() {
        let newRow = position.row;
        let newCol = position.col;
        if (direction === 0 && position.row > 0) newRow--; // Arriba
        else if (direction === 1 && position.col < 4) newCol++; // Derecha
        else if (direction === 2 && position.row < 4) newRow++; // Abajo
        else if (direction === 3 && position.col > 0) newCol--; // Izquierda
        if ((newRow !== position.row || newCol !== position.col) && isOnPath({ row: newRow, col: newCol })) {
            position.row = newRow;
            position.col = newCol;
            const newCell = grid.children[position.row * 5 + position.col];
            newCell.appendChild(robot);
            robot.style.left = `${cellBorder + innerOffset}px`;
            robot.style.top = `${cellBorder + innerOffset}px`;
        }
    }

    function setupConfigGrid() {
        configGrid.innerHTML = '';
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 5; col++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.addEventListener('click', () => {
                    cell.classList.toggle('path');
                    cell.style.backgroundColor = cell.classList.contains('path') ? '#4CAF50' : '';
                });
                configGrid.appendChild(cell);
            }
        }
    }

   
    function sortPathFromStart(path) {
        const start = [4, 0]; // Punto de inicio fijo
        const visited = new Set();
        const sortedPath = [];
        
        // Encontrar el punto de inicio
        let current = path.find(p => p[0] === start[0] && p[1] === start[1]);
        if (!current) return path; 
        
        sortedPath.push([...current]);
        visited.add(`${current[0]},${current[1]}`);
        
        // Ordenar el resto del camino siguiendo adyacencia
        while (sortedPath.length < path.length) {
            const lastPoint = sortedPath[sortedPath.length - 1];
            
            // Buscar el siguiente punto adyacente (arriba, abajo, izquierda, derecha)
            const nextPoint = path.find(p => {
                const key = `${p[0]},${p[1]}`;
                if (visited.has(key)) return false;
                
                const rowDiff = Math.abs(p[0] - lastPoint[0]);
                const colDiff = Math.abs(p[1] - lastPoint[1]);
                
                // Debe ser adyacente (solo una casilla de diferencia en una dirección)
                return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
            });
            
            if (nextPoint) {
                sortedPath.push([...nextPoint]);
                visited.add(`${nextPoint[0]},${nextPoint[1]}`);
            } else {
                // Si no encuentra siguiente adyacente, agregar los puntos restantes
                const remaining = path.filter(p => !visited.has(`${p[0]},${p[1]}`));
                sortedPath.push(...remaining.map(p => [...p]));
                break;
            }
        }
        
        return sortedPath;
    }

    document.getElementById('saveTrack')?.addEventListener('click', () => {
        const path = [];
        configGrid.querySelectorAll('.cell.path').forEach(cell => {
            path.push([parseInt(cell.dataset.row), parseInt(cell.dataset.col)]);
        });
        
        if (path.length > 0) {
            // Verificar que el punto de inicio (4,0) esté incluido
            const hasStart = path.some(p => p[0] === 4 && p[1] === 0);
            if (!hasStart) {
                alert('La traza debe incluir el punto de inicio (4,0) - la esquina inferior izquierda');
                return;
            }
            
            // Ordenar el path desde el inicio hasta el final
            const sortedPath = sortPathFromStart(path);
            console.log('Original path:', path);
            console.log('Sorted path:', sortedPath);
            
            const trackData = {
                name: prompt('Nombre de la pista:') || 'Nueva Pista',
                path: sortedPath // Usar el path ordenado
            };
            
            fetch('/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(trackData)
            }).then(response => response.text())
              .then(data => {
                  alert(data);
                  configPanel.style.display = 'none';
                  gamePanel.style.display = 'block';
                  location.reload(); // Recarga para aplicar la nueva traza
              })
              .catch(error => console.error('Error:', error));
        } else {
            alert('Diseña al menos una pista.');
        }
    });

    document.getElementById('clearGrid')?.addEventListener('click', () => {
        configGrid.innerHTML = '';
        setupConfigGrid();
    });

    function isOnPath(pos) {
        return trackPath.some(p => p[0] === pos.row && p[1] === pos.col);
    }

    function isAtEnd(pos, path) {
        if (!path || path.length === 0) return false;
        const end = path[path.length - 1];
        return pos.row === end[0] && pos.col === end[1];
    }
});