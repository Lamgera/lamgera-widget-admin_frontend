import { useState } from "react";
import { NoticeBanner } from "./components/ui";

export function LoginScreen({ notice, onDismissNotice, onLogin, isLoggingIn }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    // Демо-режим: принимаются любые значения, валидация по креденшалам отключена
    onLogin({
      username: username.trim() || "demo",
      password: password || "demo",
    });
  }

  return (
    <div className="app-shell">
      <section className="login-shell">
        <div className="login-card">
          <div className="brand-badge">CRM82 Internal</div>
          <h1>Вход в админку</h1>
          <p className="section-copy">
            Демо-режим фронтенд-части: подойдут любые логин и пароль.
          </p>

          <NoticeBanner notice={notice} onClose={onDismissNotice} />

          <form className="login-form" onSubmit={handleSubmit}>
            <label className="field-label">
              <span>Username</span>
              <input
                className="search-input login-input"
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
              />
            </label>

            <label className="field-label">
              <span>Password</span>
              <input
                className="search-input login-input"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </label>

            <button
              className="primary-button login-submit"
              type="submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Входим..." : "Войти"}
            </button>
          </form>

          <div className="login-hint">
            <strong>Подсказка</strong>
            <p>Панель откроется в demo-режиме. Некоторые функции могут не работать.</p>
          </div>
        </div>
      </section>
    </div>
  );
}