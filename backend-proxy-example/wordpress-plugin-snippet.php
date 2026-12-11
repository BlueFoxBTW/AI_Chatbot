<?php
/**
 * WordPress REST API Integration Snippet for NovaBot (OpenAI Proxy)
 * Store define('OPENAI_API_KEY', 'sk-...'); in wp-config.php (never in JS).
 */
add_action('rest_api_init', function () {
    register_rest_route('novabot/v1', '/chat', array(
        'methods'  => 'POST',
        'callback' => 'novabot_handle_chat',
        'permission_callback' => '__return_true',
    ));
});

function novabot_handle_chat(WP_REST_Request $request) {
    if (!defined('OPENAI_API_KEY')) {
        return new WP_Error('missing_key', 'OPENAI_API_KEY is not defined in wp-config.php', array('status' => 500));
    }

    $params  = $request->get_json_params();
    $message = sanitize_text_field($params['message'] ?? '');

    $response = wp_remote_post('https://api.openai.com/v1/chat/completions', array(
        'headers' => array(
            'Content-Type'  => 'application/json',
            'Authorization' => 'Bearer ' . OPENAI_API_KEY,
        ),
        'body' => wp_json_encode(array(
            'model' => 'gpt-4o-mini',
            'messages' => array(
                array('role' => 'system', 'content' => 'You are NovaBot for NovaStudio WordPress Agency.'),
                array('role' => 'user', 'content' => $message),
            ),
        )),
        'timeout' => 20,
    ));

    if (is_wp_error($response)) {
        return new WP_Error('openai_error', $response->get_error_message(), array('status' => 502));
    }

    $body = json_decode(wp_remote_retrieve_body($response), true);
    return rest_ensure_response(array(
        'reply' => $body['choices'][0]['message']['content'] ?? 'No response returned.',
    ));
}
