(function() {
    'use strict';

    var STORAGE_TIME_MODE = 'clock.timeMode';
    var STORAGE_THEME_MODE = 'clock.themeMode';
    var STORAGE_FONT_MODE = 'clock.fontMode';
    var STORAGE_TEXT_SCALE = 'clock.textScale';
    var STORAGE_DATE_VISIBLE = 'clock.dateVisible';
    var STORAGE_TIMEZONE_VISIBLE = 'clock.timeZoneVisible';
    var STORAGE_TIMEZONE_ABBREVIATION = 'clock.timeZoneAbbreviation';
    var STORAGE_TIMEZONE_NAME = 'clock.timeZoneName';
    var STORAGE_TIMEZONE_OFFSET = 'clock.timeZoneOffset';

    var appHeader = document.getElementById('appHeader');
    var appControls = document.getElementById('appControls');
    var menuToggle = document.getElementById('menuToggle');
    var clockPanel = document.querySelector('.clock-panel');
    var clockTime = document.getElementById('clockTime');
    var clockDate = document.getElementById('clockDate');
    var clockTimezone = document.getElementById('clockTimezone');
    var dateToggle = document.getElementById('dateToggle');
    var timeZoneToggle = document.getElementById('timeZoneToggle');
    var timeZoneOptions = document.getElementById('timeZoneOptions');
    var timeZoneShowAbbreviation = document.getElementById('timeZoneShowAbbreviation');
    var timeZoneShowName = document.getElementById('timeZoneShowName');
    var timeZoneShowOffset = document.getElementById('timeZoneShowOffset');
    var textScaleDown = document.getElementById('textScaleDown');
    var textScaleUp = document.getElementById('textScaleUp');
    var timeModeToggle = document.getElementById('timeModeToggle');
    var themeSelect = document.getElementById('themeSelect');
    var fontSelect = document.getElementById('fontSelect');

    if (!appHeader ||
        !appControls ||
        !menuToggle ||
        !clockPanel ||
        !clockTime ||
        !clockDate ||
        !clockTimezone ||
        !dateToggle ||
        !timeZoneToggle ||
        !timeZoneOptions ||
        !timeZoneShowAbbreviation ||
        !timeZoneShowName ||
        !timeZoneShowOffset ||
        !textScaleDown ||
        !textScaleUp ||
        !timeModeToggle ||
        !themeSelect ||
        !fontSelect
    ) {
        return;
    }

    var timeMode = getStoredValue(STORAGE_TIME_MODE, '12');
    var themeMode = getStoredValue(STORAGE_THEME_MODE, 'dark');
    var fontMode = getStoredValue(STORAGE_FONT_MODE, 'system');
    var requestedTextScale = parseStoredTextScale(getStoredValue(STORAGE_TEXT_SCALE, '1'));
    var activeTextScale = requestedTextScale;
    var dateVisible = getStoredValue(STORAGE_DATE_VISIBLE, 'on') === 'on';
    var timeZoneVisible = getStoredValue(STORAGE_TIMEZONE_VISIBLE, 'off') === 'on';
    var timeZoneShowAbbr = getStoredValue(STORAGE_TIMEZONE_ABBREVIATION, 'on') === 'on';
    var timeZoneShowFullName = getStoredValue(STORAGE_TIMEZONE_NAME, 'off') === 'on';
    var timeZoneShowUtcOffset = getStoredValue(STORAGE_TIMEZONE_OFFSET, 'off') === 'on';
    var timeZoneRows = [];
    var tickTimer = null;

    if (timeMode !== '12' && timeMode !== '24') {
        timeMode = '12';
    }

    if (!isValidThemeMode(themeMode)) {
        themeMode = 'dark';
    }

    if (!isValidFontMode(fontMode)) {
        fontMode = 'system';
    }

    ensureTimeZoneFormatHasOneValue();
    applyThemeMode();
    applyFontMode();
    applyTextScale();
    applyDateVisibility();
    applyTimeZoneVisibility();
    applyTimeZoneFormatControls();

    function isValidThemeMode(value) {
        return value === 'dark' ||
            value === 'light' ||
            value === 'hi-contrast-dark' ||
            value === 'hi-contrast-light' ||
            value === 'amber-mono' ||
            value === 'green-mono' ||
            value === 'cyan-mono' ||
            value === 'nixie-tube';
    }

    setControlsOpen(false);
    updateTimeModeButton();
    loadTimeZoneRows();
    updateClock();

    timeModeToggle.addEventListener('click', function() {
        timeMode = timeMode === '12' ? '24' : '12';
        storeValue(STORAGE_TIME_MODE, timeMode);
        updateTimeModeButton();
        updateClock();
    });

    textScaleDown.addEventListener('click', function() {
        adjustTextScale(-0.05);
    });

    textScaleUp.addEventListener('click', function() {
        adjustTextScale(0.05);
    });

    dateToggle.addEventListener('click', function() {
        dateVisible = !dateVisible;
        storeValue(STORAGE_DATE_VISIBLE, dateVisible ? 'on' : 'off');
        applyDateVisibility();
    });

    timeZoneToggle.addEventListener('click', function() {
        timeZoneVisible = !timeZoneVisible;
        storeValue(STORAGE_TIMEZONE_VISIBLE, timeZoneVisible ? 'on' : 'off');
        applyTimeZoneVisibility();
        updateClock();
    });

    timeZoneShowAbbreviation.addEventListener('change', function() {
        timeZoneShowAbbr = timeZoneShowAbbreviation.checked;
        ensureTimeZoneFormatHasOneValue('abbr');
        storeTimeZoneFormat();
        applyTimeZoneFormatControls();
        updateClock();
    });

    timeZoneShowName.addEventListener('change', function() {
        timeZoneShowFullName = timeZoneShowName.checked;
        ensureTimeZoneFormatHasOneValue('name');
        storeTimeZoneFormat();
        applyTimeZoneFormatControls();
        updateClock();
    });

    timeZoneShowOffset.addEventListener('change', function() {
        timeZoneShowUtcOffset = timeZoneShowOffset.checked;
        ensureTimeZoneFormatHasOneValue('offset');
        storeTimeZoneFormat();
        applyTimeZoneFormatControls();
        updateClock();
    });

    themeSelect.addEventListener('change', function() {
        themeMode = themeSelect.value;

        if (!isValidThemeMode(themeMode)) {
            themeMode = 'dark';
        }

        storeValue(STORAGE_THEME_MODE, themeMode);
        applyThemeMode();
    });

    fontSelect.addEventListener('change', function() {
        fontMode = fontSelect.value;

        if (!isValidFontMode(fontMode)) {
            fontMode = 'system';
        }

        storeValue(STORAGE_FONT_MODE, fontMode);
        applyFontMode();
    });

    menuToggle.addEventListener('click', function() {
        setControlsOpen(appControls.hidden);
    });

    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) {
            updateClock();
        }
    });

    window.addEventListener('resize', function() {
        applyTextScale();
    });

    function updateClock() {
        var now = new Date();

        clockTime.textContent = formatTime(now, timeMode);
        clockDate.textContent = formatDate(now);

        if (typeof clockTimezone !== 'undefined' && clockTimezone) {
            clockTimezone.textContent = formatTimeZoneLine(now);
        }

        applyTextScale();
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

    function applyDateVisibility() {
        clockDate.hidden = !dateVisible;
        dateToggle.textContent = dateVisible ? 'Hide date' : 'Show date';
        dateToggle.setAttribute('aria-pressed', dateVisible ? 'true' : 'false');
    }

    function applyTimeZoneVisibility() {
        clockTimezone.hidden = !timeZoneVisible;
        timeZoneOptions.hidden = !timeZoneVisible;

        if (!timeZoneVisible) {
            timeZoneOptions.open = false;
        }

        timeZoneToggle.textContent = timeZoneVisible ? 'Hide time zone' : 'Show time zone';
        timeZoneToggle.setAttribute('aria-pressed', timeZoneVisible ? 'true' : 'false');
    }

    function applyTimeZoneFormatControls() {
        timeZoneShowAbbreviation.checked = timeZoneShowAbbr;
        timeZoneShowName.checked = timeZoneShowFullName;
        timeZoneShowOffset.checked = timeZoneShowUtcOffset;
    }

    function ensureTimeZoneFormatHasOneValue(lastChanged) {
        if (timeZoneShowAbbr || timeZoneShowFullName || timeZoneShowUtcOffset) {
            return;
        }

        if (lastChanged === 'abbr') {
            timeZoneShowFullName = true;
            return;
        }

        timeZoneShowAbbr = true;
    }

    function storeTimeZoneFormat() {
        storeValue(STORAGE_TIMEZONE_ABBREVIATION, timeZoneShowAbbr ? 'on' : 'off');
        storeValue(STORAGE_TIMEZONE_NAME, timeZoneShowFullName ? 'on' : 'off');
        storeValue(STORAGE_TIMEZONE_OFFSET, timeZoneShowUtcOffset ? 'on' : 'off');
    }

    function formatTimeZoneLine(date) {
        var info = getLocalTimeZoneInfo(date);
        var parts = [];

        if (timeZoneShowAbbr && info.abbreviation) {
            parts.push(info.abbreviation);
        }

        if (timeZoneShowFullName && info.name) {
            parts.push(info.name);
        }

        if (timeZoneShowUtcOffset && info.offset) {
            parts.push(info.offset);
        }

        return parts.join(' · ');
    }

    function getLocalTimeZoneInfo(date) {
        var browserShort = getBrowserTimeZoneName(date, 'short');
        var browserLong = getBrowserTimeZoneName(date, 'long');
        var offset = getUtcOffsetLabel(date);
        var matched = findTimeZoneRow(browserShort, browserLong, offset);

        return {
            abbreviation: matched && matched.abbreviation ? matched.abbreviation : browserShort,
            name: matched && matched.name ? matched.name : browserLong,
            offset: matched && matched.offsets && matched.offsets.length ? matched.offsets.join(' / ') : offset
        };
    }

    function getBrowserTimeZoneName(date, style) {
        var parts;
        var i;

        try {
            parts = new Intl.DateTimeFormat('en-US', {
                timeZoneName: style
            }).formatToParts(date);

            for (i = 0; i < parts.length; i += 1) {
                if (parts[i].type === 'timeZoneName') {
                    return parts[i].value;
                }
            }
        } catch (error) {
            return '';
        }

        return '';
    }

    function getUtcOffsetLabel(date) {
        var offsetMinutes = -date.getTimezoneOffset();
        var sign = offsetMinutes >= 0 ? '+' : '-';
        var absoluteMinutes = Math.abs(offsetMinutes);
        var hours = Math.floor(absoluteMinutes / 60);
        var minutes = absoluteMinutes % 60;

        if (minutes === 0) {
            return 'UTC ' + sign + hours;
        }

        return 'UTC ' + sign + hours + ':' + String(minutes).padStart(2, '0');
    }

    function findTimeZoneRow(browserShort, browserLong, offset) {
        var normalizedShort = normalizeTimeZoneText(browserShort);
        var normalizedLong = normalizeTimeZoneText(browserLong);
        var normalizedOffset = normalizeOffsetLabel(offset);
        var i;
        var row;

        for (i = 0; i < timeZoneRows.length; i += 1) {
            row = timeZoneRows[i];

            if (
                normalizeTimeZoneText(row.abbreviation) === normalizedShort &&
                rowOffsetsMatch(row.offsets, normalizedOffset)
            ) {
                return row;
            }
        }

        for (i = 0; i < timeZoneRows.length; i += 1) {
            row = timeZoneRows[i];

            if (
                normalizeTimeZoneText(row.name) === normalizedLong &&
                rowOffsetsMatch(row.offsets, normalizedOffset)
            ) {
                return row;
            }
        }

        for (i = 0; i < timeZoneRows.length; i += 1) {
            row = timeZoneRows[i];

            if (normalizeTimeZoneText(row.name) === normalizedLong) {
                return row;
            }
        }

        return null;
    }

    function rowOffsetsMatch(offsets, normalizedOffset) {
        var i;

        if (!Array.isArray(offsets)) {
            return false;
        }

        for (i = 0; i < offsets.length; i += 1) {
            if (normalizeOffsetLabel(offsets[i]) === normalizedOffset) {
                return true;
            }
        }

        return false;
    }

    function normalizeTimeZoneText(value) {
        return String(value || '')
            .replace(/^\uFEFF/, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    function normalizeOffsetLabel(value) {
        return String(value || '')
            .replace(/^\uFEFF/, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase()
            .replace(/^utc\s*/, '');
    }

    function loadTimeZoneRows() {
        if (!window.fetch) {
            return;
        }

        fetch('assets/data/time-zones-data.json', {
                cache: 'force-cache'
            })
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Unable to load time zone data.');
                }

                return response.json();
            })
            .then(function(rows) {
                timeZoneRows = normalizeTimeZoneRows(rows);
                updateClock();
            })
            .catch(function() {
                timeZoneRows = [];
                updateClock();
            });
    }

    function normalizeTimeZoneRows(rows) {
        var normalizedRows = [];
        var i;
        var row;
        var offsets;

        if (!Array.isArray(rows)) {
            return normalizedRows;
        }

        for (i = 0; i < rows.length; i += 1) {
            row = rows[i];

            if (!row || typeof row !== 'object') {
                continue;
            }

            offsets = Array.isArray(row.offsets) ? row.offsets : [];

            normalizedRows.push({
                abbreviation: String(row.abbreviation || '').replace(/^\uFEFF/, '').trim(),
                name: String(row.name || '').trim(),
                location: String(row.location || '').trim(),
                offsets: offsets.map(function(offset) {
                    return String(offset || '').trim();
                }).filter(Boolean)
            });
        }

        return normalizedRows;
    }

    function updateTimeModeButton() {
        var nextMode = timeMode === '12' ? '24-hour' : '12-hour';

        timeModeToggle.textContent = nextMode;
        timeModeToggle.setAttribute('aria-pressed', timeMode === '24' ? 'true' : 'false');
        timeModeToggle.setAttribute('aria-label', 'Switch to ' + nextMode + ' time');
    }

    function parseStoredTextScale(value) {
        var parsed = Number(value);

        if (!Number.isFinite(parsed)) {
            return 1;
        }

        return clampTextScale(parsed);
    }

    function clampTextScale(value) {
        return Math.min(Math.max(value, 0.7), 1.5);
    }

    function adjustTextScale(delta) {
        requestedTextScale = clampTextScale(Number((requestedTextScale + delta).toFixed(2)));
        storeValue(STORAGE_TEXT_SCALE, String(requestedTextScale));
        applyTextScale();
    }

    function applyTextScale() {
        activeTextScale = requestedTextScale;
        document.documentElement.style.setProperty('--clock-text-scale', String(activeTextScale));

        fitTextScaleToViewport();
        updateTextScaleButtons();
    }

    function fitTextScaleToViewport() {
        var rect;
        var widthLimit;
        var heightLimit;
        var nextScale;
        var i;

        if (!clockPanel) {
            return;
        }

        widthLimit = window.innerWidth * 0.94;
        heightLimit = window.innerHeight * 0.72;

        for (i = 0; i < 20; i += 1) {
            rect = clockPanel.getBoundingClientRect();

            if (rect.width <= widthLimit && rect.height <= heightLimit) {
                break;
            }

            nextScale = Math.max(0.7, activeTextScale - 0.025);

            if (nextScale === activeTextScale) {
                break;
            }

            activeTextScale = Number(nextScale.toFixed(3));
            document.documentElement.style.setProperty('--clock-text-scale', String(activeTextScale));
        }
    }

    function updateTextScaleButtons() {
        textScaleDown.disabled = requestedTextScale <= 0.7;
        textScaleUp.disabled = requestedTextScale >= 1.25;
    }

    function applyThemeMode() {
        document.body.classList.toggle('theme-dark', themeMode === 'dark');
        document.body.classList.toggle('theme-light', themeMode === 'light');
        document.body.classList.toggle('theme-hi-contrast-dark', themeMode === 'hi-contrast-dark');
        document.body.classList.toggle('theme-hi-contrast-light', themeMode === 'hi-contrast-light');
        document.body.classList.toggle('theme-amber-mono', themeMode === 'amber-mono');
        document.body.classList.toggle('theme-green-mono', themeMode === 'green-mono');
        document.body.classList.toggle('theme-cyan-mono', themeMode === 'cyan-mono');
        document.body.classList.toggle('theme-nixie-tube', themeMode === 'nixie-tube');

        themeSelect.value = themeMode;
    }

    function applyFontMode() {
        document.body.classList.toggle('font-courier-prime', fontMode === 'courier-prime');
        document.body.classList.toggle('font-archivo', fontMode === 'archivo');
        document.body.classList.toggle('font-sixtyfour', fontMode === 'sixtyfour');
        document.body.classList.toggle('font-vt323', fontMode === 'vt323');
        document.body.classList.toggle('font-workbench', fontMode === 'workbench');
        document.body.classList.toggle('font-major-mono', fontMode === 'major-mono');
        document.body.classList.toggle('font-libertinus-mono', fontMode === 'libertinus-mono');
        document.body.classList.toggle('font-lekton-bold', fontMode === 'lekton-bold');
        document.body.classList.toggle('font-cutive-mono', fontMode === 'cutive-mono');

        fontSelect.value = fontMode;
        fontSelect.setAttribute('data-selected-font', fontMode);
    }

    function isValidFontMode(value) {
        return value === 'system' ||
            value === 'courier-prime' ||
            value === 'archivo' ||
            value === 'sixtyfour' ||
            value === 'vt323' ||
            value === 'workbench' ||
            value === 'major-mono' ||
            value === 'libertinus-mono' ||
            value === 'lekton-bold' ||
            value === 'cutive-mono';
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
