<?php
// _rules.php - checks for the README rules. Never called directly.
require_once __DIR__ . '/_db.php';

// Rule 7: a proposed title this similar (percent) or more to an existing title is blocked.
const SIMILARITY_LIMIT = 60;

// Returns the closest existing research titles, highest similarity first.
function find_similar_titles(string $title, int $max = 5): array {
    $rows = db()->query('SELECT id, title FROM research_records')->fetchAll();
    $matches = [];
    foreach ($rows as $r) {
        similar_text(strtolower($title), strtolower($r['title']), $percent);
        $matches[] = [
            'id'         => (int)$r['id'],
            'title'      => $r['title'],
            'similarity' => round($percent, 1),
        ];
    }
    usort($matches, fn($a, $b) => $b['similarity'] <=> $a['similarity']);
    return array_slice($matches, 0, $max);
}

// Rule 6: a proposal must belong to an existing program.
function program_exists(int $id): bool {
    $stmt = db()->prepare('SELECT id FROM programs WHERE id = ?');
    $stmt->execute([$id]);
    return (bool)$stmt->fetch();
}