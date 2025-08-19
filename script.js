document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board');
    const resetButton = document.getElementById('reset-btn');

    const imageUrls = [
        'https://game-icons.net/icons/ffffff/000000/1x1/lorc/cat.svg',
        'https://game-icons.net/icons/ffffff/000000/1x1/lorc/hound.svg',
        'https://game-icons.net/icons/ffffff/000000/1x1/lorc/lion.svg',
        'https://game-icons.net/icons/ffffff/000000/1x1/delapouite/tiger.svg',
        'https://game-icons.net/icons/ffffff/000000/1x1/delapouite/bear-head.svg',
        'https://game-icons.net/icons/ffffff/000000/1x1/lorc/frog.svg',
        'https://game-icons.net/icons/ffffff/000000/1x1/lorc/monkey.svg',
        'https://game-icons.net/icons/ffffff/000000/1x1/lorc/owl.svg'
    ];

    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let lockBoard = false;

    function initializeGame() {
        matchedPairs = 0;
        flippedCards = [];
        cards = [];
        gameBoard.innerHTML = '';
        const cardImages = [...imageUrls, ...imageUrls];
        shuffle(cardImages);
        createBoard(cardImages);
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function createBoard(cardImages) {
        cardImages.forEach(imageUrl => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.image = imageUrl;

            card.innerHTML = `
                <div class="card-face card-front">
                    <img src="${imageUrl}" alt="card image">
                </div>
                <div class="card-face card-back">?</div>
            `;

            card.addEventListener('click', flipCard);
            gameBoard.appendChild(card);
            cards.push(card);
        });
    }

    function flipCard() {
        if (lockBoard) return;
        if (this === flippedCards[0]) return;

        this.classList.add('flipped');

        flippedCards.push(this);

        if (flippedCards.length === 2) {
            lockBoard = true;
            checkForMatch();
        }
    }

    function checkForMatch() {
        const [card1, card2] = flippedCards;
        const isMatch = card1.dataset.image === card2.dataset.image;

        isMatch ? disableCards() : unflipCards();
    }

    function disableCards() {
        setTimeout(() => {
            flippedCards[0].style.visibility = 'hidden';
            flippedCards[1].style.visibility = 'hidden';
            resetFlippedCards();
            matchedPairs++;
            if (matchedPairs === imageUrls.length) {
                setTimeout(() => alert('ยินดีด้วย! คุณชนะ!'), 500);
            }
        }, 1000);
    }

    function unflipCards() {
        setTimeout(() => {
            flippedCards[0].classList.remove('flipped');
            flippedCards[1].classList.remove('flipped');
            resetFlippedCards();
        }, 1000);
    }

    function resetFlippedCards() {
        flippedCards = [];
        lockBoard = false;
    }

    resetButton.addEventListener('click', initializeGame);

    // Initial game setup
    initializeGame();
});
