<?php

declare(strict_types=1);

$pageTitle = "Clock";
$pageDescription =
    "A responsive browser-local clock with 12-hour and 24-hour display modes.";
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="<?= htmlspecialchars(
      $pageDescription,
      ENT_QUOTES,
      "UTF-8"
  ) ?>">
  <meta name="theme-color" content="#212121">
  <title><?= htmlspecialchars($pageTitle, ENT_QUOTES, "UTF-8") ?></title>
  <link rel="stylesheet" href="assets/css/style.css?v=2">
  <script src="assets/js/main.js?v=2" defer></script>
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
              <option value="sixtyfour">Sixtyfour</option>
              <option value="vt323">VT323</option>
              <option value="workbench">Workbench</option>
              <option value="major-mono">Major Mono</option>
              <option value="libertinus-mono">Libertinus Mono</option>
              <option value="lekton-bold">Lekton Bold</option>
              <option value="cutive-mono">Cutive Mono</option>
            </select>
      </label>

      <label class="theme-control">
        <span class="visually-hidden">Theme</span>
        <select class="control-select" id="themeSelect" aria-label="Select clock theme">
          <option value="dark">Dark mode</option>
          <option value="light">Light mode</option>
          <option value="hi-contrast-dark">Hi-contrast dark</option>
          <option value="hi-contrast-light">Hi-contrast light</option>
          <option value="amber-mono">Amber mono</option>
          <option value="green-mono">Green mono</option>
          <option value="cyan-mono">Cyan mono</option>
          <option value="nixie-tube">Nixie tube</option>
        </select>
      </label>

    <button class="control-button" type="button" id="dateToggle" aria-pressed="true">
      Hide date
    </button>

    <button class="control-button" type="button" id="timeZoneToggle" aria-pressed="false">
      Show time zone
    </button>

    <details class="timezone-options" id="timeZoneOptions" hidden>
      <summary class="timezone-options-summary">TZ format</summary>

      <div class="timezone-options-panel">
        <label class="timezone-option">
          <input type="checkbox" id="timeZoneShowAbbreviation" checked>
          <span>Abbreviation</span>
        </label>

        <label class="timezone-option">
          <input type="checkbox" id="timeZoneShowName">
          <span>Name</span>
        </label>

        <label class="timezone-option">
          <input type="checkbox" id="timeZoneShowOffset">
          <span>Offset</span>
        </label>
      </div>
    </details>

    <button class="control-button text-scale-button" type="button" id="textScaleDown" aria-label="Decrease clock text size">
      -T
    </button>

    <button class="control-button text-scale-button" type="button" id="textScaleUp" aria-label="Increase clock text size">
      +T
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
        <div class="clock-timezone" id="clockTimezone" hidden>Loading local time zone...</div>
      <noscript>
        <p class="noscript-message">JavaScript is required to display your local live clock.</p>
      </noscript>
    </section>
  </main>
</body>
</html>
