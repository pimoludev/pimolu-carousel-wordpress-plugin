(function () {
    'use strict';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
    const __ = window.wp?.i18n?.__ || ((text) => text);
    function button(label, content, className) {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = className;
        node.setAttribute('aria-label', label);
        node.textContent = content;
        return node;
    }
    function setup(root) {
        if (root.classList.contains('mc-ready')) return;
        const viewport = root.querySelector(':scope > .mc-viewport');
        if (!viewport) return;
        const slides = Array.from(viewport.children).filter((el) =>
            el.classList.contains('mc-slide'),
        );
        if (!slides.length) return;
        let options;
        try {
            options = JSON.parse(root.dataset.pimoluSettings || '{}');
        } catch {
            options = {};
        }
        const variant = root.dataset.pimoluVariant;
        const layered = [
            'coverflow-carousel',
            'stack-carousel',
            'arc-carousel',
        ].includes(variant);
        const multiple = ['multi-carousel', 'tilted-carousel'].includes(
            variant,
        );
        const continuous =
            variant === 'tilted-carousel' && options.continuous === true;
        const number = (key, fallback, min, max) =>
            clamp(
                Number.isFinite(options[key]) ? options[key] : fallback,
                min,
                max,
            );
        const interval = number('interval', 5000, 1000, 12000);
        const looping = options.loop !== false;
        let index = 0,
            visible = 1,
            maxIndex = slides.length - 1,
            paused = false,
            hovered = false,
            focused = false,
            withinView = true,
            timer,
            scrollTimer,
            targetIndex = null,
            targetDeadline = 0,
            previousTime = 0,
            lastPaint = 0;
        root.classList.add('mc-ready');
        if (layered) root.classList.add('mc-layered');
        root.style.setProperty('--mc-gap', `${number('gap', 18, 0, 60)}px`);
        root.style.setProperty(
            '--mc-radius',
            `${number('radius', 16, 0, 40)}px`,
        );
        root.style.setProperty(
            '--mc-peek',
            `${number('peekWidth', 76, 55, 90)}%`,
        );
        root.style.setProperty('--mc-tilt', `${number('tilt', 4, 0, 12)}deg`);
        root.setAttribute('role', 'region');
        root.setAttribute('aria-roledescription', __('carousel', 'pimolu-carousel'));
        root.setAttribute(
            'aria-label',
            options.label || __('Carousel', 'pimolu-carousel'),
        );
        viewport.setAttribute('tabindex', '0');
        viewport.setAttribute('aria-label', __('Slides', 'pimolu-carousel'));
        const status = document.createElement('span');
        status.className = 'mc-status';
        status.setAttribute('aria-live', 'polite');
        root.append(status);
        const controls = document.createElement('div');
        controls.className = 'mc-controls';
        const prev = button(__('Previous slide', 'pimolu-carousel'), '←', 'mc-control');
        const next = button(__('Next slide', 'pimolu-carousel'), '→', 'mc-control');
        const dots = document.createElement('div');
        dots.className = 'mc-dots';
        const play = button(
            __('Pause playback', 'pimolu-carousel'),
            'Ⅱ',
            'mc-control mc-play',
        );
        if (options.arrows !== false) controls.append(prev);
        if (options.dots !== false) controls.append(dots);
        if (options.arrows !== false) controls.append(next);
        if (options.autoplay || continuous) controls.append(play);
        if (controls.children.length && slides.length > 1)
            root.append(controls);
        const thumbs = document.createElement('div');
        thumbs.className = 'mc-thumbnails';
        thumbs.setAttribute('role', 'group');
        thumbs.setAttribute('aria-label', __('Thumbnails', 'pimolu-carousel'));
        const labels = slides.map(
            (slide, i) =>
                slide.dataset.pimoluLabel ||
                `${__('Slide', 'pimolu-carousel')} ${i + 1}`,
        );
        const thumbButtons = [];
        slides.forEach((slide, i) => {
            slide.setAttribute('role', 'group');
            slide.setAttribute(
                'aria-roledescription',
                __('slide', 'pimolu-carousel'),
            );
            slide.setAttribute(
                'aria-label',
                `${labels[i]} (${i + 1}/${slides.length})`,
            );
            slide.style.setProperty('--mc-sign', i % 2 ? '-1' : '1');
            if (variant === 'thumbnail-carousel') {
                const t = button(labels[i], String(i + 1), 'mc-thumb');
                const img = slide.querySelector('img');
                if (img) {
                    const picture = document.createElement('img');
                    picture.alt = '';
                    picture.src = img.currentSrc || img.src;
                    t.replaceChildren(picture);
                }
                t.addEventListener('click', () => go(i, true));
                thumbs.append(t);
                thumbButtons.push(t);
            }
        });
        if (thumbButtons.length > 1) root.append(thumbs);
        function count() {
            if (!multiple) return 1;
            const width = root.clientWidth;
            return Math.min(
                slides.length,
                Math.round(
                    width < 560
                        ? number('mobileCount', 1, 1, 2)
                        : width < 900
                          ? number('tabletCount', 2, 1, 4)
                          : number('desktopCount', 3, 1, 5),
                ),
            );
        }
        function rebuildDots() {
            dots.replaceChildren();
            if (options.dots === false) return;
            for (let i = 0; i <= maxIndex; i++) {
                const dot = button(
                    `${__('Go to slide', 'pimolu-carousel')} ${i + 1}`,
                    '',
                    'mc-dot',
                );
                dot.addEventListener('click', () => go(i, true));
                dots.append(dot);
            }
        }
        function paint(manual = false) {
            slides.forEach((slide, i) => {
                let offset = i - index;
                if (layered && looping) {
                    const n = slides.length;
                    if (offset > n / 2) offset -= n;
                    if (offset < -n / 2) offset += n;
                }
                const distance = Math.abs(offset);
                const sign = Math.sign(offset);
                let shown = i >= index && i < index + visible;
                slide.dataset.active = String(i === index);
                if (layered) {
                    shown = i === index;
                    let x = 0,
                        y = 0,
                        rotation = 0,
                        yaw = 0,
                        scale = 1,
                        opacity = 1,
                        limit = 2;
                    if (variant === 'coverflow-carousel') {
                        x = offset * 42;
                        y = distance * 5;
                        yaw = -sign * 34;
                        scale = 1 - distance * 0.13;
                        opacity = 1;
                    }
                    if (variant === 'stack-carousel') {
                        x = offset * 10;
                        y = distance * 13;
                        rotation = offset * 2;
                        scale = 1 - distance * 0.075;
                        opacity = 1;
                    }
                    if (variant === 'arc-carousel') {
                        x = offset * 56;
                        y = distance * 22;
                        rotation = offset * 10;
                        scale = 1 - distance * 0.09;
                        opacity = 1;
                    }
                    slide.style.setProperty('--mc-x', `${x}%`);
                    slide.style.setProperty('--mc-y', `${y}px`);
                    slide.style.setProperty('--mc-rotation', `${rotation}deg`);
                    slide.style.setProperty('--mc-yaw', `${yaw}deg`);
                    slide.style.setProperty(
                        '--mc-scale',
                        String(Math.max(0.5, scale)),
                    );
                    slide.style.setProperty(
                        '--mc-opacity',
                        String(distance > limit ? 0 : opacity),
                    );
                    slide.style.setProperty(
                        '--mc-brightness',
                        String(
                            distance === 0 ? 1 : distance === 1 ? 0.92 : 0.84,
                        ),
                    );
                    slide.style.setProperty(
                        '--mc-visibility',
                        distance > limit ? 'hidden' : 'visible',
                    );
                    slide.style.setProperty('--mc-z', String(10 - distance));
                }
                slide.inert = !shown;
                slide.setAttribute('aria-hidden', String(!shown));
            });
            prev.disabled = maxIndex === 0 || (!looping && index === 0);
            next.disabled = maxIndex === 0 || (!looping && index === maxIndex);
            Array.from(dots.children).forEach((dot, i) =>
                dot.setAttribute('aria-current', String(i === index)),
            );
            thumbButtons.forEach((thumb, i) =>
                thumb.setAttribute('aria-current', String(i === index)),
            );
            if (manual)
                status.textContent = `${labels[index]} – ${index + 1}/${slides.length}`;
        }
        function position(i, behavior) {
            if (layered) return;
            const slide = slides[i];
            const r = slide.getBoundingClientRect(),
                v = viewport.getBoundingClientRect();
            const current = viewport.scrollLeft;
            const rtl = getComputedStyle(viewport).direction === 'rtl';
            const centered = variant === 'peek-carousel';
            const delta = centered
                ? r.left + r.width / 2 - (v.left + v.width / 2)
                : rtl
                  ? r.right - v.right
                  : r.left - v.left;
            viewport.scrollTo({ left: current + delta, behavior });
        }
        function go(target, manual = false, instant = false) {
            if (maxIndex < 0) return;
            index = looping
                ? ((target % (maxIndex + 1)) + (maxIndex + 1)) % (maxIndex + 1)
                : clamp(target, 0, maxIndex);
            paint(manual);
            if (!layered) {
                targetIndex = index;
                targetDeadline = performance.now() + 950;
            }
            position(index, instant || reduced.matches ? 'instant' : 'smooth');
            if (manual) {
                clearTimeout(timer);
                schedule();
            }
        }
        function nearest() {
            const v = viewport.getBoundingClientRect();
            const rtl = getComputedStyle(viewport).direction === 'rtl';
            const centered = variant === 'peek-carousel';
            let best = 0,
                dist = Infinity;
            slides.slice(0, maxIndex + 1).forEach((s, i) => {
                const r = s.getBoundingClientRect();
                const d = Math.abs(
                    centered
                        ? r.left + r.width / 2 - v.left - v.width / 2
                        : rtl
                          ? r.right - v.right
                          : r.left - v.left,
                );
                if (d < dist) {
                    dist = d;
                    best = i;
                }
            });
            return best;
        }
        function resize() {
            const old = maxIndex;
            visible = count();
            maxIndex = Math.max(0, slides.length - visible);
            root.style.setProperty('--mc-count', String(visible));
            if (old !== maxIndex || !dots.children.length) rebuildDots();
            index = clamp(index, 0, maxIndex);
            paint();
            position(index, 'instant');
        }
        function canPlay() {
            return (
                !paused &&
                !hovered &&
                !focused &&
                withinView &&
                !document.hidden &&
                !reduced.matches &&
                maxIndex > 0
            );
        }
        function schedule() {
            clearTimeout(timer);
            if (options.autoplay && !continuous && canPlay())
                timer = setTimeout(() => {
                    if (!looping && index === maxIndex) {
                        paused = true;
                        updatePlay();
                        return;
                    }
                    go(index + 1);
                    schedule();
                }, interval);
        }
        function updatePlay() {
            const off = paused || reduced.matches;
            play.textContent = off ? '▶' : 'Ⅱ';
            play.setAttribute(
                'aria-label',
                off
                    ? __('Resume playback', 'pimolu-carousel')
                    : __('Pause playback', 'pimolu-carousel'),
            );
            play.disabled = reduced.matches;
            root.classList.toggle('mc-continuous', continuous && !off);
        }
        function frame(time) {
            if (!continuous) return;
            if (canPlay()) {
                const elapsed = previousTime
                    ? Math.min(time - previousTime, 60)
                    : 0;
                const rtl = getComputedStyle(viewport).direction === 'rtl';
                const end = viewport.scrollWidth - viewport.clientWidth;
                const progress = Math.abs(viewport.scrollLeft);
                if (progress >= end - 1) {
                    if (looping) viewport.scrollLeft = 0;
                    else {
                        paused = true;
                        updatePlay();
                    }
                } else
                    viewport.scrollLeft +=
                        ((elapsed * number('speed', 40, 10, 150)) / 1000) *
                        (rtl ? -1 : 1);
            }
            if (time - lastPaint > 100 && canPlay()) {
                const found = nearest();
                if (found !== index) {
                    index = found;
                    paint();
                }
                lastPaint = time;
            }
            previousTime = time;
            requestAnimationFrame(frame);
        }
        prev.addEventListener('click', () => go(index - 1, true));
        next.addEventListener('click', () => go(index + 1, true));
        play.addEventListener('click', () => {
            paused = !paused;
            if (!paused) {
                focused = false;
            }
            updatePlay();
            schedule();
        });
        viewport.addEventListener('keydown', (e) => {
            if (e.target !== viewport) return;
            const rtl = getComputedStyle(viewport).direction === 'rtl';
            const targets = {
                ArrowLeft: index + (rtl ? 1 : -1),
                ArrowRight: index + (rtl ? -1 : 1),
                Home: 0,
                End: maxIndex,
            };
            if (e.key in targets) {
                e.preventDefault();
                go(targets[e.key], true);
            }
        });
        if (!layered)
            viewport.addEventListener(
                'scroll',
                () => {
                    clearTimeout(scrollTimer);
                    scrollTimer = setTimeout(
                        () => {
                            const found = nearest();
                            if (
                                targetIndex !== null &&
                                found !== targetIndex &&
                                performance.now() < targetDeadline
                            )
                                return;
                            targetIndex = null;
                            index = found;
                            paint();
                        },
                        continuous ? 50 : 120,
                    );
                },
                { passive: true },
            );
        viewport.addEventListener('pointerdown', () => {
            targetIndex = null;
        });
        viewport.addEventListener(
            'wheel',
            () => {
                targetIndex = null;
            },
            { passive: true },
        );
        if (layered) {
            let start;
            viewport.addEventListener('pointerdown', (e) => {
                if (e.pointerType === 'touch' || e.button === 0)
                    start = { x: e.clientX, y: e.clientY };
            });
            viewport.addEventListener('pointerup', (e) => {
                if (!start) return;
                const dx = e.clientX - start.x,
                    dy = e.clientY - start.y;
                start = null;
                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
                    go(index + (dx < 0 ? 1 : -1), true);
            });
            viewport.addEventListener('pointercancel', () => {
                start = null;
            });
        }
        root.addEventListener('mouseenter', () => {
            hovered = true;
            schedule();
        });
        root.addEventListener('mouseleave', () => {
            hovered = false;
            schedule();
        });
        root.addEventListener('focusin', () => {
            focused = true;
            schedule();
        });
        root.addEventListener('focusout', (e) => {
            if (!root.contains(e.relatedTarget)) {
                focused = false;
                schedule();
            }
        });
        document.addEventListener('visibilitychange', schedule);
        reduced.addEventListener('change', () => {
            updatePlay();
            schedule();
        });
        if ('IntersectionObserver' in window)
            new IntersectionObserver((entries) => {
                withinView = entries[0].isIntersecting;
                schedule();
            }).observe(root);
        resize();
        rebuildDots();
        go(
            clamp(Math.round(number('startIndex', 0, 0, 999)), 0, maxIndex),
            false,
            true,
        );
        updatePlay();
        schedule();
        if (continuous) requestAnimationFrame(frame);
        if ('ResizeObserver' in window)
            new ResizeObserver(resize).observe(root);
        else window.addEventListener('resize', resize);
    }
    function init() {
        document
            .querySelectorAll('.mc-carousel[data-pimolu-variant]')
            .forEach(setup);
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', init);
    else init();
})();
