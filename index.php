<?php

declare(strict_types=1);

$pageTitle = 'Clock';
$pageDescription = 'A responsive browser-local clock with 12-hour and 24-hour display modes.';

?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="<?= htmlspecialchars($pageDescription, ENT_QUOTES, 'UTF-8') ?>">
  <meta name="theme-color" content="#212121">
  <title><?= htmlspecialchars($pageTitle, ENT_QUOTES, 'UTF-8') ?></title>
  <link rel="stylesheet" href="assets/css/style.css">
  <script src="assets/js/main.js" defer></script>
</head>
<body>
  <header class="app-header" id="appHeader" aria-label="Clock controls">
    <div class="app-controls" id="appControls" hidden>
      <label class="font-control">
        <span class="visually-hidden">Font</span>
        <select class="control-select" id="fontSelect" aria-label="Select clock font">
          <option value="system">System</option>
          <option value="courier-prime">Courier Prime</option>
          <option value="archivo">Archivo</option>
        </select>
      </label>

      <button class="control-button" type="button" id="themeToggle" aria-pressed="false">
        Light mode
      </button>

      <button class="control-button" type="button" id="timeModeToggle" aria-pressed="false">
        24-hour
      </button>
    </div>

    <button
      class="menu-toggle"
      type="button"
      id="menuToggle"
      aria-controls="appControls"
      aria-expanded="false"
      aria-label="Open clock controls"
    ></button>
  </header>

  <main class="clock-shell" aria-labelledby="clockTime">
    <section class="clock-panel" aria-label="Current local time">
      <div class="clock-time" id="clockTime" aria-label="Current time">--:--:-- --</div>
      <div class="clock-date" id="clockDate">Loading local date...</div>
      <noscript>
        <p class="noscript-message">JavaScript is required to display your local live clock.</p>
      </noscript>
    </section>
  </main>
</body>
</html>
