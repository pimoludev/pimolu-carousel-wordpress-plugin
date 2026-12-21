<?php
/**
 * Plugin Name: Pimolu Carousel
 * Description: Eight customizable carousel blocks for the WordPress block editor, inspired by Pimolu UI.
 * Version: 1.0.0
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * Author: Pimolu
 * Author URI: https://pimolu.com/
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: pimolu-carousel
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

require_once __DIR__ . '/inc/patterns.php';

add_filter( 'block_categories_all', function ( $categories ) {
	return array_merge( $categories, array( array( 'slug' => 'pimolu-carousel', 'title' => __( 'Pimolu Carousel', 'pimolu-carousel' ) ) ) );
} );

add_action( 'init', function () {
	$url = plugin_dir_url( __FILE__ );
	wp_register_script( 'pimolu-carousel-editor', $url . 'assets/editor.js', array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n', 'wp-data' ), filemtime( __DIR__ . '/assets/editor.js' ), true );
	wp_register_script( 'pimolu-carousel-view', $url . 'assets/view.js', array( 'wp-i18n' ), filemtime( __DIR__ . '/assets/view.js' ), true );
	wp_register_style( 'pimolu-carousel-view', $url . 'assets/view.css', array(), filemtime( __DIR__ . '/assets/view.css' ) );
	wp_register_style( 'pimolu-carousel-editor', $url . 'assets/editor.css', array( 'pimolu-carousel-view' ), filemtime( __DIR__ . '/assets/editor.css' ) );
	wp_set_script_translations( 'pimolu-carousel-editor', 'pimolu-carousel' );
	wp_set_script_translations( 'pimolu-carousel-view', 'pimolu-carousel' );
	foreach ( glob( __DIR__ . '/blocks/*/block.json' ) as $metadata ) {
		register_block_type( dirname( $metadata ) );
	}
	pimolu_carousel_register_showcases();
} );

/** Embed small local theme fonts so the sandboxed editor preview uses the same typography. */
function pimolu_carousel_preview_font_css() {
	ob_start();
	wp_print_font_faces();
	$font_markup = ob_get_clean();
	preg_match( '/<style[^>]*>(.*?)<\/style>/s', $font_markup, $font_match );
	$css = wp_strip_all_tags( $font_match[1] ?? '' );
	$roots = array(
		trailingslashit( get_stylesheet_directory_uri() ) => get_stylesheet_directory(),
		trailingslashit( get_template_directory_uri() )   => get_template_directory(),
	);
	$remaining = 1024 * 1024;
	return preg_replace_callback( '/url\((["\']?)([^)"\']+)\1\)/', function ( $match ) use ( $roots, &$remaining ) {
		foreach ( $roots as $url => $dir ) {
			if ( 0 !== strpos( $match[2], $url ) ) { continue; }
			$relative = rawurldecode( strtok( substr( $match[2], strlen( $url ) ), '?' ) );
			$file = realpath( trailingslashit( $dir ) . $relative );
			$base = trailingslashit( wp_normalize_path( realpath( $dir ) ) );
			if ( ! $file || 0 !== strpos( wp_normalize_path( $file ), $base ) || ! is_file( $file ) ) { continue; }
			$ext = strtolower( pathinfo( $file, PATHINFO_EXTENSION ) );
			$size = filesize( $file );
			if ( ! in_array( $ext, array( 'woff', 'woff2' ), true ) || ! $size || $size > 256 * 1024 || $size > $remaining ) { continue; }
			$contents = file_get_contents( $file );
			if ( false === $contents ) { continue; }
			$remaining -= $size;
			return 'url("data:font/' . $ext . ';base64,' . base64_encode( $contents ) . '")';
		}
		return $match[0];
	}, $css );
}
add_action( 'enqueue_block_editor_assets', function () {
	wp_localize_script( 'pimolu-carousel-editor', 'pimoluCarouselEditorConfig', array(
		'viewScript' => plugin_dir_url( __FILE__ ) . 'assets/view.js?ver=' . filemtime( __DIR__ . '/assets/view.js' ),
		'viewStyle'  => plugin_dir_url( __FILE__ ) . 'assets/view.css?ver=' . filemtime( __DIR__ . '/assets/view.css' ),
		'blockStyle' => includes_url( 'css/dist/block-library/style.min.css' ),
		'themeStyle' => add_query_arg( 'ver', filemtime( get_stylesheet_directory() . '/style.css' ), get_stylesheet_uri() ),
		'globalCss'  => wp_get_global_stylesheet() . pimolu_carousel_preview_font_css(),
		'baseUrl'    => home_url( '/' ),
		'language'   => get_bloginfo( 'language' ),
	) );
} );