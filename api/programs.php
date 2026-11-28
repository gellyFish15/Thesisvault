<?php
// Endpoint: /api/programs.php
//   GET                                  -> list programs (any logged-in user)
//   POST   {program_name, description}   -> add (coordinator only)
//   PUT    ?id= {program_name, description} -> edit (coordinator only)
//   DELETE ?id=                          -> delete (coordinator only)
require __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {
    case 'GET':
        require_login();
        json_out(db()->query('SELECT id, program_name, description FROM programs ORDER BY id')->fetchAll());

    case 'POST':
        require_role('coordinator');
        $in = json_in();
        $name = trim((string)($in['program_name'] ?? ''));
        $desc = trim((string)($in['description'] ?? ''));
        if ($name === '' || mb_strlen($name) > 100) {
            json_out(['error' => 'program_name is required (max 100 characters)'], 422);
        }
        $stmt = db()->prepare('INSERT INTO programs (program_name, description) VALUES (?, ?)');
        $stmt->execute([$name, $desc]);
        json_out(['id' => (int)db()->lastInsertId(), 'program_name' => $name, 'description' => $desc], 201);

    case 'PUT':
        require_role('coordinator');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $in = json_in();
        $name = trim((string)($in['program_name'] ?? ''));
        $desc = trim((string)($in['description'] ?? ''));
        if ($name === '' || mb_strlen($name) > 100) {
            json_out(['error' => 'program_name is required (max 100 characters)'], 422);
        }
        $stmt = db()->prepare('UPDATE programs SET program_name = ?, description = ? WHERE id = ?');
        $stmt->execute([$name, $desc, $id]);
        json_out(['ok' => true]);

    case 'DELETE':
        require_role('coordinator');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $stmt = db()->prepare('SELECT COUNT(*) FROM research_records WHERE program_id = ?');
        $stmt->execute([$id]);
        if ((int)$stmt->fetchColumn() > 0) {
            json_out(['error' => 'Program still has research records'], 409);
        }
        db()->prepare('DELETE FROM programs WHERE id = ?')->execute([$id]);
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}