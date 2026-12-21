# Pimolu Carousel

Eight responsive, accessible, customizable carousel blocks for the WordPress block editor. Build rich galleries and content sliders with native Gutenberg blocks.

[![Release](https://img.shields.io/github/v/release/pimoludev/pimolu-carousel-wordpress-plugin?label=release)](https://github.com/pimoludev/pimolu-carousel-wordpress-plugin/releases/latest)
![WordPress 6.6+](https://img.shields.io/badge/WordPress-6.6%2B-21759b)
![PHP 7.4+](https://img.shields.io/badge/PHP-7.4%2B-777bb4)
[![GPL-2.0-or-later](https://img.shields.io/badge/license-GPL--2.0--or--later-2f855a)](LICENSE.txt)

**[Download the installable ZIP](https://github.com/pimoludev/pimolu-carousel-wordpress-plugin/releases/latest/download/pimolu-carousel.zip)** | [All releases](https://github.com/pimoludev/pimolu-carousel-wordpress-plugin/releases) | [Report an issue](https://github.com/pimoludev/pimolu-carousel-wordpress-plugin/issues) | [Pimolu](https://pimolu.com/)

![Pimolu Carousel preview](docs/carousel-layouts.jpg)

## Features

| Feature | Included |
| --- | --- |
| Eight layouts | Eight distinct carousel styles and matching showcase patterns. |
| Block editing | Interactive editor preview with dedicated slide editing and native inner blocks. |
| Navigation | Arrows, pagination, autoplay, loop, touch and keyboard controls. |
| Responsive design | Adaptive layouts, customizable card styles and reduced motion support. |
| Complete source | Human readable PHP, CSS, JavaScript and block metadata with no build step or external runtime service. |

## Requirements

| Requirement | Minimum |
| --- | --- |
| WordPress | 6.6 |
| PHP | 7.4 |
| Editor | WordPress block editor / Gutenberg |

Current source version **1.0.0**.

## Installation

1. Download the [installable ZIP](https://github.com/pimoludev/pimolu-carousel-wordpress-plugin/releases/latest/download/pimolu-carousel.zip). Upload it in Plugins → Add New Plugin → Upload Plugin.
2. Activate Pimolu Carousel.
3. Open a page or post in the block editor. Click the block inserter (+), search for **Pimolu Carousel**, and select one of the eight layouts.
4. Select **Edit slides**, replace the sample content or insert native blocks, then select **Show preview**. Use the block inspector to set navigation, autoplay, layout and variant-specific options.
5. Save or publish the page and check the frontend on desktop and mobile. You can also insert a complete showcase from the Patterns tab.

## Layouts

| Block | Behavior |
| --- | --- |
| Carousel | One visible slide with navigation controls. |
| ThumbnailCarousel | A main slide and a synchronized thumbnail strip. |
| CoverflowCarousel | A central card with perspective-rotated neighbors. |
| PeekCarousel | A centered card with partial neighbors visible. |
| StackCarousel | A deck of cards behind the active card. |
| ArcCarousel | Cards arranged in a shallow arc. |
| TiltedCarousel | Tilted cards with optional continuous scrolling. |
| MultiCarousel | Several cards per view on a responsive scrolling track. |

## Ready-to-customize patterns and styles

The block inserter includes eight optional showcase patterns under the Pimolu Carousel pattern category. Each uses native image and text blocks with locally bundled CC0 photographs, which can be replaced in the editor. Select the Editorial or Minimal block style in the block settings to change the card presentation. The default style remains available. All patterns and styles work without an external service.

## Editing

The carousel displays an interactive preview in the block editor. Select **Edit slides** to add, move, duplicate, or edit slides. Each slide can contain native WordPress blocks such as images, headings, paragraphs, galleries, columns, and buttons. Select **Show preview** to return to the interactive view. Dynamic and embedded content may require the page preview.

The parent block offers navigation and playback settings (accessible name, arrows, pagination dots, loop, autoplay, interval, and initial slide), layout settings (gap and corner radius), and variant-specific settings (responsive card counts, card width, tilt, continuous scrolling, and speed). WordPress block styles control colors, spacing, and alignment.

Navigation supports keyboard input, touch interactions, and thumbnails where applicable. Autoplay is optional and can be paused. Reduced-motion preferences are respected. Without JavaScript, the slides remain available as content.

## Privacy and security

The plugin does not collect usage data, require an account, or contact a service to run. The editor preview uses a sandbox and a script-nonce policy to allow the plugin's own preview scripts. Media and content selected by site editors may themselves contain external resources, in accordance with WordPress settings.

## Source

The PHP, JavaScript, CSS, and block JSON files included in this package are the complete, human-readable source. No build step is required. The plugin uses WordPress's own block editor and internationalization libraries. The interface defaults to English and supports gettext translation.

## License

Copyright Pimolu. GPL-2.0-or-later; see LICENSE.txt. Example photographs are CC0; see resources.txt for sources.

## Example workflow: a portfolio gallery

1. Insert **ThumbnailCarousel** in a page.
2. In Edit slides mode, add an Image block and a caption or heading to each slide.
3. Set a descriptive accessible name in the carousel inspector.
4. Enable thumbnails and arrows. Leave autoplay disabled if visitors need time to read captions.
5. Preview and publish. The main slide and thumbnail selection remain synchronized.

For a service website, pair the plugin with [Pimolu Services](https://github.com/pimoludev/pimolu-services-wordpress-theme) or [Pimolu Taste](https://github.com/pimoludev/pimolu-taste-wordpress-theme).

## Manual installation and source development

For a local WordPress development environment, clone the repository into the canonical directory:

```bash
cd /path/to/wordpress/wp-content/plugins
git clone https://github.com/pimoludev/pimolu-carousel-wordpress-plugin.git pimolu-carousel
```

Activate Pimolu Carousel from the WordPress Plugins screen. Use the ZIP from GitHub Releases for a normal installation; its root folder is already named `pimolu-carousel`.

For an existing Git installation, run the following command from the project directory to retrieve the latest source changes:

```bash
git pull --ff-only
```

The project contains the complete editable source. Run PHP lint on changed PHP files, check JavaScript syntax, and validate the changes in an actual WordPress installation. Test the editor and responsive frontend before submitting a pull request.

## Support and contributions

Open a [GitHub issue](https://github.com/pimoludev/pimolu-carousel-wordpress-plugin/issues) for reproducible bugs or feature requests. Include the WordPress and PHP versions, affected block or template, reproduction steps and screenshots where helpful. Pull requests are welcome.

## Project

Part of the [Pimolu](https://pimolu.com/) ecosystem. Explore the other WordPress projects from [pimoludev](https://github.com/pimoludev).

Licensed under GPL-2.0-or-later. See [LICENSE.txt](LICENSE.txt), [resources.txt](resources.txt) and the bundled asset licenses for details.
