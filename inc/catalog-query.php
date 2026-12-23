<?php
/**
 * Catalogue: the shop archive as an editable page
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'pre_get_posts', 'kwins_catalog_shop_page', 99 );

function kwins_catalog_shop_page( $query ) {
	if ( is_admin() || ! $query->is_main_query() || ! function_exists( 'wc_get_page_id' ) ) {
		return;
	}

	$shop_id = (int) wc_get_page_id( 'shop' );

	if ( $shop_id <= 0 || ! $query->is_post_type_archive( 'product' ) || $query->is_tax() || $query->is_search() ) {
		return;
	}

	$query->set( 'post_type', 'page' );
	$query->set( 'page_id', $shop_id );
	$query->set( 'posts_per_page', 1 );
	$query->is_post_type_archive = false;
	$query->is_archive           = false;
	$query->is_page              = true;
	$query->is_singular          = true;
	$query->is_home              = false;
}

// Sorting, price range and category for the catalogue query
function kwins_catalog_loop_query( $query ) {
	$orderby = isset( $_GET['orderby'] ) ? sanitize_key( wp_unslash( $_GET['orderby'] ) ) : get_option( 'woocommerce_default_catalog_orderby' );
	$meta    = array_filter( (array) $query->get( 'meta_query' ) );

	foreach ( array( 'min_price' => '>=', 'max_price' => '<=' ) as $param => $compare ) {
		if ( isset( $_GET[ $param ] ) && '' !== $_GET[ $param ] ) {
			$meta[] = array(
				'key'     => '_price',
				'value'   => absint( $_GET[ $param ] ),
				'compare' => $compare,
				'type'    => 'NUMERIC',
			);
		}
	}

	$term = get_queried_object();

	if ( $term instanceof WP_Term ) {
		$tax   = (array) $query->get( 'tax_query' );
		$tax[] = array(
			'taxonomy'         => 'product_cat',
			'field'            => 'term_id',
			'terms'            => (int) $term->term_id,
			'include_children' => false,
		);
		$query->set( 'product_cat', '' );
		$query->set( 'tax_query', $tax );
	}

	$query->set( 'meta_query', $meta );
	$query->set( 'meta_key', '_price' );

	if ( 'price' === $orderby || 'price-desc' === $orderby ) {
		$query->set(
			'orderby',
			array(
				'meta_value_num' => 'price' === $orderby ? 'ASC' : 'DESC',
				'date'           => 'DESC',
			)
		);
		return;
	}

	$query->set(
		'orderby',
		array(
			'menu_order'     => 'ASC',
			'meta_value_num' => 'DESC',
			'date'           => 'DESC',
		)
	);
}
