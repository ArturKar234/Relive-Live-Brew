// ===== НАСТРОЙКИ TELEGRAM БОТА =====
const TG_BOT_TOKEN = '8742110349:AAFR2WoSVMfWy_rsJCgqdqpwsmWxCLlcdlQ';
const TG_CHAT_ID = '975165074';

async function sendToTelegram(text) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TG_CHAT_ID, text: text, parse_mode: 'HTML' })
    });
    return response.ok;
  } catch (error) {
    console.error('Ошибка отправки в TG:', error);
    return false;
  }
}

// ===== ВАЛИДАЦИЯ ФОРМ =====
function validateForm(name, phone, email, message, isRequiredEmail = false) {
  if (!name || !/^[a-zA-Zа-яА-ЯёЁ\s\-]{2,50}$/.test(name.trim())) {
    return 'Пожалуйста, введите настоящее имя (только буквы, от 2 символов).';
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (!(phoneDigits.length === 10 || (phoneDigits.length === 11 && (phoneDigits.startsWith('7') || phoneDigits.startsWith('8'))))) {
    return 'Пожалуйста, введите корректный номер телефона (10-11 цифр).';
  }

  if (isRequiredEmail || (email && email.trim())) {
    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      return 'Пожалуйста, введите корректный Email адрес.';
    }
  }

  if (message && message.trim() && message.trim().length < 5) {
    return 'Сообщение слишком короткое. Напишите подробнее.';
  }

  const badWords = ['сиська', 'залупа', 'пупа', 'жопа', 'хер', 'хрен', 'бля', 'хуй', 'пизд', 'еба', 'test', 'тест', 'сука', 'лох', 'пидор', 'член', 'даун'];
  const fakePhones = ['88005553535', '79999999999', '89999999999', '70000000000', '80000000000', '1234567890', '0987654321', '78005553535'];

  const lowerName = name.toLowerCase();
  const lowerMsg = message ? message.toLowerCase() : '';
  const lowerEmail = email ? email.toLowerCase() : '';

  if (
    badWords.some(word => lowerName.includes(word) || lowerMsg.includes(word) || lowerEmail.includes(word)) ||
    fakePhones.some(fake => phoneDigits.includes(fake))
  ) {
    return 'Обнаружены недопустимые данные. Пожалуйста, введите реальные данные.';
  }

  const nameNoSpaces = lowerName.replace(/[\s\-]/g, '');
  if (nameNoSpaces.length >= 4 && new Set(nameNoSpaces).size <= 2) {
    return 'Пожалуйста, введите корректное имя.';
  }

  return null;
}

// ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ =====
let isGameComplete = false;
let myProgress = 20;

// ===== ИГРА "ВЫРАСТИ SCOBY" =====
function feedScoby() {
  if (myProgress >= 100 || isGameComplete) return;

  myProgress += 10;
  if (myProgress > 100) myProgress = 100;

  // Обновляем жидкость
  const liquid = document.getElementById('liquid');
  if (liquid) {
    const liquidHeight = (myProgress / 100) * 80;
    liquid.style.height = liquidHeight + '%';
  }

  // Обновляем грибок
  const scobyImg = document.getElementById('scoby');
  if (scobyImg) {
    const scaleX = 0.5 + (myProgress / 100) * 0.8;
    const scaleY = 0.5 + (myProgress / 100) * 1.2;
    scobyImg.style.transform = `translate(-50%, -50%) scale(${scaleX}, ${scaleY})`;
    const topPosition = 55 - (myProgress / 100) * 15;
    scobyImg.style.top = topPosition + '%';
  }

  // Показываем лицо SCOBY при прогрессе > 30%
  const scobyFace = document.getElementById('scobyFace');
  if (scobyFace && myProgress >= 30) {
    scobyFace.classList.add('visible');
    const topPosition = 53 - (myProgress / 100) * 15;
    scobyFace.style.top = topPosition + '%';
  }

  syncWithFriendUI();
  createMyBubbles(5);
  playFeedbackAnimation();

  if (myProgress >= 100) {
    completeMyGame();
  }
}

function createMyBubbles(count) {
  const liquid = document.getElementById('liquid');
  if (!liquid) return;

  for (let i = 0; i < count; i++) {
    const bubble = document.createElement('div');
    bubble.classList.add('bubble');
    const size = Math.random() * 5 + 3 + 'px';
    bubble.style.width = size;
    bubble.style.height = size;
    bubble.style.left = Math.random() * 90 + 5 + '%';
    bubble.style.animationDuration = Math.random() * 3 + 2 + 's';
    liquid.appendChild(bubble);
    setTimeout(() => bubble.remove(), 5000);
  }
}

function syncWithFriendUI() {
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');

  if (progressFill) progressFill.style.width = myProgress + '%';

  if (progressText) {
    progressText.textContent = myProgress + '%';
    progressText.style.color = myProgress >= 50 ? 'var(--color-white)' : 'var(--color-dark)';
  }

  const level = Math.floor(myProgress / 20);
  const levelDots = [
    document.querySelector('.level-dot'),
    document.getElementById('level2'),
    document.getElementById('level3'),
    document.getElementById('level4'),
    document.getElementById('level5')
  ];

  levelDots.forEach((dot, index) => {
    if (dot && index <= level) {
      dot.classList.add('active');
    }
  });
}

function completeMyGame() {
  isGameComplete = true;

  const successBtn = document.getElementById('successBtn');
  if (successBtn) successBtn.classList.remove('hidden');

  playNotification('Поздравляем! Вы вырастили SCOBY!', 'success');
  createConfetti();

  setTimeout(() => {
    showSecretRecipePopup();
  }, 2000);
}

function showSecretRecipePopup() {
  const content = `
    <div style="text-align: center;">
      <h2 style="margin-bottom: 1.5rem; color: var(--color-dark);">Вы вырастили SCOBY!</h2>
      <p style="font-size: 1.1rem; line-height: 1.8; margin-bottom: 1.5rem; color: rgba(44, 62, 47, 0.8);">
        <strong>А вы знали?</strong><br>
        Из любой нашей бутылочки комбучи вы можете самостоятельно вырастить чайный гриб в домашних условиях!
      </p>
      <p style="font-size: 1rem; line-height: 1.7; margin-bottom: 2rem; color: rgba(44, 62, 47, 0.7);">
        Наша комбуча — настоящая, не пастеризованная, с живыми полезными бактериями.
        Только из настоящей живой комбучи можно вырастить культуру «чайный гриб».
      </p>
      <a href="secret-recipe.html" class="btn btn-primary btn-lg" style="display: inline-flex;">
        Узнать секретный рецепт
        <span class="btn-arrow">→</span>
      </a>
    </div>
  `;

  const modalBody = document.getElementById('modalBody');
  const modal = document.getElementById('modal');

  if (modalBody && modal) {
    modalBody.innerHTML = content;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function initMyGame() {
  syncWithFriendUI();

  const liquid = document.getElementById('liquid');
  if (liquid) {
    const liquidHeight = (myProgress / 100) * 80;
    liquid.style.height = liquidHeight + '%';
  }

  // Автоматические пузырьки каждые 500мс
  setInterval(() => {
    if (myProgress > 0 && myProgress < 100) {
      createMyBubbles(1);
    }
  }, 500);
}

// ===== НАВИГАЦИЯ =====
document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  // Скролл — делаем навбар залипающим
  window.addEventListener('scroll', () => {
    if (navbar) {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
  });

  // Бургер-меню
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      menuToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('click', (e) => {
      if (
        navLinks.classList.contains('active') &&
        !navLinks.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }
});

// ===== ПЛАВНАЯ ПРОКРУТКА =====
function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    const offsetTop = section.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: offsetTop, behavior: 'smooth' });
  }
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#' && href.length > 1) {
      e.preventDefault();
      scrollToSection(href.substring(1));
    }
  });
});

// ===== SCROLL TO TOP =====
const scrollTopBtn = document.getElementById('scrollTop');

if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== ФИЛЬТР ПРОДУКЦИИ =====
const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    productCards.forEach(card => {
      const category = card.dataset.category;
      if (filter === 'all' || category === filter) {
        card.style.display = 'block';
        card.style.animation = 'fadeInUp 0.5s ease forwards';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ===== АНИМАЦИЯ +10% =====
function playFeedbackAnimation() {
  const feedback = document.createElement('div');
  feedback.textContent = '+10%';
  feedback.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 3rem;
    font-weight: 900;
    color: #4F7942;
    pointer-events: none;
    z-index: 10000;
    opacity: 1;
    animation: feedbackPop 0.8s ease forwards;
  `;
  document.body.appendChild(feedback);
  setTimeout(() => feedback.remove(), 800);
}

const feedbackStyles = document.createElement('style');
feedbackStyles.textContent = `
  @keyframes feedbackPop {
    0%   { opacity: 1; transform: translate(-50%, -50%) scale(0.5); }
    50%  { opacity: 1; transform: translate(-50%, -80%) scale(1.2); }
    100% { opacity: 0; transform: translate(-50%, -120%) scale(0.8); }
  }
`;
document.head.appendChild(feedbackStyles);

// ===== КОНФЕТТИ =====
function createConfetti() {
  const colors = ['#4F7942', '#FF7F50', '#D4A574', '#9CAF88', '#FF6B6B', '#8B5CF6'];

  for (let i = 0; i < 100; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.style.cssText = `
        position: fixed;
        width: ${Math.random() * 10 + 5}px;
        height: ${Math.random() * 10 + 5}px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${Math.random() * 100}vw;
        top: -20px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
        pointer-events: none;
        z-index: 10000;
      `;
      document.body.appendChild(confetti);

      const fallDuration = Math.random() * 3 + 2;
      const rotation = Math.random() * 720 - 360;
      const drift = Math.random() * 200 - 100;

      confetti.animate([
        { transform: 'translateY(0) rotate(0deg) translateX(0)', opacity: 1 },
        { transform: `translateY(100vh) rotate(${rotation}deg) translateX(${drift}px)`, opacity: 0 }
      ], {
        duration: fallDuration * 1000,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      });

      setTimeout(() => confetti.remove(), fallDuration * 1000);
    }, i * 30);
  }
}

// ===== МАСКОТ SCOBY =====
const mascot = document.getElementById('mascot');
const mascotSpeech = document.getElementById('mascotSpeech');
const mascotBody = document.getElementById('mascotBody');

let mascotPhraseIndex = 0;
let lastInteractionTime = Date.now();
let sleepyTimeout = null;

const MASCOT_PHRASES = [
  'Привет! Я SCOBY!',
  'Попробуй комбучу ReLive!',
  'Я живой организм!',
  'Буль-буль-буль!',
  'Давай дружить!',
  'ReLive — это вкусно!',
  'Ферментация — это магия!',
  'Пробиотики для тебя!',
  'Сделано в Екатеринбурге!',
  'Живой чай!',
  'Без консервантов!',
  '100% натурально!',
  'Кликни на меня!',
  'Хлебозавод №6 — наш дом!',
  'Хочешь секрет?'
];

const SECTION_PHRASES = {
  'hero':          ['Добро пожаловать!', 'Выбери свой вкус!'],
  'products':      ['Столько вкусов!', 'Попробуй BRUT!', 'Мой любимый — Лаванда!'],
  'about-kombucha':['Это я создаю комбучу!', 'Пробиотики — сила!'],
  'game':          ['Покорми меня!', 'Расти, SCOBY, расти!'],
  'partners':      ['Наши друзья!', 'Крутые партнёры!'],
  'our-story':     ['История с 2016!', 'Иван — наш создатель!'],
  'contacts':      ['Напиши нам!', 'Мы на связи!']
};

const PARTICLES = ['💚', '❤️', '💛', '🩵', '🩶', '💙', '🧡', '💜'];

if (mascot) {
  function changeMascotPhrase(customPhrase = null) {
    if (!mascotSpeech) return;
    const phrase = customPhrase || MASCOT_PHRASES[mascotPhraseIndex];

    mascotSpeech.style.transform = 'translateX(-50%) scale(0.8)';
    mascotSpeech.style.opacity = '0';

    setTimeout(() => {
      mascotSpeech.textContent = phrase;
      mascotSpeech.style.transform = 'translateX(-50%) scale(1)';
      mascotSpeech.style.opacity = '1';
    }, 150);

    if (!customPhrase) {
      mascotPhraseIndex = (mascotPhraseIndex + 1) % MASCOT_PHRASES.length;
    }
  }

  function createParticle() {
    const particle = document.createElement('div');
    particle.className = 'mascot-particle';
    particle.textContent = PARTICLES[Math.floor(Math.random() * PARTICLES.length)];
    particle.style.left = (Math.random() * 60 + 20) + 'px';
    particle.style.top  = (Math.random() * 30 + 10) + 'px';
    mascot.appendChild(particle);
    setTimeout(() => particle.remove(), 1000);
  }

  function createRipple() {
    const ripple = document.createElement('div');
    ripple.className = 'mascot-ripple';
    mascotBody.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  }

  function makeHappy() {
    mascot.classList.remove('sleepy');
    mascot.classList.add('happy');
    setTimeout(() => mascot.classList.remove('happy'), 500);
  }

  function checkSleepy() {
    const timeSinceInteraction = Date.now() - lastInteractionTime;
    if (timeSinceInteraction > 30000) {
      mascot.classList.add('sleepy');
      changeMascotPhrase('Zzz...');
    }
  }

  function resetActivity() {
    lastInteractionTime = Date.now();
    mascot.classList.remove('sleepy');
    clearTimeout(sleepyTimeout);
    sleepyTimeout = setTimeout(checkSleepy, 30000);
  }

  let isDragging = false;
  let hasMoved   = false;

  // Клик по маскоту
  mascot.addEventListener('click', (e) => {
    if (!isDragging && !hasMoved) {
      changeMascotPhrase();
      makeHappy();
      createRipple();
      const particleCount = Math.floor(Math.random() * 3) + 3;
      for (let i = 0; i < particleCount; i++) {
        setTimeout(() => createParticle(), i * 100);
      }
      resetActivity();
    }
  });

  // Автосмена фраз
  setInterval(() => {
    if (!mascot.classList.contains('sleepy')) {
      changeMascotPhrase();
    }
  }, 8000);

  sleepyTimeout = setTimeout(checkSleepy, 30000);

  document.addEventListener('scroll',    resetActivity);
  document.addEventListener('mousemove', resetActivity);
  document.addEventListener('click',     resetActivity);

  // Реакция на секции
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const sectionId = entry.target.id;
        const phrases = SECTION_PHRASES[sectionId];
        if (phrases && !mascot.classList.contains('sleepy')) {
          const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
          changeMascotPhrase(randomPhrase);
        }
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('section[id]').forEach(section => {
    sectionObserver.observe(section);
  });

  // ===== ПЕРЕТАСКИВАНИЕ МАСКОТА =====
  let startX, startY, initialX, initialY;

  mascot.addEventListener('mousedown',  startDrag);
  mascot.addEventListener('touchstart', startDrag, { passive: true });
  document.addEventListener('mousemove', drag);
  document.addEventListener('touchmove', drag, { passive: false });
  document.addEventListener('mouseup',  stopDrag);
  document.addEventListener('touchend', stopDrag);

  function startDrag(e) {
    isDragging = true;
    hasMoved   = false;

    const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

    startX   = clientX;
    startY   = clientY;
    initialX = mascot.offsetLeft;
    initialY = mascot.offsetTop;

    mascot.style.transition = 'none';
    resetActivity();
  }

  function drag(e) {
    if (!isDragging) return;
    if (e.type === 'touchmove') e.preventDefault();

    const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - startX;
    const deltaY = clientY - startY;

    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) hasMoved = true;

    let newX = Math.max(0, Math.min(window.innerWidth  - 100, initialX + deltaX));
    let newY = Math.max(0, Math.min(window.innerHeight - 100, initialY + deltaY));

    mascot.style.left   = newX + 'px';
    mascot.style.top    = newY + 'px';
    mascot.style.bottom = 'auto';
    mascot.style.right  = 'auto';
  }

  function stopDrag() {
    if (isDragging) {
      isDragging = false;
      mascot.style.transition = '';
      if (hasMoved) {
        changeMascotPhrase('Ух, прокатился!');
        setTimeout(() => { hasMoved = false; }, 100);
      }
    }
  }

  // ===== ТРОЙНОЙ КЛИК — ТАНЕЦ =====
  let clickCount = 0;
  let clickTimer  = null;

  mascot.addEventListener('click', () => {
    clickCount++;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => {
      if (clickCount >= 3) {
        changeMascotPhrase('Танцуем! ');
        mascotBody.style.animation = 'none';

        let rotation = 0;
        const dance = setInterval(() => {
          rotation += 45;
          mascotBody.style.transform = `rotate(${rotation}deg) scale(1.1)`;
          if (rotation >= 720) {
            clearInterval(dance);
            mascotBody.style.transform  = '';
            mascotBody.style.animation  = 'mascotBounce 3s ease-in-out infinite';
            changeMascotPhrase('Это было весело! ');
          }
        }, 100);

        for (let i = 0; i < 10; i++) {
          setTimeout(() => createParticle(), i * 50);
        }
      }
      clickCount = 0;
    }, 400);
  });

  console.log('Маскот SCOBY загружен и готов к работе!');
}

// ===== ФОРМА КОНТАКТОВ =====
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);

    if (!data.name || !data.phone || !data.email || !data.subject || !data.message) {
      playNotification('Пожалуйста, заполните все обязательные поля', 'error');
      return;
    }

    const errorMsg = validateForm(data.name, data.phone, data.email, data.message, true);
    if (errorMsg) {
      playNotification('⚠️ ' + errorMsg, 'error');
      return;
    }

    const subjectMap = {
      'partnership': 'Стать партнёром',
      'wholesale':   'Оптовые закупки',
      'feedback':    'Отзыв о продукции',
      'cooperation': 'Сотрудничество',
      'other':       'Другое'
    };
    const subjectText = subjectMap[data.subject] || data.subject;

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = 'Отправка...';
    submitBtn.disabled = true;

    const tgText =
      `🔔 <b>Новое обращение с сайта</b>\n\n` +
      `👤 <b>Имя:</b> ${data.name.trim()}\n` +
      `📞 <b>Телефон:</b> ${data.phone.trim()}\n` +
      `✉️ <b>Email:</b> ${data.email.trim()}\n` +
      `📋 <b>Тема:</b> ${subjectText}\n` +
      `💬 <b>Сообщение:</b>\n${data.message.trim()}`;

    const success = await sendToTelegram(tgText);

    if (success) {
      playNotification('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.', 'success');
      contactForm.reset();
    } else {
      playNotification('Ошибка при отправке. Попробуйте позже.', 'error');
    }

    submitBtn.innerHTML = originalText;
    submitBtn.disabled  = false;
  });
}

// ===== УВЕДОМЛЕНИЯ =====
function playNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;

  const bgColor = type === 'success' ? '#4F7942' : type === 'error' ? '#FF6B6B' : '#FF7F50';

  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    max-width: 400px;
    padding: 1rem 1.5rem;
    background: ${bgColor};
    color: white;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    z-index: 10001;
    font-weight: 700;
    font-size: 0.95rem;
    line-height: 1.5;
    animation: slideInRight 0.5s ease;
  `;

  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.5s ease';
    setTimeout(() => notification.remove(), 500);
  }, 4000);
}

const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
  @keyframes slideInRight  { from { transform: translateX(400px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  @keyframes slideOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(400px); opacity: 0; } }
`;
document.head.appendChild(notificationStyles);

// ===== УНИВЕРСАЛЬНАЯ МОДАЛКА =====
const modal     = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');

function openModal(type) {
  let content = '';

  if (type === 'wholesale') {
    content = `
      <h2 style="margin-bottom: 1.5rem; color: var(--color-dark);">Заявка на оптовые закупки</h2>
      <form id="wholesaleForm" style="display: flex; flex-direction: column; gap: 1rem;">
        <div class="form-group"><input type="text"  name="company" placeholder="Название компании *" required></div>
        <div class="form-group"><input type="text"  name="contact" placeholder="Контактное лицо *"   required></div>
        <div class="form-group"><input type="tel"   name="phone"   placeholder="Телефон *"           required></div>
        <div class="form-group"><input type="email" name="email"   placeholder="Email *"             required></div>
        <div class="form-group">
          <select name="type" required>
            <option value="">Тип заведения *</option>
            <option value="cafe">Кафе/Ресторан</option>
            <option value="gym">Фитнес-клуб</option>
            <option value="shop">Магазин</option>
            <option value="other">Другое</option>
          </select>
        </div>
        <div class="form-group"><textarea name="message" placeholder="Дополнительная информация" rows="4"></textarea></div>
        <button type="submit" class="btn btn-primary btn-lg btn-full">Отправить заявку <span class="btn-arrow">→</span></button>
      </form>
    `;
  } else if (type === 'privacy') {
    content = `
      <h2 style="margin-bottom: 1.5rem; color: var(--color-dark);">Политика конфиденциальности</h2>
      <div style="max-height: 60vh; overflow-y: auto; line-height: 1.8; color: rgba(44, 62, 47, 0.8);">
        <p><strong>ООО «Вкус от природы»</strong> (ИНН 6671456280) обязуется обеспечивать защиту персональных данных пользователей сайта.</p><br>
        <p><strong>1. Сбор информации</strong></p>
        <p>Мы собираем информацию, которую вы предоставляете при заполнении форм на сайте: имя, телефон, email.</p><br>
        <p><strong>2. Использование информации</strong></p>
        <p>Информация используется для связи с вами, обработки заказов и улучшения качества обслуживания.</p><br>
        <p><strong>3. Защита информации</strong></p>
        <p>Мы применяем соответствующие меры безопасности для защиты ваших персональных данных.</p><br>
        <p><strong>Контакты:</strong> kombucha@livebrewtea.ru</p>
      </div>
    `;
  } else if (type === 'terms') {
    content = `
      <h2 style="margin-bottom: 1.5rem; color: var(--color-dark);">Политика обработки данных</h2>
      <div style="max-height: 60vh; overflow-y: auto; line-height: 1.8; color: rgba(44, 62, 47, 0.8);">
        <p>Настоящая политика определяет порядок обработки персональных данных ООО «Вкус от природы».</p><br>
        <p><strong>Оператор:</strong> ООО «Вкус от природы»</p>
        <p><strong>ИНН:</strong> 6671456280</p>
        <p><strong>Адрес:</strong> г. Екатеринбург, ул. 8 Марта д. 203, Креативный кластер «Хлебозавод №6»</p><br>
        <p>Отправляя данные через формы на сайте, вы даёте согласие на их обработку в соответствии с ФЗ-152 «О персональных данных».</p>
      </div>
    `;
  } else if (type === 'certificates') {
    content = `
      <h2 style="margin-bottom: 1.5rem; color: var(--color-dark);">Наши сертификаты</h2>
      <div style="line-height: 1.8; color: rgba(44, 62, 47, 0.8);">
        <p>Вся продукция ReLive Kombucha соответствует требованиям технических регламентов Таможенного союза.</p><br>
        <p>Декларация соответствия ТР ТС 021/2011 «О безопасности пищевой продукции»</p>
        <p>Декларация соответствия ТР ТС 022/2011 «Пищевая продукция в части её маркировки»</p>
        <p>Регистрационный номер декларации о соответствии ЕАЭС N RU Д-RU.PA02.B.77662/21 </p><br>
        <p>Для получения копий сертификатов и деклараций обратитесь по адресу: <a href="mailto:opt@livebrewtea.ru" style="color: var(--color-primary);">opt@livebrewtea.ru</a></p>
      </div>
    `;

  } else if (type === 'FAQ') {
    content = `
    <h2 style="margin-bottom: 1.5rem; color: var(--color-dark);">FAQ — Часто задаваемые вопросы о комбуче ReLive & LIVE BREW</h2>
    <div style="line-height: 1.8; color: rgba(44, 62, 47, 0.8);">
      <h3>1. Что такое комбуча?</h3>
      <p>Комбуча — это натуральный ферментированный напиток на основе чая, сахара и симбиотической культуры бактерий и дрожжей (SCOBY).</p>
      <p>В процессе ферментации сахар перерабатывается, и напиток приобретает освежающий вкус с лёгкой кислинкой и естественной газированностью.</p><br>

      <h3>2. Есть ли в комбуче сахар?</h3>
      <p>Да, сахар используется на этапе первичной ферментации, однако большая его часть перерабатывается культурой SCOBY.</p>
      <p>В готовом напитке остаётся лишь небольшое количество натуральных фруктовых сахаров (глюкозы и фруктозы), необходимое для вкуса и баланса.</p>
      <p>Мы контролируем этот показатель, чтобы сохранить натуральность и лёгкость напитка.</p><br>

      <h3>3. Содержит ли комбуча алкоголь?</h3>
      <p>В процессе ферментации естественным образом образуется небольшое количество алкоголя (как в кефире или квасе).</p>
      <p>Как правило, содержание алкоголя в комбуче не превышает 0,5%, что позволяет относить её к безалкогольным напиткам.</p><br>

      <h3>4. Нужно ли хранить комбучу в холодильнике?</h3>
      <p>Да, длительное хранение желательно в холодильнике.</p>
      <p>Комбуча — живой продукт, и при комнатной температуре ферментация продолжается. Длительное хранение комбучи вне холодильника не испортит напиток, но может повлиять на усиление газации и изменение вкусовых характеристик.</p>
      <p>Хранение в холодильнике замедляет процессы ферментации и сохраняет вкус и качество напитка максимально близкими к тем, что мы задумывали.</p><br>

      <h3>5. Какой срок годности у комбучи?</h3>
      <p>В среднем срок хранения составляет от 120 до 180 дней при температуре +1…+8°C.</p>
      <p>На протяжении срока годности, по мере приближения к его истечению, живая комбуча может становиться более насыщенной во вкусе, газации и кислотности — это естественный процесс для живого продукта.</p>
      <p>Мы относимся к нему с уважением и считаем его преимуществом, а не недостатком.</p><br>

      <h3>6. Можно ли пить комбучу каждый день?</h3>
      <p>Да, комбучу можно употреблять ежедневно.</p>
      <p>Рекомендуется начинать с небольших объёмов (300–500 мл) и ориентироваться на индивидуальные ощущения.</p><br>

      <h3>7. Есть ли в комбуче кофеин?</h3>
      <p>Да, поскольку основа напитка — натуральный чай, однако мы используем сорта с низким содержанием кофеина.</p>
      <p>Кроме того, в процессе ферментации часть кофеина снижается, и итоговое содержание значительно ниже, чем в классическом чае.</p><br>

      <h3>8. Можно ли детям пить комбучу?</h3>
      <p>Комбуча не является противопоказанной для детей, однако из-за содержания органических кислот и незначительного количества чайного кофеина рекомендуется умеренное потребление.</p>
      <p>Для детей лучше начинать с небольших порций и выбирать мягкие вкусы.</p><br>

      <h3>9. Что за осадок или частицы в бутылке?</h3>
      <p>Это нормальное явление.</p>
      <p>Комбуча — нефильтрованный живой продукт, поэтому в бутылке могут присутствовать:</p>
      <p>• натуральный осадок<br>
      • волокна культуры<br>
      • дрожжевые частицы</p>
      <p>Это признак натуральности, а не дефект.</p><br>

      <h3>10. Чем комбуча отличается от газировки?</h3>
      <p>В отличие от классических газированных напитков, комбуча:</p>
      <p>• производится путём естественной ферментации<br>
      • не содержит искусственных красителей и ароматизаторов<br>
      • обладает более сложным и интересным вкусом<br>
      • содержит органические кислоты и продукты ферментации</p>
      <p>Это натуральная альтернатива сладким напиткам.</p><br>

      <h3>11. Почему вкус может немного отличаться от партии к партии?</h3>
      <p>Мы работаем с живой культурой, кроме того используем живые 100% натуральные компоненты — фруктовые и ягодные пюре, а также специи, травы и цветы.</p>
      <p>Небольшие вариации вкуса и цвета возможны и являются естественным результатом ферментации и особенностей натурального сырья.</p>
      <p>Вкус, цвет и аромат в нашей комбуче достигается только за счёт натуральных компонентов.</p><br>

      <h3>12. Можно ли открывать бутылку не сразу?</h3>
      <p>Да, но желательно перед открытием и употреблением охладить её в холодильнике.</p>
      <p>Перед открытием рекомендуем аккуратно встряхнуть бутылку (если хотите равномерный вкус) или, наоборот, не встряхивать и аккуратно перелить в бокал — если предпочитаете более чистый напиток без осадка.</p><br>

      <h3>13. Почему комбуча шипит сильнее обычного?</h3>
      <p>Естественная газация — результат вторичной ферментации.</p>
      <p>Иногда уровень газации может быть выше — это признак активного и живого продукта.</p>
      <p>Рекомендуется открывать бутылку аккуратно.</p><br>

      <h3>14. В чём особенность комбучи ReLive?</h3>
      <p>ReLive — это:</p>
      <p>• натуральный состав без искусственных добавок<br>
      • контролируемая ферментация<br>
      • широкий выбор вкусов<br>
      • баланс между пользой и вкусом<br>
      • производство с вниманием к каждой партии</p>
      <p>Мы сохраняем традиционный подход, сочетая его с современными стандартами качества.</p><br>

      <h3>15. Где можно купить вашу комбучу?</h3>
      <p>Комбуча ReLive представлена:</p>
      <p>• в кофейнях<br>
      • в магазинах здорового питания<br>
      • в локальных сетях готовой еды</p>
      <p>Актуальный список точек можно посмотреть на странице «Где купить» или в наших социальных сетях.</p><br>

      <h3>16. В чём особенность комбучи LIVE BREW?</h3>
      <p>LIVE BREW — это премиальная и экспериментальная линейка комбучи.</p>
      <p>В её основе — тот же бескомпромиссный подход к качеству и ферментации, который лежит в основе всей нашей продукции, а также:</p>
      <p>• ограниченные партии — каждая серия выпускается в небольшом объёме<br>
      • лимитированные линейки — включая форматы, такие как «комбуча брют»<br>
      • коллаборации — совместные продукты с интересными брендами и проектами<br>
      • более сложные, гастрономичные и уникальные сочетания вкусов</p>
    </div>
    `;

  } else if (type === 'mifs') {
    content = `
      <h2 style="margin-bottom: 1.5rem; color: var(--color-dark);">Разрушение мифов</h2>
      <div style="line-height: 1.8; color: rgba(44, 62, 47, 0.8);">

        <h3>Миф 1: «Комбуча — это что-то сомнительное и небезопасное»</h3>
        <p>На самом деле комбуча — один из старейших ферментированных напитков, известный более 2000 лет.</p>
        <p>Мы производим комбучу в контролируемых условиях, соблюдая стандарты качества и чистоты продукта, а также чётко следуем технологии приготовления и собственным многолетним, отточенным рецептурам.</p>
        <p>Производством комбучи мы занимаемся с 2016 года.</p><br>

        <h3>Миф 2: «В комбуче есть алкоголь»</h3>
        <p>И да, и не совсем.</p>
        <p>Комбуча относится к безалкогольным напиткам — содержание алкоголя в ней, как правило, не превышает 0,5%, как в кефире или квасе.</p>
        <p>Это естественный результат ферментации, а не добавленный ингредиент.</p><br>

        <h3>Миф 3: «Это просто модный ЗОЖ-тренд»</h3>
        <p>Комбуча — не временное явление.</p>
        <p>Это традиционный напиток, который сегодня переживает новую волну популярности благодаря интересу к натуральным продуктам и пользе ферментации.</p><br>

        <h3>Миф 4: «Комбуча слишком кислая и невкусная»</h3>
        <p>Иногда комбуча действительно может показаться кислой.</p>
        <p>В ReLive и LIVE BREW благодаря натуральной длительной ферментации мы добиваемся высокого баланса вкуса.</p>
        <p>Напиток остаётся живым, но при этом становится понятным и приятным даже для тех, кто пробует его впервые.</p><br>

        <h3>Миф 5: «Комбуча имеет уксусный привкус»</h3>
        <p>Нет.</p>
        <p>Да, в комбуче есть органические кислоты, в том числе уксусная кислота, которая вырабатывается в результате ферментации. Однако при разных условиях ферментации кислоты вырабатываются в разной степени.</p>
        <p>В ReLive & LIVE BREW мы регулируем кислотность с помощью чётко выверенной технологии, условий и длительности ферментации.</p>
        <p>В результате получаем освежающий, слегка кисло-сладкий напиток с мягкой кислотной составляющей и натуральной газацией.</p><br>

        <h3>Миф 6: «Комбуча — это просто чайный гриб»</h3>
        <p>Не совсем.</p>
        <p>Комбуча — это напиток, который возникает в результате ферментации культуры чайного гриба, чая и сахара.</p>
        <p>Но ReLive & LIVE BREW — это ещё и результат многогранной последовательной ферментации, в которой мы используем различные натуральные фруктово-ягодные компоненты, специи, травы и даже цветы.</p>
        <p>Именно в ходе этого процесса появляются наши уникальные вкусы, ароматы и цвета, а также дополнительные полезные свойства.</p>
        <p>Поэтому наша комбуча — это самостоятельный напиток, а не просто «чайный гриб».</p><br>

        <h3>Миф 7: «Осадок — это признак испорченного продукта»</h3>
        <p>Наоборот.</p>
        <p>Осадок в комбуче — это признак того, что продукт живой и непастеризованный.</p>
        <p>Это нормально, естественно и безопасно.</p><br>

        <h3>Миф 8: «Комбучу сложно понять»</h3>
        <p>Хорошую, живую и вкусную комбучу понять несложно.</p>
        <p>Наша задача — сделать напиток понятным с первого глотка.</p>
        <p>Поэтому мы создаём сбалансированные и мягкие вкусы, которые легко воспринимаются даже новичками.</p>
        <p>Кроме того, нашу комбучу часто пьют и любят самые искренние ценители чистого вкуса — дети.</p>
        <p>А среди любителей комбучи мы нередко слышим одну очень точную характеристику: «питкая».</p>

      </div>
    `;
  }

  if (modalBody && modal) {
    modalBody.innerHTML = content;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Обработчик формы опта
    const wholesaleForm = document.getElementById('wholesaleForm');
    if (wholesaleForm) {
      wholesaleForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(wholesaleForm);
        const data = Object.fromEntries(formData);

        if (!data.company || !data.contact || !data.phone || !data.email || !data.type) {
          playNotification('⚠️ Пожалуйста, заполните все обязательные поля', 'error');
          return;
        }

        const errorMsg = validateForm(data.contact, data.phone, data.email, data.message || '', true);
        if (errorMsg) {
          playNotification('⚠️ ' + errorMsg, 'error');
          return;
        }

        const typeMap = {
          'cafe':  'Кафе/Ресторан',
          'gym':   'Фитнес-клуб',
          'shop':  'Магазин',
          'other': 'Другое'
        };
        const typeText = typeMap[data.type] || data.type;

        const submitBtn = wholesaleForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '⏳ Отправка...';
        submitBtn.disabled  = true;

        const tgText =
          `💼 <b>Новая заявка на опт</b>\n\n` +
          `🏢 <b>Компания:</b> ${data.company.trim()}\n` +
          `👤 <b>Контактное лицо:</b> ${data.contact.trim()}\n` +
          `📞 <b>Телефон:</b> ${data.phone.trim()}\n` +
          `✉️ <b>Email:</b> ${data.email.trim()}\n` +
          `🏪 <b>Тип заведения:</b> ${typeText}\n` +
          `💬 <b>Комментарий:</b>\n${data.message ? data.message.trim() : 'Нет комментария'}`;

        const success = await sendToTelegram(tgText);

        if (success) {
          closeModal();
          playNotification('✅ Заявка отправлена! Мы свяжемся с вами в течение 24 часов.', 'success');
        } else {
          playNotification('❌ Ошибка при отправке. Попробуйте позже.', 'error');
          submitBtn.innerHTML = originalText;
          submitBtn.disabled  = false;
        }
      });
    }
  }
}

function closeModal() {
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && modal.classList.contains('active')) closeModal();
});

// ===== ПРОСТОЙ AOS =====
const AOS = {
  init() {
    const elements = document.querySelectorAll('[data-aos]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.aosDelay) || 0;
          setTimeout(() => {
            entry.target.classList.add('aos-animate');
          }, delay);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    elements.forEach(el => observer.observe(el));
  }
};

// ===== КАРТА ЯНДЕКС =====
const MAP_LOCATIONS =[
  { name: 'Производство ReLive',              coords:[56.790018, 60.607194], address: 'ул. 8 Марта, д. 203, Креативный кластер «Хлебозавод №6»', type: 'production' },
  { name: 'Бар Опыт',                         coords:[56.8426,   60.6136  ], address: 'ул. Первомайская, 11В',          type: 'bar' },
  { name: 'Бар «Вечно Молодой»',              coords:[56.8333,   60.6030  ], address: 'ул. Добролюбова, 4',             type: 'bar' },
  { name: 'Скалодром «Level Up»',             coords: [56.7958,   60.5655  ], address: 'ул. Начдива Онуфриева, 47',      type: 'fitness' },
  { name: 'Ниндзя зал «Чисто с Кайфом»',      coords:[56.7900,   60.6072  ], address: 'ул. 8 Марта, 203',               type: 'fitness' },
  { name: 'Студия горячей йоги «Sunkalpa»',   coords:[56.8312,   60.5989  ], address: 'ул. Радищева, 6А',               type: 'fitness' },
  { name: 'Студия горячей йоги «Sunkalpa»',   coords: [56.8311,   60.5949  ], address: 'ул. Радищева, 18',               type: 'fitness' },
  { name: 'Ресторан «Жадина Говядина»',       coords:[56.8926,   60.5947  ], address: 'ул. Кировградская, 28',          type: 'restaurant' },
  { name: 'Бистро «Горожане»',                coords: [56.8330,   60.6033  ], address: 'ул. Добролюбова, 6',             type: 'restaurant' },
  { name: 'Clear Barn',                       coords: [56.8444,   60.5901  ], address: 'ул. Бориса Ельцина, 3',          type: 'bar' },
  { name: 'Край Света',                       coords:[56.8351,   60.5956  ], address: 'ул. Вайнера, 9',                 type: 'restaurant' },
  { name: 'Французский пекарь',               coords:[56.8382,   60.5973  ], address: 'ул. Ленина, 24/8',               type: 'bakery' },
  { name: 'Jang Su',                          coords:[56.8306,   60.5960  ], address: 'ул. Хохрякова, 42',              type: 'restaurant' },
  { name: 'Рада',                             coords: [56.8361,   60.5991  ], address: 'ул. 8 Марта, 8Д',                type: 'restaurant' },
  { name: 'Просто вегануться',                coords:[56.8351,   60.6121  ], address: 'ул. Малышева, 71',               type: 'shop' },
  { name: 'Garage Gym',                       coords:[56.8436,   60.6380  ], address: 'ул. Первомайская, 77',           type: 'fitness' },
  { name: 'Жизньмарт',                        coords: null,                   address: 'Сеть магазинов Екатеринбурга',   type: 'chain' },
  { name: 'Lo Vegano',                        coords:[56.8322,   60.6094  ], address: 'ул. Розы Люксембург, 14',        type: 'shop' }
];

let mapInitialized = false;

function initMap() {
  if (mapInitialized) return;

  const mapContainer = document.getElementById('map');
  if (!mapContainer) return;

  if (typeof ymaps === 'undefined') {
    setTimeout(() => {
      if (typeof ymaps === 'undefined') {
        showMapFallback(mapContainer);
      } else {
        initMap();
      }
    }, 1000);
    return;
  }

  ymaps.ready(() => {
    try {
      const yandexMap = new ymaps.Map('map', {
        center: [56.8350, 60.6050],
        zoom: 13,
        controls: ['zoomControl', 'fullscreenControl', 'geolocationControl'],
        behaviors: ['drag', 'dblClickZoom', 'multiTouch', 'scrollZoom']
      });

      yandexMap.behaviors.enable('scrollZoom');

      MAP_LOCATIONS.forEach((location, index) => {
        if (location.coords) {
          const placemark = new ymaps.Placemark(location.coords, {
            hintContent: location.name,
            balloonContentHeader: `<strong>${location.name}</strong>`,
            balloonContentBody: `
              <p style="margin:5px 0;">${location.address}</p>
              <span style="font-size:11px; font-weight:700; color:#4F7942; background:rgba(79,121,66,0.1); padding:2px 8px; border-radius:10px;">
                ${location.type.toUpperCase()}
              </span>
            `,
            balloonContentFooter: 'ReLive Kombucha'
          }, {
            iconLayout: 'default#image',
            iconImageHref: 'assets/map-marker.png',
            iconImageSize:[40, 40],
            iconImageOffset: [-20, -20]
          });

          yandexMap.geoObjects.add(placemark);

          const card = document.querySelector(`.location-card[data-index="${index}"]`);
          if (card) {
            card.addEventListener('click', () => {
              document.querySelectorAll('.location-card').forEach(c => c.classList.remove('active'));
              card.classList.add('active');
              yandexMap.setCenter(location.coords, 15, { duration: 500 });
              placemark.balloon.open();
            });
          }
        } else {
          const card = document.querySelector(`.location-card[data-index="${index}"]`);
          if (card) {
            card.addEventListener('click', () => {
              document.querySelectorAll('.location-card').forEach(c => c.classList.remove('active'));
              card.classList.add('active');
            });
          }
        }
      });

      if (yandexMap.geoObjects.getBounds()) {
        yandexMap.setBounds(yandexMap.geoObjects.getBounds(), {
          checkZoomRange: true,
          zoomMargin: 40
        });
      }

      mapInitialized = true;
      console.log('Карта успешно инициализирована');

    } catch (error) {
      console.error('Ошибка инициализации карты:', error);
      showMapFallback(mapContainer);
    }
  });
}

function showMapFallback(container) {
  container.innerHTML = `
    <div class="map-fallback">
      <h3>Точки продаж в Екатеринбурге</h3>
      <p>Кафе, рестораны, магазины здорового питания</p>
      <a href="https://yandex.ru/maps/?text=relive+kombucha+екатеринбург" target="_blank" class="btn btn-primary">
        Открыть в Яндекс.Картах
        <span class="btn-arrow">→</span>
      </a>
    </div>
  `;
}

// ===== БАЗА ДАННЫХ ТОВАРОВ =====
const PRODUCTS_DB = [
  {
    id: 'ivan2',
    title: 'Forever Ivan 2',
    price: 250,
    desc: 'Яркое сочетание уральской смородины, кислого ревеня и ферментированного Иван-чая.',
    ingredients: 'Вода артезианская, сахар, чай черный, иван-чай ферментированный, смородина черная, ревень, культура чайного гриба.',
    image: 'assets/products/Forever Ivan.png',
    category: 'Berries & Flowers',
    volume: '500 мл'
  },
  {
    id: 'oolong',
    title: 'Oolong Island',
    price: 250,
    desc: 'Изысканный улун в сочетании со сладкой клубникой и пряным базиликом.',
    ingredients: 'Вода, сахар, чай улун, клубника, базилик свежий, культура чайного гриба.',
    image: 'assets/products/Oolong Island.png',
    category: 'Berries & Flowers',
    volume: '500 мл'
  },
  {
    id: 'ladyinred',
    title: 'Lady In Red',
    price: 250,
    desc: 'Насыщенный вкус вишни с цветочными нотками гибискуса и мягкостью ройбуша.',
    ingredients: 'Вода, сахар, ройбуш, вишня, гибискус, культура чайного гриба.',
    image: 'assets/products/Lady in red.png',
    category: 'Berries & Flowers',
    volume: '500 мл'
  },
  {
    id: 'lavender',
    title: 'Fall In Lavender',
    price: 250,
    desc: 'Нежная лаванда, сочная ежевика и синий анчан создают уникальный вкус.',
    ingredients: 'Вода, сахар, чай черный, лаванда, ежевика, анчан, культура чайного гриба.',
    image: 'assets/products/Fall in lavender.png',
    category: 'Berries & Flowers',
    volume: '500 мл'
  },
  {
    id: 'killbilberry',
    title: 'Kill Bilberry',
    price: 250,
    desc: 'Комбуча на выдержанном шу пуэре с насыщенным землистым вкусом.',
    ingredients: 'Вода, сахар, чай шу пуэр, культура чайного гриба.',
    image: 'assets/products/KillBerry.png',
    category: 'Speciality & Pure',
    volume: '500 мл'
  },
  {
    id: 'everythyme',
    title: 'Every Thyme',
    price: 250,
    desc: 'Лёгкая и свежая комбуча на основе молодого шен пуэра.',
    ingredients: 'Вода, сахар, чай шен пуэр, культура чайного гриба.',
    image: 'assets/products/Every Thyme.png',
    category: 'Speciality & Pure',
    volume: '500 мл'
  },
  {
    id: 'earlyellow',
    title: 'Earl Yellow',
    price: 250,
    desc: 'Классический эрл грей с бергамотом — в формате живой комбучи.',
    ingredients: 'Вода, сахар, чай эрл грей, бергамот, культура чайного гриба.',
    image: 'assets/products/Earl Yellow.png',
    category: 'Speciality & Pure',
    volume: '500 мл'
  },
  {
    id: 'ohmygreen',
    title: 'Oh my green',
    price: 250,
    desc: 'Деликатная комбуча на бирюзовом улуне с цветочно-кремовым послевкусием.',
    ingredients: 'Вода, сахар, чай улун бирюзовый, культура чайного гриба.',
    image: 'assets/products/Oh my green.png',
    category: 'Speciality & Pure',
    volume: '500 мл'
  },
  {
    id: 'biggaboom',
    title: 'Big GaBa Boom',
    price: 250,
    desc: 'Расслабляющая комбуча на ГАБА-улуне, богатом гамма-аминомасляной кислотой.',
    ingredients: 'Вода, сахар, чай ГАБА-улун, культура чайного гриба.',
    image: 'assets/products/Big GaBa Boom.png',
    category: 'Speciality & Pure',
    volume: '500 мл'
  },
  {
    id: 'pineapple',
    title: 'Pineapple express',
    price: 250,
    desc: 'Тропический ананас на основе японского зелёного чая — свежо и бодряще.',
    ingredients: 'Вода, сахар, чай японский зелёный, ананас, культура чайного гриба.',
    image: 'assets/products/Pineapple.png',
    category: 'Tropical & Fresh',
    volume: '500 мл'
  },
  {
    id: 'gingerhype',
    title: 'Ginger Hype',
    price: 250,
    desc: 'Острый имбирный удар на чёрном чае — разгоняет и бодрит.',
    ingredients: 'Вода, сахар, чай черный, имбирь, культура чайного гриба.',
    image: 'assets/products/Ginger Hype.png',
    category: 'Spicy & Hot',
    volume: '500 мл'
  },
  {
    id: 'gingerup',
    title: 'Ginger Up',
    price: 250,
    desc: 'Мягкий имбирный вкус на чёрном чае — тепло и комфорт в каждом глотке.',
    ingredients: 'Вода, сахар, чай черный, имбирь, культура чайного гриба.',
    image: 'assets/products/Ginger up.png',
    category: 'Spicy & Hot',
    volume: '500 мл'
  },
  {
    id: 'coldbrewtiful',
    title: 'Cold Brew-tiful',
    price: 250,
    desc: 'Уникальное сочетание: комбуча на основе холодного кофейного экстракта cold brew.',
    ingredients: 'Вода, сахар, cold brew кофе, культура чайного гриба.',
    image: 'assets/products/Cold Brew-tiful.png',
    category: 'Speciality Cold-Brew',
    volume: '500 мл'
  },
  {
    id: 'hopon',
    title: 'Hop On',
    price: 250,
    desc: 'Комбуча на ГАБА-улуне с сухим охмелением — пивные нотки без алкоголя.',
    ingredients: 'Вода, сахар, чай ГАБА-улун, хмель, культура чайного гриба.',
    image: 'assets/products/Hop on.png',
    category: 'Speciality Dry Hop',
    volume: '500 мл'
  },
  {
    id: 'urals-tropical-brut',
    title: 'Urals Tropical BRUT',
    price: 750,
    desc: 'Манго, банан и ромашка — тропическая волна из 750 мл брюта.',
    ingredients: 'Вода, сахар, чай, манго, банан, ромашка, культура чайного гриба.',
    image: 'assets/products/LIVE BREW комбуча Живой БРЮТ ver.2.026 Urals Tropical.webp',
    category: 'LIMITED BRUT',
    volume: '750 мл'
  },
  {
    id: 'lavender-brut',
    title: 'Fall In Lavender BRUT',
    price: 599,
    desc: 'Лаванда, ежевика и анчан — цветочный брют в бутылке 750 мл.',
    ingredients: 'Вода, сахар, чай черный, лаванда, ежевика, анчан, культура чайного гриба.',
    image: 'assets/products/LIVE BREW комбуча Живой БРЮТ ver.2.026 Fall In Lavender.webp',
    category: 'LIMITED BRUT',
    volume: '750 мл'
  },
  
  {
    id: 'pineapple-brut',
    title: 'Pineapple Express BRUT',
    price: 599,
    desc: 'Ананас и лемонграсс — тропический брют в бутылке 750 мл.',
    ingredients: 'Вода, сахар, чай японский, ананас, лемонграсс, культура чайного гриба.',
    image: 'assets/products/LIVE BREW комбуча БРЮТ ver.2.026 Pineapple Express.jpg',
    category: 'LIMITED BRUT',
    volume: '750 мл'
  },
  {
    id: 'set-happy-new-live',
    title: 'SET "HAPPY NEW LIVE BRUT"',
    price: 2999,
    desc: '6 бутылок любых вкусов из линейки BRUT со скидкой 20%.',
    ingredients: 'Набор из 6 бутылок брюта на выбор.',
    image: 'assets/products/SET HAPPY NEW LIVE BRUT.webp',
    category: 'SETS',
    volume: '6 × 750 мл'
  }
];

// ===== КОРЗИНА =====
let cart = JSON.parse(localStorage.getItem('relive_cart')) || [];

function openProductDetail(productId) {
  let product = PRODUCTS_DB.find(p => p.id === productId);

  if (!product) {
    product = {
      id: productId,
      title: 'Вкус ReLive',
      price: 250,
      desc: 'Натуральная комбуча на основе лучших сортов чая.',
      ingredients: 'Чай, вода, сахар, культура чайного гриба, натуральные добавки.',
      image: 'assets/ReLive.png',
      category: 'Kombucha',
      volume: '500 мл'
    };
  }

  const imageContainer = document.getElementById('pModalImage');
  imageContainer.classList.remove('fit-set-image');
  if (product.title.includes('SET')) imageContainer.classList.add('fit-set-image');

  imageContainer.innerHTML = `<img src="${product.image}" alt="${product.title}">`;
  document.getElementById('pModalCategory').textContent    = product.category;
  document.getElementById('pModalTitle').textContent       = product.title;
  document.getElementById('pModalPrice').textContent       = `${product.price} ₽`;
  document.getElementById('pModalDesc').textContent        = product.desc;
  document.getElementById('pModalIngredients').textContent = product.ingredients;
  document.getElementById('pModalVolume').textContent      = product.volume || '330 мл';
  document.getElementById('pModalQty').value               = 1;

  const addBtn = document.getElementById('pModalAddBtn');
  addBtn.onclick = () => {
    const qty = parseInt(document.getElementById('pModalQty').value);
    addToCart(product, qty);
    closeProductModal();
  };

  document.getElementById('productModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  document.getElementById('productModal').classList.remove('active');
  document.body.style.overflow = '';
}

function changeModalQty(delta) {
  const input = document.getElementById('pModalQty');
  if (!input) return;
  let val = parseInt(input.value) || 1;
  val = Math.max(1, val + delta);
  input.value = val;
}

function addToCart(product, quantity = 1) {
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    existingItem.qty += quantity;
  } else {
    cart.push({
      id:    product.id || product.title,
      title: product.title,
      price: product.price,
      image: product.image,
      qty:   quantity
    });
  }

  saveCart();
  updateNavCartCount();
  playNotification(`✅ ${product.title} (${quantity} шт.) добавлено в корзину!`, 'success');
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCartItems();
  updateNavCartCount();
}

function updateCartQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty < 1) cart[index].qty = 1;
  saveCart();
  renderCartItems();
  updateNavCartCount();
}

function saveCart() {
  localStorage.setItem('relive_cart', JSON.stringify(cart));
}

function updateNavCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById('navCartCount');
  if (badge) badge.textContent = count;
}

function openCartModal() {
  renderCartItems();
  document.getElementById('cartModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCartModal() {
  document.getElementById('cartModal').classList.remove('active');
  document.body.style.overflow = '';
}

function renderCartItems() {
  const list      = document.getElementById('cartItemsList');
  const totalEl   = document.getElementById('cartTotalPrice');
  const cartForm  = document.getElementById('cartForm');

  if (cart.length === 0) {
    list.innerHTML = '<div class="empty-cart-msg">Ваша корзина пуста<br>Добавьте немного живого чая!</div>';
    totalEl.textContent = '0 ₽';
    if (cartForm) cartForm.style.display = 'none';
    return;
  }

  if (cartForm) cartForm.style.display = 'block';

  let html  = '';
  let total = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.qty;
    total += itemTotal;

    html += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}" class="cart-item-img">
        <div class="cart-item-info">
          <span class="cart-item-title">${item.title}</span>
          <span class="cart-item-price">${item.price} ₽ × ${item.qty} = ${itemTotal} ₽</span>
        </div>
        <div class="cart-item-controls">
          <div class="quantity-selector">
            <button onclick="updateCartQty(${index}, -1)">−</button>
            <input type="number" value="${item.qty}" readonly>
            <button onclick="updateCartQty(${index}, 1)">+</button>
          </div>
          <button class="cart-remove-btn" onclick="removeFromCart(${index})">×</button>
        </div>
      </div>
    `;
  });

  list.innerHTML      = html;
  totalEl.textContent = `${total} ₽`;
}

async function checkout() {
  if (cart.length === 0) {
    playNotification('🛒 Корзина пуста!', 'error');
    return;
  }

  const name    = document.getElementById('cartName').value.trim();
  const phone   = document.getElementById('cartPhone').value.trim();
  const email   = document.getElementById('cartEmail').value.trim();
  const type    = document.getElementById('cartType').value;
  const message = document.getElementById('cartMessage').value.trim();

  if (!name || !phone || !type) {
    playNotification('⚠️ Пожалуйста, заполните обязательные поля (Имя, Телефон, Тип закупки)', 'error');
    return;
  }

  const errorMsg = validateForm(name, phone, email, message, false);
  if (errorMsg) {
    playNotification('⚠️ ' + errorMsg, 'error');
    return;
  }

  const total        = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const finalEmail   = email   || 'Не указан';
  const finalMessage = message || 'Нет комментария';

  let orderText =
    `🛒 <b>НОВЫЙ ЗАКАЗ С САЙТА</b>\n\n` +
    `👤 <b>Имя:</b> ${name}\n` +
    `📞 <b>Телефон:</b> ${phone}\n` +
    `✉️ <b>Email:</b> ${finalEmail}\n` +
    `📦 <b>Тип закупки:</b> ${type === 'wholesale' ? 'Опт' : 'Розница'}\n` +
    `💬 <b>Комментарий:</b> ${finalMessage}\n\n` +
    `📋 <b>ТОВАРЫ:</b>\n`;

  cart.forEach((item, i) => {
    orderText += `${i + 1}. ${item.title} — ${item.qty} шт. (${item.price * item.qty} ₽)\n`;
  });

  orderText += `\n💰 <b>ИТОГО: ${total} ₽</b>`;

  const btn          = document.getElementById('checkoutBtn');
  const originalText = btn.innerHTML;
  btn.innerHTML = '⏳ Оформление...';
  btn.disabled  = true;

  const success = await sendToTelegram(orderText);

  if (success) {
    playNotification('🎉 Заказ оформлен! Мы свяжемся с вами в ближайшее время.', 'success');

    cart = [];
    saveCart();
    updateNavCartCount();

    document.getElementById('cartName').value    = '';
    document.getElementById('cartPhone').value   = '';
    document.getElementById('cartEmail').value   = '';
    document.getElementById('cartType').value    = '';
    document.getElementById('cartMessage').value = '';

    setTimeout(() => {
      closeCartModal();
      renderCartItems();
    }, 2000);
  } else {
    playNotification('❌ Ошибка при отправке заказа. Попробуйте позже или напишите нам напрямую.', 'error');
  }

  btn.innerHTML = originalText;
  btn.disabled  = false;
}

// ===== ИНИЦИАЛИЗАЦИЯ КАРТОЧЕК ТОВАРОВ =====
document.addEventListener('DOMContentLoaded', () => {
  updateNavCartCount();

  document.querySelectorAll('.product-card').forEach(card => {

    // Клик по карточке — открываем модалку товара
    card.addEventListener('click', (e) => {
      if (e.target.closest('.cart-btn')) return;

      const titleEl = card.querySelector('h3');
      const title   = titleEl ? titleEl.textContent.trim() : '';

      const priceEl   = card.querySelector('.product-price');
      const priceText = priceEl ? priceEl.childNodes[0].textContent.replace(/\D/g, '') : '200';
      const price     = parseInt(priceText) || 200;

      const imgEl  = card.querySelector('img');
      const imgSrc = imgEl ? imgEl.src : '';

      const descEl = card.querySelector('.product-desc');
      const desc   = descEl ? descEl.textContent : '';

      // Ищем в базе по точному совпадению заголовка
      const dbProduct = PRODUCTS_DB.find(p => p.title === title);

      if (dbProduct) {
        openProductDetail(dbProduct.id);
      } else {
        // Создаём временный товар и добавляем в базу
        const tempProduct = {
          id:          title.replace(/\s+/g, '-').toLowerCase(),
          title:       title,
          price:       price,
          image:       imgSrc,
          desc:        desc || 'Натуральная комбуча ReLive с уникальным вкусом.',
          ingredients: 'Вода, сахар, чай, культура чайного гриба, натуральные добавки.',
          category:    'Kombucha',
          volume:      title.includes('BRUT') ? '750 мл' : '330 мл'
        };

        if (!PRODUCTS_DB.some(p => p.id === tempProduct.id)) {
          PRODUCTS_DB.push(tempProduct);
        }
        openProductDetail(tempProduct.id);
      }
    });

    // Кнопка «Добавить в корзину»
    const cartBtn = card.querySelector('.cart-btn');
    if (cartBtn) {
      cartBtn.addEventListener('click', (e) => {
        e.stopPropagation();

        const title     = card.querySelector('h3').textContent.trim();
        const priceText = card.querySelector('.product-price').childNodes[0].textContent.replace(/\D/g, '');
        const imgSrc    = card.querySelector('img').src;

        const dbProduct = PRODUCTS_DB.find(p => p.title === title);

        if (dbProduct) {
          addToCart(dbProduct, 1);
        } else {
          addToCart({
            id:    title.replace(/\s+/g, '-').toLowerCase(),
            title: title,
            price: parseInt(priceText) || 200,
            image: imgSrc
          }, 1);
        }
      });
    }
  });
});

// ===== АВТОИНИЦИАЛИЗАЦИЯ КАРТЫ =====
const mapObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !mapInitialized) {
      initMap();
      mapObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

const whereBuySection = document.getElementById('where-buy');
if (whereBuySection) mapObserver.observe(whereBuySection);

// ===== ПАРАЛЛАКС =====
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const scrolled = window.scrollY;
      document.querySelectorAll('.blob').forEach((blob, index) => {
        blob.style.transform = `translateY(${scrolled * (0.15 + index * 0.05)}px)`;
      });
      ticking = false;
    });
    ticking = true;
  }
});

// ===== КЛАВИАТУРНЫЕ СОКРАЩЕНИЯ =====
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea, select')) return;
  switch (e.key.toLowerCase()) {
    case 'g': scrollToSection('game');      break;
    case 'p': scrollToSection('products');  break;
    case 'c': scrollToSection('contacts');  break;
    case 'h': scrollToSection('our-story'); break;
    case 't': window.scrollTo({ top: 0, behavior: 'smooth' }); break;
  }
});

// ===== ОПРЕДЕЛЕНИЕ МОБИЛЬНОГО УСТРОЙСТВА =====
if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
  document.body.classList.add('is-mobile');
}

// ===== УМЕНЬШЕНИЕ АНИМАЦИЙ (ACCESSIBILITY) =====
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.body.classList.add('reduce-motion');
  const style = document.createElement('style');
  style.textContent = `.reduce-motion * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }`;
  document.head.appendChild(style);
}

// ===== EASTER EGG — KONAMI CODE =====
let konamiCode = [];
const konamiSequence = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];

document.addEventListener('keydown', (e) => {
  konamiCode.push(e.key);
  konamiCode = konamiCode.slice(-10);
  if (konamiCode.join('') === konamiSequence.join('')) activateEasterEgg();
});

function activateEasterEgg() {
  const style   = document.createElement('style');
  style.id      = 'rainbow-style';
  style.textContent = `@keyframes rainbow { 0% { filter: hue-rotate(0deg); } 100% { filter: hue-rotate(360deg); } }`;
  document.head.appendChild(style);
  document.body.style.animation = 'rainbow 2s infinite';

  if (mascotSpeech) mascotSpeech.textContent = '🎉 Секретный код Ивана Тюленева! 🍵';
  playNotification('🎮 Konami Code: Rainbow Mode Activated!', 'success');

  setTimeout(() => {
    document.body.style.animation = '';
    document.getElementById('rainbow-style')?.remove();
  }, 5000);
}

// ===== АДАПТИВНЫЙ VH =====
function setVH() {
  document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
}
setVH();
window.addEventListener('resize', setVH);

// ===== ПРЕДЗАГРУЗКА КРИТИЧНЫХ ИЗОБРАЖЕНИЙ =====
function preloadCriticalImages() {
  ['assets/ReLive.png', 'assets/scoby.png'].forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

// ===== СЧЁТЧИК ПОСЕЩЕНИЙ =====
function trackVisit() {
  const visits = parseInt(localStorage.getItem('relive_visits') || '0') + 1;
  localStorage.setItem('relive_visits', visits.toString());

  if (visits === 1) {
    setTimeout(() => playNotification('Добро пожаловать на сайт ReLive Kombucha!', 'info'), 1500);
  } else if (visits === 5) {
    setTimeout(() => playNotification('Вы уже 5 раз посетили наш сайт! Спасибо!', 'success'), 2000);
  }
}

// ===== ГЛАВНАЯ ИНИЦИАЛИЗАЦИЯ =====
document.addEventListener('DOMContentLoaded', () => {
  AOS.init();
  preloadCriticalImages();
  trackVisit();
  initMyGame();

  console.log('%cReLive Kombucha',         'font-size: 24px; font-weight: bold; color: #4F7942;');
  console.log('%cХлебозавод №6, Екатеринбург', 'font-size: 14px; color: #FF7F50;');
  console.log('%cМини-игра загружена!',     'font-size: 14px; color: #FF7F50;');
  console.log('%cG=игра P=продукты C=контакты H=история T=наверх', 'font-size: 12px; color: #9CAF88;');
});
