<?php

$file = __DIR__ . '/api/recommend.php';
$content = file_get_contents($file);

// Удаляем BOM и переносы строк перед PHP-тегом
$content = preg_replace('/^(\xEF\xBB\xBF|\s)*/', '', $content);

file_put_contents($file, $content);

// echo 'Первые 10 байтов после исправления: ';
// echo bin2hex(substr(file_get_contents($file), 0, 10));