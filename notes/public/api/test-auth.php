<?php
header('Content-Type: application/json; charset=utf-8');

// Загружаем настройки с Authorization Key
$config = require dirname(__DIR__, 2) . '/config.php';

$authKey = $config['authorization_key'] ?? '';

if (!$authKey) {
    http_response_code(500);
    echo json_encode(['error' => 'Authorization Key не найден']);
    exit;
}

// Формируем уникальный ID запроса
$uuid = sprintf(
    '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
    random_int(0, 65535),
    random_int(0, 65535),
    random_int(0, 65535),
    random_int(0, 4095) | 0x4000,
    random_int(0, 16383) | 0x8000,
    random_int(0, 65535),
    random_int(0, 65535),
    random_int(0, 65535)
);

// Запрос на получение токена
$curl = curl_init();

curl_setopt_array($curl, [
    CURLOPT_URL => 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => 'scope=GIGACHAT_API_PERS',
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/x-www-form-urlencoded',
        'Accept: application/json',
        'RqUID: ' . $uuid,
        'Authorization: Basic ' . trim($authKey)
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 30,

    // Проверяем сертификат Минцифры
    CURLOPT_CAINFO => dirname(__DIR__, 2)
        . '/certs/russian_trusted_root_ca_pem.crt'
]);

$response = curl_exec($curl);

$httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
$curlError = curl_error($curl);

curl_close($curl);

if ($response === false) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка соединения: ' . $curlError
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode($response, true);

if ($httpCode === 200 && !empty($data['access_token'])) {
    echo json_encode([
        'success' => true,
        'message' => 'GigaChat: авторизация прошла успешно!'
    ], JSON_UNESCAPED_UNICODE);
} else {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'http_code' => $httpCode,
        'error' => $data['message'] ?? $data['error'] ?? 'Не удалось получить токен'
    ], JSON_UNESCAPED_UNICODE);
}
