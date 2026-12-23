<?php
/**
 * Typo-tolerant product search with a cached index
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'wp_enqueue_scripts', 'kwins_search_assets', 20 );
add_action( 'wp_ajax_kwins_search_index', 'kwins_search_index_ajax' );
add_action( 'wp_ajax_nopriv_kwins_search_index', 'kwins_search_index_ajax' );
add_action( 'woocommerce_update_product', 'kwins_search_index_flush' );
add_action( 'woocommerce_new_product', 'kwins_search_index_flush' );
add_action( 'deleted_post', 'kwins_search_index_flush' );
add_action( 'pre_get_posts', 'kwins_search_products_only' );
add_filter( 'posts_search', 'kwins_search_disable_sql', 10, 2 );
add_filter( 'woocommerce_redirect_single_search_result', '__return_false' );

function kwins_search_assets() {
	wp_enqueue_script( 'kwins-fuse', 'https://cdn.jsdelivr.net/npm/fuse.js@7.1.0/dist/fuse.min.js', array(), '7.1.0', true );

	if ( isset( wp_scripts()->registered['kwinsjs'] ) && ! in_array( 'kwins-fuse', wp_scripts()->registered['kwinsjs']->deps, true ) ) {
		wp_scripts()->registered['kwinsjs']->deps[] = 'kwins-fuse';
	}

	$data = array(
		'ajax'   => admin_url( 'admin-ajax.php' ),
		'nonce'  => wp_create_nonce( 'kwins_search' ),
		'search' => home_url( '/' ),
	);

	wp_add_inline_script( 'kwinsjs', 'window.kwinsSearch = ' . wp_json_encode( $data ) . ';', 'before' );
}

function kwins_search_index_flush() {
	delete_transient( 'kwins_product_search_index' );
}

function kwins_search_index() {
	$cached = get_transient( 'kwins_product_search_index' );

	if ( is_array( $cached ) ) {
		return $cached;
	}

	$items = array();

	foreach ( wc_get_products( array( 'status' => 'publish', 'limit' => -1, 'orderby' => 'title', 'order' => 'ASC' ) ) as $product ) {
		if ( 'hidden' === $product->get_catalog_visibility() ) {
			continue;
		}

		$items[] = array(
			'id'    => $product->get_id(),
			'name'  => $product->get_name(),
			'sku'   => (string) $product->get_sku(),
			'price' => kwins_product_price_text( $product ),
			'url'   => get_permalink( $product->get_id() ),
			'image' => (string) wp_get_attachment_image_url( $product->get_image_id(), 'thumbnail' ),
		);
	}

	set_transient( 'kwins_product_search_index', $items, HOUR_IN_SECONDS );

	return $items;
}

function kwins_search_index_ajax() {
	check_ajax_referer( 'kwins_search', 'nonce' );
	wp_send_json_success( kwins_search_index() );
}

function kwins_search_token_score( $token, $haystack, $words ) {
	if ( false !== mb_strpos( $haystack, $token ) ) {
		return 100;
	}

	$best = 0;

	foreach ( $words as $word ) {
		similar_text( $token, $word, $percent );
		$best = max( $best, $percent );

		if ( mb_strlen( $token ) <= 12 && mb_strlen( $word ) <= 16 ) {
			$distance = levenshtein( $token, $word );

			if ( $distance <= 2 ) {
				$best = max( $best, 85 - $distance * 10 );
			}
		}
	}

	return $best >= 70 ? $best : 0;
}

function kwins_search_match_ids( $query ) {
	$tokens = array_filter(
		preg_split( '/\s+/u', mb_strtolower( trim( (string) $query ) ), -1, PREG_SPLIT_NO_EMPTY ),
		function ( $token ) {
			return mb_strlen( $token ) >= 2;
		}
	);
	$scored = array();

	if ( ! $tokens ) {
		return array();
	}

	foreach ( kwins_search_index() as $item ) {
		$haystack = mb_strtolower( $item['name'] . ' ' . $item['sku'] );
		$words    = preg_split( '/\s+/u', str_replace( array( '-', '_', '/', '"', '«', '»' ), ' ', $haystack ), -1, PREG_SPLIT_NO_EMPTY );
		$score    = 0;

		foreach ( $tokens as $token ) {
			$token_score = kwins_search_token_score( $token, $haystack, $words );

			if ( ! $token_score ) {
				continue 2;
			}

			$score += $token_score;
		}

		$scored[ (int) $item['id'] ] = $score;
	}

	arsort( $scored, SORT_NUMERIC );

	return array_keys( $scored );
}

function kwins_search_products_only( $query ) {
	if ( is_admin() || ! $query->is_main_query() || ! $query->is_search() ) {
		return;
	}

	$ids = kwins_search_match_ids( $query->get( 's' ) );

	$query->set( 'post_type', 'product' );
	$query->set( 'kwins_search', 1 );
	$query->set( 'post__in', $ids ? $ids : array( 0 ) );
	$query->set( 'orderby', 'post__in' );
}

function kwins_search_disable_sql( $search, $query ) {
	return $query->get( 'kwins_search' ) ? '' : $search;
}
