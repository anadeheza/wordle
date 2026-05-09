const board = document.getElementById('game-board');
let currentGuess = "";
let attempts = 0;
const wordList = ["APPLE", "BEACH", "BRAIN", "BREAD", "CHASE", "DRINK", "FLAME", "GHOST", "LIGHT", "PLANT", "SMILE", "TIGER", "WATCH"];
let targetWord = "";
let validWords = []

async function initGame() {
    try {
        const url = 'https://raw.githubusercontent.com/charlesreid1/five-letter-words/master/sgb-words.txt'

        const response = await fetch(url) 
        const text = await response.text()

        validWords = text.split('\n').map(word => word.trim().toUpperCase()).filter(word => word.length === 5)

        targetWord = validWords[Math.floor(Math.random() * validWords.length)]
    } catch (error) {
        console.error("Failed to load words, using fallback:", error);
        validWords = ["APPLE", "BEACH", "BRAIN"]
        targetWord = "APPLE"
    }
}

initGame()

// grid
for (let i = 0; i < 30; i++) {
    const tile = document.createElement('div');
    tile.classList.add('tile');
    tile.setAttribute('id', `tile-${i}`);
    board.appendChild(tile);
}

//visual keyboard
const keyboard = document.getElementById('keyboard')
const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '<<']
]

rows.forEach(row => {
    const div = document.createElement('div')
    div.classList.add('keyboard-row')

    row.forEach(key => {
        const button = document.createElement('button')
        button.textContent = key 
        button.classList.add('key')
        button.setAttribute('id', `key-${key}`); 
        if (key === 'ENTER' || key === '<<') button.classList.add('wide')

        button.addEventListener('click', () => handleKey(key))
        div.appendChild(button)
    })

    keyboard.appendChild(div)
})

function updateKeyboard(letter, status) {
    const keyButton = document.getElementById(`key-${letter}`);
    if (!keyButton) return;

    if (keyButton.classList.contains('correct')) return;
    
    if (status === 'present' && keyButton.classList.contains('present')) return;

    keyButton.classList.remove('present', 'absent');
    keyButton.classList.add(status);
}

function handleKey(key) {
    if(key === 'ENTER') {
        if(currentGuess.length === 5) {
            if(!validWords.includes(currentGuess)) {
                showMessage("Not a valid word")
                return
            } else {
                checkGuess()
            }
        }
    } else if (key === "<<" || key === 'BACKSPACE') {
        currentGuess = currentGuess.slice(0, -1)
        updateBoard()
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
        currentGuess += key
        updateBoard()
    }
}

function showMessage(text) {
    const container = document.getElementById('message-container')
    const msg = document.createElement('div')
    msg.textContent = text
    msg.classList.add('msg')
    container.appendChild(msg)

    setTimeout(() => {
        msg.style.opacity = '0'
        setTimeout(() => msg.remove(), 500)
    }, 1500)
}

// keyboard input
document.addEventListener('keydown', (e) => {
    let key = e.key.toUpperCase();
    if (key === 'BACKSPACE') key = '<<';
    handleKey(key);
});

function updateBoard() {
    for (let i = 0; i < 5; i++) {
        const index = (attempts * 5) + i
        const tile = document.getElementById(`tile-${index}`)

        if(currentGuess[i]) {
            tile.textContent = currentGuess[i]
            tile.style.borderColor = '#3c3c3c'
        } else {
            tile.textContent = ''
            tile.style.borderColor = "#afafaf"
        }
    }
}

function checkGuess() {
    const rowTiles = []

    for(let i = 0; i < 5; i++) {
        const index = (attempts * 5) + i
        rowTiles.push(document.getElementById(`tile-${index}`))
    }

    const gess = currentGuess.split("")
    const target = targetWord.split("");

    gess.forEach((letter, i) => {
        if(letter === target[i]) {
            rowTiles[i].classList.add('correct')
            updateKeyboard(letter, 'correct');
            target[i] = null
        }
    })

    gess.forEach((letter, i) => {
        if(rowTiles[i].classList.contains('correct')) return 

        if(target.includes(letter)) {
            rowTiles[i].classList.add('present')
            updateKeyboard(letter, 'present');
            target[target.indexOf(letter)] = null
        } else {
            rowTiles[i].classList.add('absent')
            updateKeyboard(letter, 'absent');
        }
    })

    if (attempts === 5 && currentGuess !== targetWord) {
        showMessage(`game over, the word was ${targetWord}`) 
    } else {
        attempts++
        currentGuess = ""
    }

}

document.getElementById('reset').addEventListener('click', resetGame)

function resetGame() {
    attempts = 0 
    currentGuess = ''
    targetWord = validWords[Math.floor(Math.random() * validWords.length)]

    const allTiles = document.querySelectorAll('.tile')
    allTiles.forEach(tile => {
        tile.textContent = ""
        tile.classList.remove('correct', 'present', 'absent')
        tile.style.borderColor = "#3a3a3c"
    })

    const allKeys = document.querySelectorAll('.key')
    allKeys.forEach(key => {
        key.classList.remove('correct', 'present', 'absent')
    })
}