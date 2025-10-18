<?php

$DB_DRIVER = 'mysql'; 

$DB_HOST = '127.0.0.1';
$DB_PORT = $DB_DRIVER === 'mysql' ? 3306 : 5432;
$DB_NAME = 'turismo';
$DB_USER = 'tu_usuario';
$DB_PASS = 'tu_password';

try {
    if ($DB_DRIVER === 'mysql') {
        $dsn = "mysql:host=$DB_HOST;port=$DB_PORT;dbname=$DB_NAME;charset=utf8mb4";
    } else {
        $dsn = "pgsql:host=$DB_HOST;port=$DB_PORT;dbname=$DB_NAME";
    }
    $pdo = new PDO($dsn, $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed: ' . $e->getMessage()]);
    exit;
}
