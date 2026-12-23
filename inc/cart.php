<?php
/**
 * Cart page: totals, discount, quantity, clearing
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_filter( 'body_class', 'kwins_cart_body_class' );
add_action( 'wp_enqueue_scripts', 'kwins_cart_data', 20 );
add_action( 'wp_ajax_kwins_cart_update', 'kwins_cart_update' );
add_action( 'wp_ajax_nopriv_kwins_cart_update', 'kwins_cart_update' );
add_action( 'wp_ajax_kwins_cart_clear', 'kwins_cart_clear' );
add_action( 'wp_ajax_nopriv_kwins_cart_clear', 'kwins_cart_clear' );

function kwins_money( $amount ) {
	return html_entity_decode( wp_strip_all_tags( wc_price( $amount ) ), ENT_QUOTES, 'UTF-8' );
}

function kwins_cart_totals() {
	$total    = 0;
	$discount = 0;

	if ( function_exists( 'WC' ) && WC()->cart ) {
		foreach ( WC()->cart->get_cart() as $item ) {
			$price   = (float) $item['data']->get_price();
			$regular = (float) $item['data']->get_regular_price();
			$total  += $price * $item['quantity'];

			if ( $regular > $price ) {
				$discount += ( $regular - $price ) * $item['quantity'];
			}
		}
	}

	return array(
		'count'    => function_exists( 'WC' ) && WC()->cart ? WC()->cart->get_cart_contents_count() : 0,
		'sum'      => kwins_money( $total + $discount ),
		'discount' => kwins_money( $discount ),
		'total'    => kwins_money( $total ),
		'amount'   => $total,
	);
}

function kwins_cart_body_class( $classes ) {
	if ( is_page( 'korzina' ) && function_exists( 'WC' ) && WC()->cart && WC()->cart->is_empty() ) {
		$classes[] = 'kwins-cart-is-empty';
	}

	return $classes;
}

function kwins_cart_update() {
	check_ajax_referer( 'kwins_cart', 'nonce' );

	$key  = isset( $_POST['key'] ) ? sanitize_text_field( wp_unslash( $_POST['key'] ) ) : '';
	$qty  = isset( $_POST['qty'] ) ? max( 0, (int) $_POST['qty'] ) : 0;
	$item = WC()->cart->get_cart_item( $key );

	if ( $item ) {
		if ( $qty ) {
			WC()->cart->set_quantity( $key, $qty );
		} else {
			WC()->cart->remove_cart_item( $key );
		}
	}

	$item = WC()->cart->get_cart_item( $key );

	wp_send_json_success(
		array_merge(
			kwins_cart_totals(),
			array(
				'qty'  => $item ? (int) $item['quantity'] : 0,
				'line' => $item ? kwins_money( $item['data']->get_price() * $item['quantity'] ) : '',
			)
		)
	);
}

function kwins_cart_clear() {
	check_ajax_referer( 'kwins_cart', 'nonce' );
	WC()->cart->empty_cart();
	wp_send_json_success( kwins_cart_totals() );
}

function kwins_cart_data() {
	$data = array(
		'ajax'  => admin_url( 'admin-ajax.php' ),
		'nonce' => wp_create_nonce( 'kwins_cart' ),
	);

	wp_add_inline_script( 'kwinsjs', 'window.kwinsCart = ' . wp_json_encode( $data ) . ';', 'before' );
}
