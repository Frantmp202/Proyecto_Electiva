<?php
header('Content-Type: application/json');
require 'dbconfig.php';

// leer body JSON
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['success'=>false,'message'=>'Solicitud inválida']);
    exit;
}

$name = $input['name'] ?? '';
$email = $input['email'] ?? '';
$phone = $input['phone'] ?? '';
$notes = $input['notes'] ?? '';
$items = $input['items'] ?? [];

$total = 0;
foreach($items as $it) {
    $total += ($it['price'] * ($it['qty'] ?? 1));
}

try {
    $items_json = json_encode($items, JSON_UNESCAPED_UNICODE);
    $stmt = $pdo->prepare("INSERT INTO reservations (name,email,phone,notes,items,total) VALUES (:name,:email,:phone,:notes,:items,:total)");
    $stmt->execute([
        ':name'=>$name, ':email'=>$email, ':phone'=>$phone,
        ':notes'=>$notes, ':items'=>$items_json, ':total'=>$total
    ]);
    $id = $pdo->lastInsertId();
    echo json_encode(['success'=>true,'reserve_id'=>$id]);
} catch (Exception $e) {
    echo json_encode(['success'=>false,'message'=>$e->getMessage()]);
}

