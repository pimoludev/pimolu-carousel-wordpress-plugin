(function (wp) {
    'use strict';
    const { registerBlockType } = wp.blocks;
    const { __, sprintf } = wp.i18n;
    const {
        createElement: el,
        Fragment,
        useState,
        useMemo,
        useEffect,
        useRef,
    } = wp.element;
    const {
        InnerBlocks,
        InspectorControls,
        useBlockProps,
        useInnerBlocksProps,
    } = wp.blockEditor;
    const { PanelBody, ToggleControl, RangeControl, TextControl, Button } =
        wp.components;
    const variants = {
        carousel: [
            'Carousel',
            __('A scrolling gallery with one visible slide.', 'pimolu-carousel'),
        ],
        'thumbnail-carousel': [
            'ThumbnailCarousel',
            __('A main slide with a synchronized thumbnail strip.', 'pimolu-carousel'),
        ],
        'coverflow-carousel': [
            'CoverflowCarousel',
            __('A central card with neighboring cards rotated in perspective.', 'pimolu-carousel'),
        ],
        'peek-carousel': [
            'PeekCarousel',
            __('A centered card with a preview of its neighbors.', 'pimolu-carousel'),
        ],
        'stack-carousel': [
            'StackCarousel',
            __('Cards stacked behind the active card.', 'pimolu-carousel'),
        ],
        'arc-carousel': ['ArcCarousel', __('Cards arranged in a shallow arc.', 'pimolu-carousel')],
        'tilted-carousel': [
            'TiltedCarousel',
            __('A horizontal row of slightly tilted cards.', 'pimolu-carousel'),
        ],
        'multi-carousel': [
            'MultiCarousel',
            __('Several cards per view on a horizontal scrolling track.', 'pimolu-carousel'),
        ],
    };
    const defaults = {
        autoplay: false,
        interval: 5000,
        loop: true,
        arrows: true,
        dots: true,
        label: 'Carousel',
        startIndex: 0,
        desktopCount: 3,
        tabletCount: 2,
        mobileCount: 1,
        gap: 18,
        radius: 16,
        peekWidth: 76,
        tilt: 4,
        continuous: false,
        speed: 40,
    };
    const settings = Object.fromEntries(
        Object.entries(defaults).map(([name, value]) => [
            name,
            { type: typeof value, default: value },
        ]),
    );
    function makeSettings(attributes) {
        return Object.fromEntries(
            Object.keys(defaults).map((key) => [
                key,
                attributes[key] ?? defaults[key],
            ]),
        );
    }
    const escapeAttribute = (value) =>
        String(value)
            .replaceAll('&', '&amp;')
            .replaceAll('"', '&quot;')
            .replaceAll('<', '&lt;');

    function CarouselPreview({ variant, title, attributes, slides, clientId }) {
        const frame = useRef(null);
        const [height, setHeight] = useState(420);
        const doc = useMemo(() => {
            const config = window.pimoluCarouselEditorConfig;
            const block = wp.blocks.createBlock(
                `pimolu-carousel/${variant}`,
                attributes,
                slides,
            );
            const tokens = JSON.stringify(clientId);
            const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
                byte.toString(16).padStart(2, '0')
            ).join('');
            const policy = `script-src 'nonce-${nonce}'; object-src 'none'; frame-src 'none'; form-action 'none'`;
            return `<!doctype html><html lang="${escapeAttribute(config.language)}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="${escapeAttribute(config.baseUrl)}"><link rel="stylesheet" href="${escapeAttribute(config.blockStyle)}"><link rel="stylesheet" href="${escapeAttribute(config.themeStyle)}"><link rel="stylesheet" href="${escapeAttribute(config.viewStyle)}"><style>${String(config.globalCss || '').replace(/<\/style/gi, '<\\/style')}html,body{margin:0;padding:0;min-height:0!important;overflow:hidden}body{padding:8px;box-sizing:border-box}.mc-carousel{margin:0!important;max-width:100%!important;width:100%!important}</style></head><body>${wp.blocks.serialize(block)}<script nonce="${nonce}" src="${escapeAttribute(config.viewScript)}"></script><script nonce="${nonce}">(function(){const root=document.querySelector('.mc-carousel');if(!root)return;const send=()=>parent.postMessage({type:'pimolu-carousel-preview-height',id:${tokens},height:Math.ceil(root.getBoundingClientRect().height+16)},'*');new ResizeObserver(send).observe(root);window.addEventListener('load',send);document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()});document.addEventListener('submit',e=>e.preventDefault());send();})();</script></body></html>`;
        }, [variant, attributes, slides, clientId]);
        useEffect(() => {
            const element = frame.current;
            if (!element) return;
            const ownerWindow = element.ownerDocument.defaultView;
            const receive = (event) => {
                if (
                    event.source !== element.contentWindow ||
                    event.data?.type !== 'pimolu-carousel-preview-height' ||
                    event.data.id !== clientId
                )
                    return;
                if (Number.isFinite(event.data.height))
                    setHeight(Math.max(100, Math.min(5000, event.data.height)));
            };
            ownerWindow.addEventListener('message', receive);
            return () => ownerWindow.removeEventListener('message', receive);
        }, [clientId]);
        return el('iframe', {
            ref: frame,
            className: 'mc-editor-preview',
            title: sprintf(__('Interactive preview – %s', 'pimolu-carousel'), title),
            sandbox: 'allow-scripts',
            srcDoc: doc,
            style: { height: `${height}px` },
        });
    }
    function slideTemplate() {
        return [1, 2, 3].map((i) => [
            'pimolu-carousel/slide',
            { label: sprintf(__('Slide %d', 'pimolu-carousel'), i) },
            [
                ['core/image', {}],
                ['core/heading', { level: 3, content: sprintf(__('Slide %d', 'pimolu-carousel'), i) }],
                [
                    'core/paragraph',
                    {
                        content:
                            __('Add your content, images, or a button.', 'pimolu-carousel'),
                    },
                ],
            ],
        ]);
    }
    // The previous default label was French. Keep existing saved blocks valid.
    const legacySettings = {
        ...settings,
        label: { type: 'string', default: 'Carrousel' },
    };
    const carouselSupports = {
        html: false,
        align: ['wide', 'full'],
        color: { background: true, text: true },
        spacing: { padding: true, margin: true },
    };
    function saveCarousel(variant, attributes) {
        return el(
            'div',
            useBlockProps.save({
                className: `mc-carousel mc-${variant}`,
                'data-pimolu-variant': variant,
                'data-pimolu-settings': JSON.stringify(makeSettings(attributes)),
            }),
            el('div', { className: 'mc-viewport' }, el(InnerBlocks.Content)),
        );
    }

    const parents = Object.keys(variants).map(
        (name) => `pimolu-carousel/${name}`,
    );
    registerBlockType('pimolu-carousel/slide', {
        apiVersion: 3,
        title: __('Slide', 'pimolu-carousel'),
        category: 'pimolu-carousel',
        icon: 'format-image',
        parent: parents,
        attributes: { label: { type: 'string', default: '' } },
        supports: {
            html: false,
            reusable: false,
            color: { background: true, text: true },
            spacing: { padding: true },
        },
        edit({ attributes, setAttributes }) {
            const props = useBlockProps({ className: 'mc-slide' });
            return el(
                Fragment,
                {},
                el(
                    InspectorControls,
                    {},
                    el(
                        PanelBody,
                        { title: __('Slide', 'pimolu-carousel') },
                        el(TextControl, {
                            label: __('Slide name', 'pimolu-carousel'),
                            value: attributes.label,
                            onChange: (label) => setAttributes({ label }),
                        }),
                    ),
                ),
                el(
                    'div',
                    props,
                    el(InnerBlocks, {
                        template: [
                            [
                                'core/heading',
                                { level: 3, content: __('Your heading', 'pimolu-carousel') },
                            ],
                            ['core/paragraph', { content: __('Your content.', 'pimolu-carousel') }],
                        ],
                        templateLock: false,
                    }),
                ),
            );
        },
        save({ attributes }) {
            return el(
                'div',
                useBlockProps.save({
                    className: 'mc-slide',
                    'data-pimolu-label': attributes.label || undefined,
                }),
                el(InnerBlocks.Content),
            );
        },
    });
    Object.entries(variants).forEach(([variant, [title, description]]) => {
        registerBlockType(`pimolu-carousel/${variant}`, {
            apiVersion: 3,
            title,
            description,
            category: 'pimolu-carousel',
            icon: 'images-alt2',
            attributes: settings,
            supports: carouselSupports,
            deprecated: [{
                attributes: legacySettings,
                supports: carouselSupports,
                save: ({ attributes }) => saveCarousel(variant, attributes),
                migrate: (attributes, innerBlocks) => [
                    {
                        ...attributes,
                        label: attributes.label === 'Carrousel'
                            ? defaults.label
                            : attributes.label,
                    },
                    innerBlocks,
                ],
            }],
            edit({ attributes, setAttributes, clientId }) {
                const [editing, setEditing] = useState(false);
                const { slides, innerSelected } = wp.data.useSelect(
                    (select) => {
                        const editor = select('core/block-editor');
                        return {
                            slides: editor.getBlocks(clientId),
                            innerSelected: editor.hasSelectedInnerBlock(
                                clientId,
                                true,
                            ),
                        };
                    },
                    [clientId],
                );
                useEffect(() => {
                    if (innerSelected) setEditing(true);
                }, [innerSelected]);
                const showPreview = () => {
                    wp.data.dispatch('core/block-editor').selectBlock(clientId);
                    setEditing(false);
                };
                const props = useBlockProps({
                    className: 'mc-carousel mc-editor',
                    'data-variant': variant,
                });
                const inner = useInnerBlocksProps(
                    { className: 'mc-editor-slides' },
                    {
                        allowedBlocks: ['pimolu-carousel/slide'],
                        template: slideTemplate(),
                        templateLock: false,
                        renderAppender: InnerBlocks.ButtonBlockAppender,
                    },
                );
                const toggle = (key, label) =>
                    el(ToggleControl, {
                        label,
                        checked: attributes[key],
                        onChange: (value) => setAttributes({ [key]: value }),
                    });
                const range = (key, label, min, max, step = 1) =>
                    el(RangeControl, {
                        label,
                        value: attributes[key],
                        min,
                        max,
                        step,
                        onChange: (value) =>
                            setAttributes({ [key]: value ?? defaults[key] }),
                    });
                const multiple = ['multi-carousel', 'tilted-carousel'].includes(
                    variant,
                );
                return el(
                    Fragment,
                    {},
                    el(
                        InspectorControls,
                        {},
                        el(
                            PanelBody,
                            {
                                title: __('Navigation and playback', 'pimolu-carousel'),
                                initialOpen: true,
                            },
                            el(TextControl, {
                                label: __('Accessible name', 'pimolu-carousel'),
                                value: attributes.label,
                                onChange: (label) => setAttributes({ label }),
                            }),
                            toggle('arrows', __('Arrows', 'pimolu-carousel')),
                            toggle('dots', __('Pagination dots', 'pimolu-carousel')),
                            toggle('loop', __('Loop', 'pimolu-carousel')),
                            toggle('autoplay', __('Autoplay', 'pimolu-carousel')),
                            attributes.autoplay &&
                                range(
                                    'interval',
                                    __('Interval (ms)', 'pimolu-carousel'),
                                    1000,
                                    12000,
                                    500,
                                ),
                            range(
                                'startIndex',
                                __('Initial slide (index)', 'pimolu-carousel'),
                                0,
                                50,
                            ),
                            variant === 'tilted-carousel' &&
                                toggle('continuous', __('Continuous scrolling', 'pimolu-carousel')),
                            variant === 'tilted-carousel' &&
                                attributes.continuous &&
                                range('speed', __('Speed (px/s)', 'pimolu-carousel'), 10, 150, 5),
                        ),
                        el(
                            PanelBody,
                            { title: __('Layout', 'pimolu-carousel'), initialOpen: true },
                            range('gap', __('Gap (px)', 'pimolu-carousel'), 0, 60),
                            range('radius', __('Corner radius (px)', 'pimolu-carousel'), 0, 40),
                            multiple &&
                                range(
                                    'desktopCount',
                                    __('Cards on desktop', 'pimolu-carousel'),
                                    1,
                                    5,
                                ),
                            multiple &&
                                range(
                                    'tabletCount',
                                    __('Cards on tablet', 'pimolu-carousel'),
                                    1,
                                    4,
                                ),
                            multiple &&
                                range('mobileCount', __('Cards on mobile', 'pimolu-carousel'), 1, 2),
                            variant === 'peek-carousel' &&
                                range(
                                    'peekWidth',
                                    __('Card width (%)', 'pimolu-carousel'),
                                    55,
                                    90,
                                ),
                            variant === 'tilted-carousel' &&
                                range('tilt', __('Tilt (°)', 'pimolu-carousel'), 0, 12),
                        ),
                    ),
                    el(
                        'div',
                        props,
                        el(
                            'div',
                            { className: 'mc-editor-toolbar' },
                            el('span', { className: 'mc-editor-label' }, title),
                            el(
                                Button,
                                {
                                    variant: 'secondary',
                                    onClick: editing
                                        ? showPreview
                                        : () => setEditing(true),
                                },
                                editing
                                    ? __('Show preview', 'pimolu-carousel')
                                    : __('Edit slides', 'pimolu-carousel'),
                            ),
                        ),
                        el('div', { hidden: !editing }, el('div', inner)),
                        !editing &&
                            slides.length > 0 &&
                            el(CarouselPreview, {
                                variant,
                                title,
                                attributes,
                                slides,
                                clientId,
                            }),
                    ),
                );
            },
            save({ attributes }) {
                return saveCarousel(variant, attributes);
            },
        });
    });
})(window.wp);
