<?php
/**
 * Header catalogue menu built from product categories
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'wp_footer', 'kwins_catalog_menu_print', 5 );

function kwins_catalog_menu_print() {
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'parent'     => 0,
			'hide_empty' => false,
			'exclude'    => array( (int) get_option( 'default_product_cat' ), (int) get_term_by( 'slug', 'lavochki', 'product_cat' )->term_id ),
			'orderby'    => 'menu_order',
		)
	);

	if ( ! $terms || is_wp_error( $terms ) ) {
		return;
	}

	echo '<div class="kwins-cat-menu" id="kwins-cat-menu" aria-hidden="true"><div class="kwins-cat-menu__panel" role="menu" aria-label="Catalogue">';
	echo '<a class="kwins-cat-menu__all" href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '" role="menuitem">Full catalogue</a>';

	foreach ( $terms as $term ) {
		$thumb = (int) get_term_meta( $term->term_id, 'thumbnail_id', true );

		echo '<a class="kwins-cat-menu__item" href="' . esc_url( get_term_link( $term ) ) . '" role="menuitem">';
		echo '<span class="kwins-cat-menu__thumb">' . ( $thumb ? wp_get_attachment_image( $thumb, 'thumbnail', false, array( 'alt' => $term->name ) ) : '' ) . '</span>';
		echo '<span class="kwins-cat-menu__name">' . esc_html( $term->name ) . '</span>';
		echo '</a>';
	}

	echo '</div></div>';
}
