<?php
/**
 * Réception du formulaire de devis :
 *  1) e-mail de notification à l'équipe MONARK IT (Reply-To = le client) ;
 *  2) e-mail de confirmation au client.
 * Réglages : Réglages > Landing mobile MONARK IT.
 */
if (!defined('ABSPATH')) exit;

function monarkit_ml_opt($key) {
    $defaults = array(
        'to'        => 'contact@monarkit.net',
        'cc'        => '',
        'from_name' => 'MONARK IT',
        'from_mail' => '',                       // vide = adresse d'envoi par défaut de WordPress
        'reply_to'  => 'contact@monarkit.net',   // adresse qui reçoit les réponses du client
        'subject'   => 'Nouvelle demande de devis : {type_projet}, {nom}',
        'confirm_subject' => 'MONARK IT : nous avons bien reçu votre demande',
        'landing_url' => '',
        'thanks_url' => '',                      // vide = message de remerciement sur la page
    );
    $saved = get_option('monarkit_ml_settings', array());
    if (is_array($saved) && isset($saved[$key]) && $saved[$key] !== '') return $saved[$key];
    if ($key === 'landing_url') return home_url('/');
    return isset($defaults[$key]) ? $defaults[$key] : '';
}

/* ---------- Réglages ---------- */
add_action('admin_menu', function () {
    add_options_page('Landing mobile MONARK IT', 'Landing mobile MONARK IT', 'manage_options', 'monarkit-ml', 'monarkit_ml_settings_page');
});
add_action('admin_init', function () {
    register_setting('monarkit_ml', 'monarkit_ml_settings', array('sanitize_callback' => function ($in) {
        $out = array();
        foreach (array('to', 'cc', 'from_name', 'from_mail', 'reply_to', 'subject', 'confirm_subject') as $k) {
            $out[$k] = isset($in[$k]) ? sanitize_text_field($in[$k]) : '';
        }
        $out['landing_url'] = isset($in['landing_url']) ? esc_url_raw($in['landing_url']) : '';
        $out['thanks_url'] = isset($in['thanks_url']) ? esc_url_raw($in['thanks_url']) : '';
        return $out;
    }));
});
function monarkit_ml_settings_page() {
    $f = array(
        'to' => array('Destinataire(s) des demandes', 'Un ou plusieurs e-mails séparés par une virgule.'),
        'cc' => array('Copie (CC)', 'Optionnel.'),
        'from_name' => array('Nom de l\'expéditeur', 'Affiché dans l\'e-mail de confirmation.'),
        'from_mail' => array('E-mail de l\'expéditeur', 'Vide = adresse d\'envoi par défaut de WordPress. Idéalement une adresse du domaine monarkit.net.'),
        'reply_to' => array('E-mail de réponse', 'Le client qui répond à la confirmation écrit à cette adresse.'),
        'subject' => array('Objet de l\'e-mail reçu par l\'équipe', 'Variables : {nom} {type_projet} {email}'),
        'confirm_subject' => array('Objet de l\'e-mail de confirmation', ''),
        'landing_url' => array('Adresse de la landing page', 'Utilisée par les liens « Retour à la page » des pages légales. Vide = page d\'accueil du site.'),
        'thanks_url' => array('Page de remerciement (URL)', 'Vide = un message de remerciement s\'affiche sous le formulaire.'),
    );
    echo '<div class="wrap"><h1>Landing mobile MONARK IT</h1><form method="post" action="options.php">';
    settings_fields('monarkit_ml');
    echo '<table class="form-table">';
    foreach ($f as $k => $meta) {
        printf('<tr><th><label for="ml_%1$s">%2$s</label></th><td><input class="regular-text" id="ml_%1$s" name="monarkit_ml_settings[%1$s]" value="%3$s"><p class="description">%4$s</p></td></tr>',
            esc_attr($k), esc_html($meta[0]), esc_attr(monarkit_ml_opt($k)), esc_html($meta[1]));
    }
    echo '</table>';
    submit_button();
    echo '</form></div>';
}

/* ---------- Point d'entrée du formulaire ---------- */
add_action('rest_api_init', function () {
    register_rest_route('monarkit/v1', '/lead', array(
        'methods' => 'POST',
        'callback' => 'monarkit_ml_handle_lead',
        'permission_callback' => '__return_true',
    ));
});

function monarkit_ml_clean($v, $max = 600) {
    $v = is_string($v) ? wp_unslash($v) : '';
    $v = sanitize_textarea_field($v);
    return mb_substr($v, 0, $max);
}
function monarkit_ml_err($msg, $code) {
    return new WP_REST_Response(array('ok' => false, 'error' => $msg), $code);
}

function monarkit_ml_handle_lead(WP_REST_Request $req) {
    $p = $req->get_params();

    // Champ piège rempli par un robot : on répond OK sans rien envoyer.
    if (!empty($p['website_url'])) return new WP_REST_Response(array('ok' => true), 200);

    // Limite : 5 envois / 10 min par adresse IP.
    $ip  = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : 'x';
    $key = 'monarkit_ml_rl_' . md5($ip);
    $n   = (int) get_transient($key);
    if ($n >= 5) return monarkit_ml_err('Trop de demandes, réessayez dans quelques minutes.', 429);
    set_transient($key, $n + 1, 10 * MINUTE_IN_SECONDS);

    $d = array(
        'nom'         => monarkit_ml_clean(isset($p['nom']) ? $p['nom'] : '', 120),
        'telephone'   => monarkit_ml_clean(isset($p['telephone']) ? $p['telephone'] : '', 40),
        'email'       => sanitize_email(isset($p['email']) ? wp_unslash($p['email']) : ''),
        'type_projet' => monarkit_ml_clean(isset($p['type_projet']) ? $p['type_projet'] : '', 120),
        'besoin'      => monarkit_ml_clean(isset($p['besoin']) ? $p['besoin'] : '', 1500),
    );
    $d['nom'] = str_replace(array("\r", "\n"), ' ', $d['nom']);
    if ($d['nom'] === '' || $d['telephone'] === '' || !is_email($d['email']) || $d['type_projet'] === '' || $d['besoin'] === '') {
        return monarkit_ml_err('Champs manquants ou invalides.', 400);
    }
    $extra = array(
        'Type d\'e-mail' => monarkit_ml_clean(isset($p['email_type']) ? $p['email_type'] : '', 40),
        'Page'           => monarkit_ml_clean(isset($p['page']) ? $p['page'] : '', 300),
    );
    foreach (array('gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content') as $k) {
        if (!empty($p[$k])) $extra[$k] = monarkit_ml_clean($p[$k], 200);
    }

    $from_mail = monarkit_ml_opt('from_mail');
    $from_name = str_replace(array("\r", "\n", '"', '<', '>'), '', monarkit_ml_opt('from_name'));
    $reply_to  = sanitize_email(monarkit_ml_opt('reply_to'));
    $base = array('Content-Type: text/html; charset=UTF-8');
    if (is_email($from_mail)) $base[] = 'From: ' . $from_name . ' <' . $from_mail . '>';

    /* 1) Notification à l'équipe */
    $rows = array(
        'Nom complet' => $d['nom'], 'Téléphone' => $d['telephone'], 'E-mail' => $d['email'],
        'Type de projet' => $d['type_projet'], 'Besoin' => $d['besoin'],
    );
    $tr = function ($rows) {
        $h = '';
        foreach ($rows as $k => $v) {
            if ($v === '') continue;
            $h .= '<tr><td style="padding:8px 12px;border-bottom:1px solid #eef0f3;color:#6b7280;width:150px;vertical-align:top">' . esc_html($k) . '</td><td style="padding:8px 12px;border-bottom:1px solid #eef0f3;color:#101828">' . nl2br(esc_html($v)) . '</td></tr>';
        }
        return $h;
    };
    $admin_body = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px"><h2 style="color:#022134;margin:0 0 12px">Nouvelle demande de devis</h2><table style="border-collapse:collapse;width:100%;max-width:640px">'
        . $tr($rows) . '</table><p style="color:#6b7280;font-size:12px;margin-top:16px">Suivi</p><table style="border-collapse:collapse;width:100%;max-width:640px">' . $tr($extra) . '</table></div>';

    $subject = str_replace(
        array('{nom}', '{type_projet}', '{email}'),
        array($d['nom'], $d['type_projet'], $d['email']),
        monarkit_ml_opt('subject')
    );
    $subject = str_replace(array("\r", "\n"), ' ', $subject);

    $to = array_filter(array_map('trim', explode(',', monarkit_ml_opt('to'))), 'is_email');
    $h = $base;
    $h[] = 'Reply-To: ' . $d['nom'] . ' <' . $d['email'] . '>';
    foreach (array_filter(array_map('trim', explode(',', monarkit_ml_opt('cc'))), 'is_email') as $cc) $h[] = 'Cc: ' . $cc;
    $sent = !empty($to) && wp_mail($to, $subject, $admin_body, $h);
    if (!$sent) {
        error_log('[monarkit-ml] échec envoi notification : ' . wp_json_encode($d));
        return monarkit_ml_err('Envoi impossible pour le moment.', 500);
    }

    /* 2) Confirmation au client (un échec ici ne bloque pas la demande) */
    $logo = plugin_dir_url(__FILE__) . 'assets/img/logo-monarkit-couleur.png';
    $conf = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1f2937;max-width:600px;margin:0 auto">'
        . '<p style="margin:0 0 20px"><img src="' . esc_url($logo) . '" alt="MONARK IT" height="40" style="height:40px"></p>'
        . '<p>Bonjour ' . esc_html($d['nom']) . ',</p>'
        . '<p>Merci pour votre demande : nous l\'avons bien reçue. Un expert MONARK IT vous répond <strong>sous 2 heures ouvrées</strong>, sans engagement.</p>'
        . '<p style="margin:20px 0 6px;color:#6b7280;font-size:13px">Récapitulatif de votre demande</p>'
        . '<table style="border-collapse:collapse;width:100%;background:#f7f9fb;border-radius:8px">' . $tr(array('Type de projet' => $d['type_projet'], 'Votre besoin' => $d['besoin'], 'Téléphone' => $d['telephone'])) . '</table>'
        . '<p style="margin-top:20px">Une urgence ? Appelez-nous ou écrivez-nous sur WhatsApp au <a href="https://wa.me/212666778023" style="color:#0b72b5">+212 666 778 023</a>.</p>'
        . '<p style="margin-top:24px">À très vite,<br><strong>L\'équipe MONARK IT</strong><br><span style="color:#6b7280;font-size:13px">Marrakech · Doha · monarkit.net</span></p></div>';
    $h2 = $base;
    if (is_email($reply_to)) $h2[] = 'Reply-To: ' . $from_name . ' <' . $reply_to . '>';
    wp_mail($d['email'], monarkit_ml_opt('confirm_subject'), $conf, $h2);

    return new WP_REST_Response(array('ok' => true), 200);
}
