<?php
header('Content-Type: application/json');
require 'dbconfig.php';

try {
    $stmt = $pdo->query("SELECT * FROM places ORDER BY id");
    $places = $stmt->fetchAll();
    echo json_encode(['success'=>true,'places'=>$places]);
} catch (Exception $e) {
    echo json_encode(['success'=>false,'message'=>$e->getMessage()]);
}