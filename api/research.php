<?php
// Endpoint: /api/research.php
//   GET  ?year=&keyword=&program_id=   -> list/filter (any logged-in user)
//   POST   {title, authors, year, abstract, pdf_file, program_id} -> add (coordinator only)
//   PUT    ?id= {same fields}          -> edit (coordinator only)
//   DELETE ?id=                        -> delete (coordinator only)
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

// Reads and checks the fields. Used by POST and PUT.
function read_record(): array {
    $in = json_in();
    $r = [
        'title'      => trim((string)($in['title'] ?? '')),
        'authors'    => trim((string)($in['authors'] ?? '')),
        'year'       => (int)($in['year'] ?? 0),
        'abstract'   => trim((string)($in['abstract'] ?? '')),
        'pdf_file'   => trim((string)($in['pdf_file'] ?? '')),
        'program_id' => (int)($in['program_id'] ?? 0),
    ];
    if ($r['title'] === '' || mb_strlen($r['title']) > 255) json_out(['error' => 'title is required (max 255 characters)'], 422);
    if ($r['authors'] === '') json_out(['error' => 'authors is required'], 422);
    if ($r['year'] < 1990 || $r['year'] > 2100) json_out(['error' => 'year must be between 1990 and 2100'], 422);
    // Rule 6: the program must exist.
    if (!program_exists($r['program_id'])) json_out(['error' => 'Program does not exist'], 422);
    return $r;
}

switch ($method) {
    case 'GET':
        require_login();
        $sql = 'SELECT r.id, r.title, r.authors, r.year, r.abstract, r.pdf_file, r.program_id, p.program_name
                FROM research_records r JOIN programs p ON p.id = r.program_id WHERE 1=1';
        $params = [];
        if (!empty($_GET['year']))       { $sql .= ' AND r.year = ?';       $params[] = (int)$_GET['year']; }
        if (!empty($_GET['program_id'])) { $sql .= ' AND r.program_id = ?'; $params[] = (int)$_GET['program_id']; }
        if (!empty($_GET['keyword'])) {
            $sql .= ' AND (r.title LIKE ? OR r.authors LIKE ? OR r.abstract LIKE ?)';
            $like = '%' . $_GET['keyword'] . '%';
            array_push($params, $like, $like, $like);
        }
        $sql .= ' ORDER BY r.year DESC, r.id DESC';
        $stmt = db()->prepare($sql);
        $stmt->execute($params);
        json_out($stmt->fetchAll());

    case 'POST':
        require_role('coordinator');
        $r = read_record();
        $stmt = db()->prepare('INSERT INTO research_records (title, authors, `year`, abstract, pdf_file, program_id) VALUES (?, ?, ?, ?, ?, ?)');
        $stmt->execute([$r['title'], $r['authors'], $r['year'], $r['abstract'], $r['pdf_file'], $r['program_id']]);
        json_out(['id' => (int)db()->lastInsertId()] + $r, 201);

    case 'PUT':
        require_role('coordinator');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $r = read_record();
        $stmt = db()->prepare('UPDATE research_records SET title = ?, authors = ?, `year` = ?, abstract = ?, pdf_file = ?, program_id = ? WHERE id = ?');
        $stmt->execute([$r['title'], $r['authors'], $r['year'], $r['abstract'], $r['pdf_file'], $r['program_id'], $id]);
        json_out(['ok' => true]);

    case 'DELETE':
        require_role('coordinator');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        db()->prepare('DELETE FROM research_records WHERE id = ?')->execute([$id]);
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}