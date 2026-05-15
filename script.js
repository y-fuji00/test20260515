'use strict';

// ナビゲーション: スクロールで背景変化
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ハンバーガーメニュー
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

hamburger.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  hamburger.classList.toggle('active', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
});

// メニューリンクをクリックで閉じる
navMenu.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// 募集職種: 詳細トグル
document.querySelectorAll('.job-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.job-card');
    const detail = card.querySelector('.job-detail');
    const isExpanded = btn.getAttribute('aria-expanded') === 'true';

    detail.hidden = isExpanded;
    btn.setAttribute('aria-expanded', String(!isExpanded));
    btn.textContent = isExpanded ? '詳細を見る ▼' : '閉じる ▲';
  });
});

// エントリーフォーム: バリデーション
const form = document.getElementById('entryForm');
const successMsg = document.getElementById('entrySuccess');

function showError(fieldId, errorId, msg) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  field.classList.toggle('error', !!msg);
  error.textContent = msg;
  return !!msg;
}

function validateForm() {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const position = document.getElementById('position').value;

  let hasError = false;

  hasError |= showError('name', 'nameError', name ? '' : 'お名前を入力してください');
  hasError |= showError('email', 'emailError',
    !email ? 'メールアドレスを入力してください' :
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '正しいメールアドレスを入力してください' : '');
  hasError |= showError('position', 'positionError', position ? '' : '志望職種を選択してください');

  return !hasError;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validateForm()) return;

  // 送信成功演出
  form.style.opacity = '0';
  form.style.transition = 'opacity 0.4s';
  setTimeout(() => {
    form.hidden = true;
    successMsg.hidden = false;
    successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 400);
});

// リアルタイムバリデーション (送信後に入力した場合)
['name', 'email', 'position'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    if (document.getElementById(id + 'Error').textContent) {
      validateForm();
    }
  });
});

// スムーズスクロール (ナビゲーション固定分のオフセット)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = navbar.offsetHeight + 16;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// 数字カウントアップアニメーション (Intersection Observer)
const statNums = document.querySelectorAll('.stat-num');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);

    const el = entry.target;
    const raw = el.textContent.replace(/,/g, '');
    const target = parseFloat(raw);
    const isFloat = raw.includes('.');
    const duration = 1500;
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = isFloat
        ? value.toFixed(1)
        : Math.floor(value).toLocaleString('ja-JP');
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = isFloat ? target.toFixed(1) : target.toLocaleString('ja-JP');
    }

    requestAnimationFrame(update);
  });
}, { threshold: 0.5 });

statNums.forEach(el => observer.observe(el));
