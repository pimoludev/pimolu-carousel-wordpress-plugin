<?php
/**
 * Optional, editable carousel patterns with locally bundled CC0 photography.
 *
 * @package PimoluCarousel
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Register the eight showcase patterns and two optional block styles. */
function pimolu_carousel_register_showcases() {
	register_block_pattern_category(
		'pimolu-carousel',
		array( 'label' => __( 'Pimolu Carousel', 'pimolu-carousel' ) )
	);

	$photos = array(
		'ceramics' => array(
			'title'   => __( 'The art of ceramics', 'pimolu-carousel' ),
			'caption' => __( 'Natural textures and everyday objects, thoughtfully crafted.', 'pimolu-carousel' ),
			'alt'     => __( 'Handcrafted ceramics arranged on shelves', 'pimolu-carousel' ),
		),
		'table' => array(
			'title'   => __( 'Gather around the table', 'pimolu-carousel' ),
			'caption' => __( 'Details that make a special occasion feel personal.', 'pimolu-carousel' ),
			'alt'     => __( 'A wedding table decorated with flowers and glasses', 'pimolu-carousel' ),
		),
		'flowers' => array(
			'title'   => __( 'In full bloom', 'pimolu-carousel' ),
			'caption' => __( 'Seasonal colors, delicate shapes, and fresh inspiration.', 'pimolu-carousel' ),
			'alt'     => __( 'A colorful bouquet of flowers', 'pimolu-carousel' ),
		),
		'studio' => array(
			'title'   => __( 'Behind the lens', 'pimolu-carousel' ),
			'caption' => __( 'A creative space where the next story takes shape.', 'pimolu-carousel' ),
			'alt'     => __( 'Camera and lighting in a photography studio', 'pimolu-carousel' ),
		),
		'collaboration' => array(
			'title'   => __( 'Ideas in the making', 'pimolu-carousel' ),
			'caption' => __( 'A shared vision, brought to life one detail at a time.', 'pimolu-carousel' ),
			'alt'     => __( 'Creative professionals reviewing images and ideas together', 'pimolu-carousel' ),
		),
	);

	$layouts = array(
		'carousel' => array(
			'title'       => __( 'Editorial slideshow', 'pimolu-carousel' ),
			'description' => __( 'A large photograph with a short supporting story on each slide.', 'pimolu-carousel' ),
			'images'      => array( 'collaboration', 'ceramics', 'table' ),
			'style'       => 'editorial',
			'feature'     => true,
			'captions'    => true,
		),
		'thumbnail-carousel' => array(
			'title'       => __( 'Thumbnail portfolio', 'pimolu-carousel' ),
			'description' => __( 'A large project gallery with synchronized image thumbnails.', 'pimolu-carousel' ),
			'images'      => array( 'ceramics', 'flowers', 'table', 'studio', 'collaboration' ),
			'style'       => 'minimal',
			'feature'     => true,
			'captions'    => false,
		),
		'coverflow-carousel' => array(
			'title'       => __( 'Coverflow collection', 'pimolu-carousel' ),
			'description' => __( 'A centered collection of photographs with perspective-rotated neighbors.', 'pimolu-carousel' ),
			'images'      => array( 'table', 'ceramics', 'studio', 'flowers', 'collaboration' ),
			'style'       => 'editorial',
			'feature'     => false,
			'captions'    => false,
		),
		'peek-carousel' => array(
			'title'       => __( 'Peek project gallery', 'pimolu-carousel' ),
			'description' => __( 'A focused card with a preview of the neighboring projects.', 'pimolu-carousel' ),
			'images'      => array( 'flowers', 'table', 'ceramics', 'studio', 'collaboration' ),
			'style'       => 'editorial',
			'feature'     => true,
			'captions'    => true,
		),
		'stack-carousel' => array(
			'title'       => __( 'Stacked moodboard', 'pimolu-carousel' ),
			'description' => __( 'A layered deck for a curated collection of images and ideas.', 'pimolu-carousel' ),
			'images'      => array( 'ceramics', 'flowers', 'table', 'studio', 'collaboration' ),
			'style'       => 'editorial',
			'feature'     => false,
			'captions'    => false,
		),
		'arc-carousel' => array(
			'title'       => __( 'Arc photo showcase', 'pimolu-carousel' ),
			'description' => __( 'A fan of photographs arranged around the active image.', 'pimolu-carousel' ),
			'images'      => array( 'flowers', 'ceramics', 'table', 'studio', 'collaboration' ),
			'style'       => 'editorial',
			'feature'     => false,
			'captions'    => false,
		),
		'tilted-carousel' => array(
			'title'       => __( 'Tilted inspiration gallery', 'pimolu-carousel' ),
			'description' => __( 'A lively row of gently tilted photo cards.', 'pimolu-carousel' ),
			'images'      => array( 'studio', 'flowers', 'ceramics', 'table', 'collaboration' ),
			'style'       => 'editorial',
			'feature'     => false,
			'captions'    => false,
		),
		'multi-carousel' => array(
			'title'       => __( 'Multi-card project collection', 'pimolu-carousel' ),
			'description' => __( 'A responsive collection of project cards with more than one visible at a time.', 'pimolu-carousel' ),
			'images'      => array( 'collaboration', 'ceramics', 'table', 'flowers', 'studio' ),
			'style'       => 'minimal',
			'feature'     => false,
			'captions'    => true,
		),
	);

	foreach ( $layouts as $variant => $layout ) {
		$block_type = 'pimolu-carousel/' . $variant;
		register_block_style( $block_type, array(
			'name'  => 'pimolu-carousel-editorial',
			'label' => __( 'Editorial', 'pimolu-carousel' ),
		) );
		register_block_style( $block_type, array(
			'name'  => 'pimolu-carousel-minimal',
			'label' => __( 'Minimal', 'pimolu-carousel' ),
		) );
		register_block_pattern(
			'pimolu-carousel/' . $variant . '-showcase',
			array(
				'title'         => $layout['title'],
				'description'   => $layout['description'],
				'categories'    => array( 'pimolu-carousel' ),
				'blockTypes'    => array( $block_type ),
				'viewportWidth' => 960,
				'content'       => pimolu_carousel_showcase_markup( $variant, $layout, $photos ),
			)
		);
	}
}

/** Build the same saved block markup as the editor, using native image and text blocks. */
function pimolu_carousel_showcase_markup( $variant, $layout, $photos ) {
	$settings = array(
		'autoplay'     => false,
		'interval'     => 5000,
		'loop'         => true,
		'arrows'       => true,
		'dots'         => true,
		'label'        => $layout['title'],
		'startIndex'   => 0,
		'desktopCount' => 3,
		'tabletCount'  => 2,
		'mobileCount'  => 1,
		'gap'          => 18,
		'radius'       => 16,
		'peekWidth'    => 76,
		'tilt'         => 4,
		'continuous'   => false,
		'speed'        => 40,
	);
	$classes = 'is-style-pimolu-carousel-' . $layout['style'] . ' mc-showcase';
	if ( $layout['feature'] ) {
		$classes .= ' mc-showcase-feature';
	}

	$block_name = 'pimolu-carousel/' . $variant;
	$wrapper_classes = 'wp-block-pimolu-carousel-' . $variant . ' mc-carousel mc-' . $variant . ' ' . $classes;
	$content = '<!-- wp:' . $block_name . ' ' . serialize_block_attributes( array( 'label' => $layout['title'], 'className' => $classes ) ) . ' -->';
	$content .= '<div class="' . esc_attr( $wrapper_classes ) . '" data-pimolu-variant="' . esc_attr( $variant ) . '" data-pimolu-settings="' . esc_attr( wp_json_encode( $settings, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) ) . '"><div class="mc-viewport">';

	$plugin_file = dirname( __DIR__ ) . '/pimolu-carousel.php';
	foreach ( $layout['images'] as $image ) {
		$photo = $photos[ $image ];
		$url = plugins_url( 'assets/images/' . $image . '.webp', $plugin_file );
		$content .= '<!-- wp:pimolu-carousel/slide ' . serialize_block_attributes( array( 'label' => $photo['title'] ) ) . ' -->';
		$content .= '<div class="wp-block-pimolu-carousel-slide mc-slide" data-pimolu-label="' . esc_attr( $photo['title'] ) . '">';
		$content .= '<!-- wp:image {"sizeSlug":"full","className":"mc-showcase-image"} -->';
		$content .= '<figure class="wp-block-image size-full mc-showcase-image"><img src="' . esc_url( $url ) . '" alt="' . esc_attr( $photo['alt'] ) . '"/></figure><!-- /wp:image -->';
		$content .= '<!-- wp:heading {"level":3,"className":"mc-showcase-title"} --><h3 class="wp-block-heading mc-showcase-title">' . esc_html( $photo['title'] ) . '</h3><!-- /wp:heading -->';
		if ( $layout['captions'] ) {
			$content .= '<!-- wp:paragraph {"className":"mc-showcase-caption"} --><p class="mc-showcase-caption">' . esc_html( $photo['caption'] ) . '</p><!-- /wp:paragraph -->';
		}
		$content .= '</div><!-- /wp:pimolu-carousel/slide -->';
	}
	$content .= '</div></div><!-- /wp:' . $block_name . ' -->';
	return $content;
}
