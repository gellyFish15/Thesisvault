<?php
// Endpoint: /api/proposals.php
//   GET ?check=TITLE     -> preview the closest existing titles (any logged-in user)
//   GET                  -> list proposals (student: only their own; coordinator: all)
//   POST {title, abstract, program_id} -> submit a proposal (student only)
//   PUT  ?id= {status}   -> approve or reject (coordinator only)
//   DELETE ?id=          -> delete (coordinator only)
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {
    case 'GET':
        $user = require_login();

        // Key feature preview: shown the closest titles before submitting.
        if (isset($_GET['check'])) {
            $title = trim((string)$_GET['check']);
            if ($title === '') json_out(['error' => 'check needs a title'], 422);
            $similar = find_similar_titles($title);
            $blocked = !empty($similar) && $similar[0]['similarity'] >= SIMILARITY_LIMIT;
            json_out(['limit' => SIMILARITY_LIMIT, 'blocked' => $blocked, 'closest' => $similar]);
        }

        $sql = 'SELECT t.id, t.title, t.abstract, t.student_id, u.username, t.program_id,
                       p.program_name, t.status, t.submitted_at
                FROM title_proposals t
                JOIN users u ON u.id = t.student_id
                JOIN programs p ON p.id = t.program_id';
        $params = [];
        // Rule 3: a student can only view their own proposals.
        if ($user['role'] === 'student') {
            $sql .= ' WHERE t.student_id = ?';
            $params[] = $user['id'];
        }
        $sql .= ' ORDER BY t.id DESC';
        $stmt = db()->prepare($sql);
        $stmt->execute($params);
        json_out($stmt->fetchAll());

    case 'POST':
        $user = require_role('student');
        $in = json_in();
        $title = trim((string)($in['title'] ?? ''));
        $abstract = trim((string)($in['abstract'] ?? ''));
        $program_id = (int)($in['program_id'] ?? 0);

        if ($title === '' || mb_strlen($title) > 255) {
            json_out(['error' => 'title is required (max 255 characters)'], 422);
        }
        // Rule 6: the program must exist.
        if (!program_exists($program_id)) {
            json_out(['error' => 'Program does not exist'], 422);
        }
        // Rule 7: too similar to an existing research title -> blocked with 409.
        $similar = find_similar_titles($title);
        if (!empty($similar) && $similar[0]['similarity'] >= SIMILARITY_LIMIT) {
            json_out([
                'error'   => 'Title is too similar to an existing research title',
                'limit'   => SIMILARITY_LIMIT,
                'closest' => $similar,
            ], 409);
        }

        // Rule 5: a new proposal always starts as pending (status is not read from the request).
        $stmt = db()->prepare('INSERT INTO title_proposals (title, abstract, student_id, program_id) VALUES (?, ?, ?, ?)');
        $stmt->execute([$title, $abstract, $user['id'], $program_id]);
        json_out([
            'id' => (int)db()->lastInsertId(),
            'title' => $title,
            'program_id' => $program_id,
            'status' => 'pending',
        ], 201);

    case 'PUT':
        // Rule 4: only the coordinator approves or rejects.
        require_role('coordinator');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $status = (string)(json_in()['status'] ?? '');
        if (!in_array($status, ['approved', 'rejected'], true)) {
            json_out(['error' => "status must be 'approved' or 'rejected'"], 422);
        }
        $stmt = db()->prepare('SELECT id FROM title_proposals WHERE id = ?');
        $stmt->execute([$id]);
        if (!$stmt->fetch()) json_out(['error' => 'Proposal not found'], 404);
        db()->prepare('UPDATE title_proposals SET status = ? WHERE id = ?')->execute([$status, $id]);
        json_out(['ok' => true, 'status' => $status]);

    case 'DELETE':
        require_role('coordinator');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        db()->prepare('DELETE FROM title_proposals WHERE id = ?')->execute([$id]);
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}