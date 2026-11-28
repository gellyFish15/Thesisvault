<?php
// Endpoint: /api/login.php
//   POST {username, password} -> log in
//   GET                       -> who am I (needs login)
//   DELETE                    -> log out
require __DIR__ . '/_auth.php';

switch ($_SERVER['REQUEST_METHOD']) {
    case 'POST':
        $in = json_in();
        $username = trim((string)($in['username'] ?? ''));
        $password = (string)($in['password'] ?? '');
        if ($username === '' || $password === '') {
            json_out(['error' => 'Username and password are required'], 422);
        }

        $stmt = db()->prepare('SELECT id, username, password, full_name, role FROM users WHERE username = ?');
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            json_out(['error' => 'Wrong username or password'], 401);
        }

        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id'        => (int)$user['id'],
            'username'  => $user['username'],
            'full_name' => $user['full_name'],
            'role'      => $user['role'],
        ];
        json_out($_SESSION['user']);

    case 'GET':
        json_out(require_login());

    case 'DELETE':
        $_SESSION = [];
        session_destroy();
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}