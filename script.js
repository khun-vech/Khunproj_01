document.addEventListener('DOMContentLoaded', () => {
    // Game elements
    const gameBoard = document.getElementById('game-board');
    const resetButton = document.getElementById('reset-btn');
    const scoreElement = document.getElementById('score');

    // Modal elements
    const modal = document.getElementById('info-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalImage = document.getElementById('modal-image');
    const modalDescription = document.getElementById('modal-description');
    const closeModalBtn = modal.querySelector('.close-btn');

    // Quiz elements
    const quizContainer = document.getElementById('quiz-container');

    const networkDevices = [
        { id: 1, name: 'เราเตอร์', image: 'images/router.svg', description: 'เราเตอร์ (Router) ทำหน้าที่เชื่อมต่อเครือข่ายต่างๆ เข้าด้วยกัน และเลือกเส้นทางที่ดีที่สุดในการส่งข้อมูลไปยังปลายทาง' },
        { id: 2, name: 'สวิตช์', image: 'images/switch.svg', description: 'สวิตช์ (Switch) เป็นอุปกรณ์ที่เชื่อมต่ออุปกรณ์ต่างๆ ในเครือข่ายเดียวกัน (LAN) และส่งข้อมูลไปยังพอร์ตที่ถูกต้องของอุปกรณ์ปลายทาง' },
        { id: 3, name: 'ฮับ', image: 'images/hub.svg', description: 'ฮับ (Hub) เป็นอุปกรณ์พื้นฐานที่เชื่อมต่ออุปกรณ์หลายเครื่องในเครือข่าย โดยจะส่งข้อมูลที่ได้รับไปยังทุกพอร์ต' },
        { id: 4, name: 'โมเด็ม', image: 'images/modem.svg', description: 'โมเด็ม (Modem) ทำหน้าที่แปลงสัญญาณดิจิทัลจากคอมพิวเตอร์ให้เป็นสัญญาณแอนะล็อกเพื่อส่งผ่านสายโทรศัพท์ และแปลงกลับเมื่อรับข้อมูล' },
        { id: 5, name: 'Access Point', image: 'images/access-point.svg', description: 'แอคเซสพอยต์ (Access Point) ทำหน้าที่สร้างเครือข่ายไร้สาย (Wi-Fi) ทำให้อุปกรณ์ต่างๆ สามารถเชื่อมต่ออินเทอร์เน็ตได้โดยไม่ต้องใช้สาย' },
        { id: 6, name: 'ไฟร์วอลล์', image: 'images/firewall.svg', description: 'ไฟร์วอลล์ (Firewall) เป็นระบบความปลอดภัยที่ทำหน้าที่ป้องกันเครือข่ายจากผู้บุกรุกและการเข้าถึงที่ไม่ได้รับอนุญาต' },
        { id: 7, name: 'Patch Panel', image: 'images/patch-panel.svg', description: 'แผงกระจายสาย (Patch Panel) ใช้สำหรับจัดการและจัดระเบียบสายเคเบิลเครือข่าย ทำให้ง่ายต่อการเปลี่ยนแปลงและแก้ไขปัญหา' },
        { id: 8, name: 'เซิร์ฟเวอร์', image: 'images/server.svg', description: 'เซิร์ฟเวอร์ (Server) เป็นคอมพิวเตอร์หรือระบบที่ให้บริการต่างๆ แก่เครื่องลูกข่าย (clients) ในเครือข่าย เช่น เว็บเซิร์ฟเวอร์, ไฟล์เซิร์ฟเวอร์' }
    ];

    let flippedCards = [];
    let matchedPairs = 0;
    let lockBoard = false;
    let score = 0;

    function initializeGame() {
        matchedPairs = 0;
        score = 0;
        updateScore();
        flippedCards = [];
        lockBoard = false;
        gameBoard.innerHTML = '';
        quizContainer.classList.add('hidden');
        document.getElementById('game-container').classList.remove('hidden');
        document.getElementById('game-board').classList.remove('hidden');
        document.querySelector('h1').textContent = 'เกมจับคู่อุปกรณ์เครือข่าย';


        const gameCardsData = [];
        networkDevices.forEach(device => {
            gameCardsData.push({ type: 'image', value: device.image, id: device.id });
            gameCardsData.push({ type: 'text', value: device.name, id: device.id });
        });

        const shuffledCards = shuffle(gameCardsData);
        createBoard(shuffledCards);
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function createBoard(cardsData) {
        cardsData.forEach(data => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.id = data.id;

            let cardContent = '';
            if (data.type === 'image') {
                cardContent = `<img src="${data.value}" alt="device image">`;
            } else {
                cardContent = `<div class="card-text">${data.value}</div>`;
            }

            card.innerHTML = `
                <div class="card-face card-front">
                    ${cardContent}
                </div>
                <div class="card-face card-back">?</div>
            `;

            card.addEventListener('click', flipCard);
            gameBoard.appendChild(card);
        });
    }

    function flipCard() {
        if (lockBoard || this.classList.contains('flipped')) return;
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
        const isMatch = card1.dataset.id === card2.dataset.id;

        if (isMatch) {
            disableCards();
            showDeviceInfo(card1.dataset.id);
        } else {
            unflipCards();
        }
    }

    function disableCards() {
        matchedPairs++;
        score += 10;
        updateScore();

        flippedCards[0].removeEventListener('click', flipCard);
        flippedCards[1].removeEventListener('click', flipCard);

        resetFlippedCards();
    }

    function unflipCards() {
        setTimeout(() => {
            flippedCards[0].classList.remove('flipped');
            flippedCards[1].classList.remove('flipped');
            resetFlippedCards();
        }, 1200);
    }

    function resetFlippedCards() {
        flippedCards = [];
        lockBoard = false;
    }

    function updateScore() {
        scoreElement.textContent = score;
    }

    function showDeviceInfo(deviceId) {
        const device = networkDevices.find(d => d.id == deviceId);
        if (device) {
            modalTitle.textContent = device.name;
            modalImage.src = device.image;
            modalDescription.textContent = device.description;
            modal.style.display = 'flex';
        }
    }

    function hideDeviceInfo() {
        modal.style.display = 'none';
        if (matchedPairs === networkDevices.length) {
            document.getElementById('game-board').classList.add('hidden');
            document.querySelector('h1').textContent = 'แบบทดสอบความรู้';
            quizContainer.classList.remove('hidden');
            startQuiz();
        }
    }

    // --- Quiz Logic ---
    const quizQuestionEl = document.getElementById('quiz-question');
    const quizAnswersEl = document.getElementById('quiz-answers');
    const quizSubmitBtn = document.getElementById('quiz-submit-btn');
    const quizResultEl = document.getElementById('quiz-result');

    let currentQuestionIndex = 0;
    let quizScore = 0;
    let selectedAnswer = null;

    const quizQuestions = [
        { question: "อุปกรณ์ใดทำหน้าที่เชื่อมต่อเครือข่ายที่แตกต่างกันและเลือกเส้นทางที่ดีที่สุดในการส่งข้อมูล?", correctAnswer: "เราเตอร์" },
        { question: "อุปกรณ์ใดใช้สำหรับเชื่อมต่ออุปกรณ์ในเครือข่าย LAN เดียวกันและส่งข้อมูลไปยังพอร์ตที่ถูกต้อง?", correctAnswer: "สวิตช์" },
        { question: "เมื่อได้รับข้อมูล อุปกรณ์ใดจะส่งข้อมูลนั้นไปยังทุกๆ พอร์ตที่เชื่อมต่ออยู่?", correctAnswer: "ฮับ" },
        { question: "อุปกรณ์ใดทำหน้าที่แปลงสัญญาณดิจิทัลเป็นแอนะล็อกเพื่อส่งผ่านสายโทรศัพท์?", correctAnswer: "โมเด็ม" },
        { question: "หากต้องการสร้างเครือข่าย Wi-Fi ควรใช้อุปกรณ์ใด?", correctAnswer: "Access Point" },
        { question: "อุปกรณ์ใดทำหน้าที่ป้องกันเครือข่ายจากผู้บุกรุก?", correctAnswer: "ไฟร์วอลล์" },
        { question: "อุปกรณ์ใดช่วยในการจัดระเบียบสายเคเบิลเครือข่าย?", correctAnswer: "Patch Panel" },
        { question: "คอมพิวเตอร์ที่ให้บริการแก่เครื่องลูกข่ายในเครือข่ายเรียกว่าอะไร?", correctAnswer: "เซิร์ฟเวอร์" }
    ];

    function startQuiz() {
        currentQuestionIndex = 0;
        quizScore = 0;
        quizResultEl.innerHTML = '';
        quizSubmitBtn.disabled = false;
        shuffle(quizQuestions);
        displayQuestion();
    }

    function displayQuestion() {
        selectedAnswer = null;
        quizResultEl.innerHTML = '';
        const currentQuestion = quizQuestions[currentQuestionIndex];
        quizQuestionEl.textContent = `${currentQuestionIndex + 1}. ${currentQuestion.question}`;

        const answers = generateAnswers(currentQuestion.correctAnswer);
        quizAnswersEl.innerHTML = '';
        answers.forEach(answer => {
            const answerDiv = document.createElement('div');
            answerDiv.classList.add('quiz-answer');
            answerDiv.textContent = answer;
            answerDiv.addEventListener('click', () => selectAnswer(answerDiv, answer));
            quizAnswersEl.appendChild(answerDiv);
        });
    }

    function generateAnswers(correctAnswer) {
        const answers = [correctAnswer];
        const allDeviceNames = networkDevices.map(d => d.name);
        while (answers.length < 4) {
            const randomName = allDeviceNames[Math.floor(Math.random() * allDeviceNames.length)];
            if (!answers.includes(randomName)) {
                answers.push(randomName);
            }
        }
        shuffle(answers);
        return answers;
    }

    function selectAnswer(answerDiv, answer) {
        document.querySelectorAll('.quiz-answer').forEach(div => div.classList.remove('selected'));
        answerDiv.classList.add('selected');
        selectedAnswer = answer;
    }

    function submitAnswer() {
        if (selectedAnswer === null) {
            alert('กรุณาเลือกคำตอบ');
            return;
        }

        const currentQuestion = quizQuestions[currentQuestionIndex];
        if (selectedAnswer === currentQuestion.correctAnswer) {
            quizScore++;
            quizResultEl.textContent = 'ถูกต้อง!';
            quizResultEl.style.color = 'green';
        } else {
            quizResultEl.textContent = `ผิด! คำตอบที่ถูกต้องคือ: ${currentQuestion.correctAnswer}`;
            quizResultEl.style.color = 'red';
        }

        currentQuestionIndex++;
        if (currentQuestionIndex < quizQuestions.length) {
            setTimeout(displayQuestion, 1500);
        } else {
            setTimeout(showResults, 1500);
        }
    }

    function showResults() {
        quizQuestionEl.textContent = '';
        quizAnswersEl.innerHTML = '';
        quizSubmitBtn.disabled = true;
        quizResultEl.innerHTML = `<h2>คุณทำได้ ${quizScore} จาก ${quizQuestions.length} คะแนน</h2>`;
    }

    quizSubmitBtn.addEventListener('click', submitAnswer);

    closeModalBtn.addEventListener('click', hideDeviceInfo);
    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            hideDeviceInfo();
        }
    });

    resetButton.addEventListener('click', initializeGame);

    // Initial game setup
    initializeGame();
});
