<?php
/**
 * Product page: default variation, variation data for the front end, AJAX cart
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'wp_enqueue_scripts', 'kwins_product_data', 20 );
add_action( 'wp_ajax_kwins_cart_set', 'kwins_cart_set' );
add_action( 'wp_ajax_nopriv_kwins_cart_set', 'kwins_cart_set' );

function kwins_product_default_variation( $product ) {
	if ( ! $product || ! $product->is_type( 'variable' ) ) {
		return null;
	}

	$variations = $product->get_available_variations( 'objects' );

	if ( ! $variations ) {
		return null;
	}

	$first    = array();
	$defaults = $product->get_default_attributes();

	foreach ( $product->get_variation_attributes() as $name => $options ) {
		$slugs = taxonomy_exists( $name ) ? wc_get_product_terms( $product->get_id(), $name, array( 'fields' => 'slugs' ) ) : $options;
		$slugs = array_values( array_intersect( $slugs, $options ) );
		$key   = sanitize_title( $name );

		if ( isset( $defaults[ $key ] ) && in_array( $defaults[ $key ], $slugs, true ) ) {
			$first[ 'attribute_' . $key ] = $defaults[ $key ];
		} else {
			$first[ 'attribute_' . $key ] = $slugs ? $slugs[0] : '';
		}
	}

	foreach ( $variations as $variation ) {
		$match = true;

		foreach ( $variation->get_variation_attributes() as $key => $value ) {
			if ( '' !== $value && ( $first[ $key ] ?? '' ) !== $value ) {
				$match = false;
				break;
			}
		}

		if ( $match ) {
			return $variation;
		}
	}

	return $variations[0];
}

function kwins_product_price_text( $product ) {
	if ( ! $product || '' === $product->get_price() ) {
		return '';
	}

	if ( 0.0 === (float) $product->get_price() ) {
		return 'Price on request';
	}

	return html_entity_decode( wp_strip_all_tags( wc_price( $product->get_price() ) ), ENT_QUOTES, 'UTF-8' ) . '/pc';
}

function kwins_cart_qty( $product_id, $variation_id = 0 ) {
	if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
		return 0;
	}

	foreach ( WC()->cart->get_cart() as $item ) {
		if ( (int) $item['product_id'] === (int) $product_id && (int) $item['variation_id'] === (int) $variation_id ) {
			return (int) $item['quantity'];
		}
	}

	return 0;
}

function kwins_product_data() {
	if ( ! is_product() ) {
		return;
	}

	$product = wc_get_product( get_queried_object_id() );

	if ( ! $product ) {
		return;
	}

	$data = array(
		'ajax'       => admin_url( 'admin-ajax.php' ),
		'nonce'      => wp_create_nonce( 'kwins_cart' ),
		'id'         => $product->get_id(),
		'sku'        => $product->get_sku(),
		'qty'        => kwins_cart_qty( $product->get_id() ),
		'variations' => array(),
	);

	if ( $product->is_type( 'variable' ) ) {
		foreach ( $product->get_available_variations( 'objects' ) as $variation ) {
			$data['variations'][] = array(
				'id'         => $variation->get_id(),
				'attributes' => $variation->get_variation_attributes(),
				'price'      => kwins_product_price_text( $variation ),
				'sku'        => $variation->get_sku() ? $variation->get_sku() : $product->get_sku(),
				'qty'        => kwins_cart_qty( $product->get_id(), $variation->get_id() ),
			);
		}
	}

	wp_add_inline_script( 'kwinsjs', 'window.kwinsProduct = ' . wp_json_encode( $data ) . ';', 'before' );
}

function kwins_cart_set() {
	check_ajax_referer( 'kwins_cart', 'nonce' );

	$product_id   = isset( $_POST['product'] ) ? absint( $_POST['product'] ) : 0;
	$variation_id = isset( $_POST['variation'] ) ? absint( $_POST['variation'] ) : 0;
	$qty          = isset( $_POST['qty'] ) ? max( 0, (int) $_POST['qty'] ) : 0;
	$key          = '';

	foreach ( WC()->cart->get_cart() as $cart_key => $item ) {
		if ( (int) $item['product_id'] === $product_id && (int) $item['variation_id'] === $variation_id ) {
			$key = $cart_key;
		}
	}

	if ( $key ) {
		if ( $qty ) {
			WC()->cart->set_quantity( $key, $qty );
		} else {
			WC()->cart->remove_cart_item( $key );
		}
	} elseif ( $qty ) {
		$variation  = $variation_id ? wc_get_product( $variation_id ) : null;
		$attributes = $variation ? $variation->get_variation_attributes() : array();

		foreach ( $attributes as $key => $value ) {
			$name = substr( $key, 10 );

			if ( '' === $value && taxonomy_exists( $name ) ) {
				$slugs = wc_get_product_terms( $product_id, $name, array( 'fields' => 'slugs' ) );

				if ( 1 === count( $slugs ) ) {
					$attributes[ $key ] = $slugs[0];
				}
			}
		}

		WC()->cart->add_to_cart( $product_id, $qty, $variation_id, $attributes );
	}

	wp_send_json_success(
		array(
			'qty'   => kwins_cart_qty( $product_id, $variation_id ),
			'count' => WC()->cart->get_cart_contents_count(),
		)
	);
}
