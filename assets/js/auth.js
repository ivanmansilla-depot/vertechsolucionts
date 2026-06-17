'use strict';

window.PC = window.PC || {};

PC.auth = {
  login(user, pass) {
    if (user.toLowerCase() === PC.config.demoUser && pass.toLowerCase() === PC.config.demoPass) {
      const session = { user, since: Date.now() };
      localStorage.setItem(PC.config.sessionKey, JSON.stringify(session));
      return true;
    }
    return false;
  },
  session() {
    try { return JSON.parse(localStorage.getItem(PC.config.sessionKey)); } catch { return null; }
  },
  logout() {
    localStorage.removeItem(PC.config.sessionKey);
    window.location.href = '/login';
  },
  /* On protected pages: bounce to /login if no session. */
  requireAuth() {
    if (!this.session()) window.location.replace('/login');
  },
  /* On login/index: skip straight to dashboard if already signed in. */
  redirectIfAuthed() {
    if (this.session()) window.location.replace('/dashboard');
  },
};
