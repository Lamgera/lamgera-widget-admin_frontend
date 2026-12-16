import { useEffect, useRef, useCallback } from "react";

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 минут
const RESET_THROTTLE_MS = 2000; // троттлинг сброса таймера
const ACTIVITY_EVENTS = [
  "mousemove",
  "mousedown",
  "keydown",
  "scroll",
  "touchstart",
  "click",
];

/**
 * Хук автоматического выхода по бездействию.
 * В демо-режиме не обращается к хранилищу токена и серверу —
 * при срабатывании таймера вызывается только onLogout из App.jsx.
 *
 * @param {boolean} enabled  – активен ли таймер (зависит от состояния авторизации)
 * @param {Function} onLogout – колбэк, вызываемый при истечении времени бездействия
 */
export function useIdleLogout(enabled, onLogout) {
  const idleTimerRef = useRef(null);
  const lastResetAtRef = useRef(0);
  const onLogoutRef = useRef(onLogout);

  // Актуальный колбэк без пересоздания подписок
  useEffect(() => {
    onLogoutRef.current = onLogout;
  }, [onLogout]);

  const performLogout = useCallback(() => {
    // Демо-режим: проверка токена и вызов logoutAdmin пропущены
    onLogoutRef.current?.();
  }, []);

  const resetIdleTimer = useCallback(() => {
    const now = Date.now();
    if (now - lastResetAtRef.current < RESET_THROTTLE_MS) return;
    lastResetAtRef.current = now;

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = setTimeout(performLogout, IDLE_TIMEOUT_MS);
  }, [performLogout]);

  useEffect(() => {
    if (!enabled) {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }

    lastResetAtRef.current = 0;

    const handlers = ACTIVITY_EVENTS.map((eventName) => {
      const handler = () => resetIdleTimer();
      window.addEventListener(eventName, handler, { passive: true });
      return { eventName, handler };
    });

    resetIdleTimer();

    return () => {
      handlers.forEach(({ eventName, handler }) => {
        window.removeEventListener(eventName, handler);
      });
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
    };
  }, [enabled, resetIdleTimer]);
}