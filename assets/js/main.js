(function () {
  'use strict';

  var STORAGE_TIME_MODE = 'clock.timeMode';
  var STORAGE_THEME_MODE = 'clock.themeMode';
  var STORAGE_FONT_MODE = 'clock.fontMode';

  var appHeader = document.getElementById('appHeader');
  var appControls = document.getElementById('appControls');
  var menuToggle = document.getElementById('menuToggle');
  var clockTime = document.getElementById('clockTime');
  var clockDate = document.getElementById('clockDate');
  var timeModeToggle = document.getElementById('timeModeToggle');
  var themeToggle = document.getElementById('themeToggle');
  var fontSelect = document.getElementById('fontSelect');

  if (
    !appHeader ||
    !appControls ||
    !menuToggle ||
    !clockTime ||
    !clockDate ||
    !timeModeToggle ||
    !themeToggle ||
    !fontSelect
  ) {
    return;
  }

  var timeMode = getStoredValue(STORAGE_TIME_MODE, '12');
  var themeMode = getStoredValue(STORAGE_THEME_MODE, 'dark');
  var fontMode = getStoredValue(STORAGE_FONT_MODE, 'system');
  var tickTimer = null;

  if (timeMode !== '12' && timeMode !== '24') {
    timeMode = '12';
  }

  if (themeMode !== 'dark' && themeMode !== 'light') {
    themeMode = 'dark';
  }

  if (
    fontMode !== 'system' &&
    fontMode !== 'courier-prime' &&
    fontMode !== 'archivo'
  ) {
    fontMode = 'system';
  }

  applyThemeMode();
  applyFontMode();
  setControlsOpen(false);
  updateTimeModeButton();
  updateClock();

  timeModeToggle.addEventListener('click', function () {
    timeMode = timeMode === '12' ? '24' : '12';
    storeValue(STORAGE_TIME_MODE, timeMode);
    updateTimeModeButton();
    updateClock();
  });

  themeToggle.addEventListener('click', function () {
    themeMode = themeMode === 'dark' ? 'light' : 'dark';
    storeValue(STORAGE_THEME_MODE, themeMode);
    applyThemeMode();
  });

  fontSelect.addEventListener('change', function () {
    fontMode = fontSelect.value;

    if (
      fontMode !== 'system' &&
      fontMode !== 'courier-prime' &&
      fontMode !== 'archivo'
    ) {
      fontMode = 'system';
    }

    storeValue(STORAGE_FONT_MODE, fontMode);
    applyFontMode();
  });

  menuToggle.addEventListener('click', function () {
    setControlsOpen(appControls.hidden);
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      updateClock();
    }
  });

  function updateClock() {
    var now = new Date();

    clockTime.textContent = formatTime(now, timeMode);
    clockDate.textContent = formatDate(now);

    scheduleNextTick(now);
  }

  function scheduleNextTick(now) {
    if (tickTimer !== null) {
      window.clearTimeout(tickTimer);
    }

    var millisecondsUntilNextSecond = 1000 - now.getMilliseconds();
    tickTimer = window.setTimeout(updateClock, millisecondsUntilNextSecond + 5);
  }

  function formatTime(date, mode) {
    var hours = date.getHours();
    var minutes = date.getMinutes();
    var seconds = date.getSeconds();

    if (mode === '24') {
      return pad2(hours) + ':' + pad2(minutes) + ':' + pad2(seconds);
    }

    var suffix = hours >= 12 ? 'PM' : 'AM';
    var displayHours = hours % 12;

    if (displayHours === 0) {
      displayHours = 12;
    }

    return pad2(displayHours) + ':' + pad2(minutes) + ':' + pad2(seconds) + '\u00A0' + suffix;
  }

  function formatDate(date) {
    var weekdays = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday'
    ];

    var months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December'
    ];

    return weekdays[date.getDay()] + ', ' +
      months[date.getMonth()] + ' ' +
      date.getDate() + ', ' +
      date.getFullYear();
  }

  function updateTimeModeButton() {
    var nextMode = timeMode === '12' ? '24-hour' : '12-hour';

    timeModeToggle.textContent = nextMode;
    timeModeToggle.setAttribute('aria-pressed', timeMode === '24' ? 'true' : 'false');
    timeModeToggle.setAttribute('aria-label', 'Switch to ' + nextMode + ' time');
  }

  function applyThemeMode() {
    var nextMode = themeMode === 'dark' ? 'Light mode' : 'Dark mode';

    document.body.classList.toggle('theme-light', themeMode === 'light');
    themeToggle.textContent = nextMode;
    themeToggle.setAttribute('aria-pressed', themeMode === 'light' ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', 'Switch to ' + nextMode.toLowerCase());
  }

  function applyFontMode() {
    document.body.classList.toggle('font-courier-prime', fontMode === 'courier-prime');
    document.body.classList.toggle('font-archivo', fontMode === 'archivo');

    fontSelect.value = fontMode;
  }

  function setControlsOpen(isOpen) {
    appHeader.classList.toggle('is-open', isOpen);
    appControls.hidden = !isOpen;
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close clock controls' : 'Open clock controls'
    );
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function getStoredValue(key, fallback) {
    try {
      return window.localStorage.getItem(key) || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function storeValue(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // The clock still works if storage is blocked.
    }
  }
}());
