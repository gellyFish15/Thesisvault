<?php
// _auth.php - who is logged in, and what role they have.
// Endpoints use this file. It is never called directly.
require_once __DIR__ . '/_db.php';

session_start();

function current_user(): ?array {
    return $_SESSION['user'] ?? null;
}

// Rule 1: every request must come from a logged-in user, otherwise 401.
function require_login(): array {
    $u = current_user();
    if (!$u) json_out(['error' => 'Login required'], 401);
    return $u;
}

// Rules 2 and 4: only the right role may continue, otherwise 403.
function require_role(string $role): array {
    $u = require_login();
    if ($u['role'] !== $role) json_out(['error' => 'Forbidden'], 403);
    return $u;
}