'use strict';

PC.auth.redirectIfAuthed();

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const user = document.getElementById('user');
  const pass = document.getElementById('pass');
  const err = document.getElementById('loginError');
  const btn = document.getElementById('loginBtn');

  const submit = () => {
    err.classList.add('hidden');
    if (PC.auth.login(user.value.trim(), pass.value)) {
      btn.textContent = 'Entrando…';
      btn.disabled = true;
      window.location.href = '/dashboard';
    } else {
      err.classList.remove('hidden');
      pass.value = '';
      pass.focus();
    }
  };

  form.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  btn.addEventListener('click', submit);
});
