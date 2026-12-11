<?php
/**
 * Plugin Name: MONARK IT - Landing application mobile
 * Description: Affiche la landing page "application mobile" à l'identique via le shortcode [monarkit_mobile_landing] (et la page de confirmation via [monarkit_mobile_merci]). À placer dans un widget Shortcode Elementor, page en modèle Canvas.
 * Version: 1.14
 */
if (!defined('ABSPATH')) exit;
require_once plugin_dir_path(__FILE__) . 'lead-handler.php';

function monarkit_ml_render($file, $with_js, $legal = false) {
    $dir = plugin_dir_path(__FILE__);
    $url = plugin_dir_url(__FILE__);
    $html = file_get_contents($dir . $file);
    $html = str_replace(array('"assets/', "'assets/"), array('"' . $url . 'assets/', "'" . $url . 'assets/'), $html);
    $html = str_replace('href="index.html"', 'href="#"', $html);
    if ($legal) {
        $home = monarkit_ml_opt('landing_url');
        $html = str_replace(array('{{HOME}}', '{{PRIV}}', '{{MENT}}'), array(esc_url($home), esc_url(home_url('/politique-de-confidentialite/')), esc_url(home_url('/mentions-legales/'))), $html);
    }
    $v = '1.14';
    $out  = "<script>document.documentElement.classList.add('js')</script>\n";
    foreach (array(400, 600, 700) as $w) {
        $out .= '<link rel="preload" href="' . esc_url($url . "assets/fonts/poppins-$w.woff2") . '" as="font" type="font/woff2" crossorigin>' . "\n";
    }
    $out .= '<link rel="stylesheet" href="' . esc_url($url . 'styles.css?ver=' . $v) . '">' . "\n";
    $out .= $html . "\n";
    $cfg = array('formEndpoint' => esc_url_raw(rest_url('monarkit/v1/lead')), 'gtmId' => '', 'thankYouUrl' => monarkit_ml_opt('thanks_url'));
    $out .= '<script>window.MIT_CONFIG=' . wp_json_encode($cfg) . ';</script>' . "\n";
    if ($with_js) {
        $out .= '<script src="' . esc_url($url . 'script.js?ver=' . $v) . '" defer></script>' . "\n";
        $out .= '<script src="' . esc_url($url . 'assets/js/gsap.min.js') . '" defer></script>' . "\n";
        $out .= '<script src="' . esc_url($url . 'assets/js/ScrollTrigger.min.js') . '" defer></script>' . "\n";
        $out .= '<script src="' . esc_url($url . 'motion.js?ver=' . $v) . '" defer></script>' . "\n";
    }
    return $out;
}
add_shortcode('monarkit_mobile_landing', function () { return monarkit_ml_render('page-index.html', true); });
add_shortcode('monarkit_mobile_confidentialite', function () { return monarkit_ml_render('page-confidentialite.html', false, true); });
add_shortcode('monarkit_mobile_mentions', function () { return monarkit_ml_render('page-mentions-legales.html', false, true); });
add_shortcode('monarkit_mobile_merci', function () { return monarkit_ml_render('page-merci.html', false); });
