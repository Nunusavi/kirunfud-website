<?php
declare(strict_types=1);

// Server settings only. The host supplies the sender when INQUIRY_FROM is empty.
const INQUIRY_TO = 'contact@krinfud.com';
const INQUIRY_FROM = INQUIRY_TO;

// The upload bundle contains no customer data. Only the server account can read submissions.
ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'self'; frame-ancestors 'none'; base-uri 'none'");

$type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
$native = $type === 'application/x-www-form-urlencoded';

function reply(int $status, array $result): void {
    global $native;
    http_response_code($status);
    if ($native) {
        header('Content-Type: text/html; charset=utf-8');
        $message = htmlspecialchars($result['error'] ?? 'Your inquiry has been received.', ENT_QUOTES, 'UTF-8');
        echo '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
             '<title>Krinfud Digitals</title><link rel="stylesheet" href="krinfud-assets/styles.css"><main class="section wrap">',
             '<h2>', $message, '</h2><a class="button" href="./#contact">Back to Krinfud</a></main></html>';
    } else {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($result);
    }
    exit;
}

function invalid(string $field, string $message): void {
    reply(422, ['field' => $field, 'error' => $message]);
}

function notifyTeam(array $data, string $service): bool {
    if (!function_exists('mail') || !filter_var(INQUIRY_TO, FILTER_VALIDATE_EMAIL)) {
        return false;
    }
    $headers = [
        'Reply-To' => $data['email'],
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ];
    if (INQUIRY_FROM !== '') {
        if (!filter_var(INQUIRY_FROM, FILTER_VALIDATE_EMAIL)) return false;
        $headers['From'] = 'Krinfud Digitals <' . INQUIRY_FROM . '>';
    }
    $body = implode("\r\n", [
        'New project inquiry from the Krinfud Digitals website',
        '',
        'Service: ' . $service,
        'Name: ' . $data['name'],
        'Email: ' . $data['email'],
        'Phone: ' . $data['phone'],
        'Company: ' . ($data['company'] !== '' ? $data['company'] : 'Not provided'),
        'Received: ' . $data['created_at'],
        '',
        'Project description',
        $data['message'],
    ]);
    return mail(INQUIRY_TO, 'New Krinfud website inquiry', chunk_split(base64_encode($body)), $headers);
}

function privateFolder(): string {
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if (!$root || $root === '/') {
        throw new RuntimeException('Missing document root');
    }
    // Handle domains in public_html subfolders as well as separate domain roots.
    $home = explode('/public_html/', $root . '/', 2);
    $parent = count($home) === 2 ? $home[0] : dirname($root);
    $folder = $parent . '/krinfud-inquiries';
    if (!is_dir($folder) && !mkdir($folder, 0700) && !is_dir($folder)) {
        throw new RuntimeException('Private directory unavailable');
    }
    if (is_link($folder) || realpath($folder) !== $folder || str_starts_with($folder . '/', $root . '/')) {
        throw new RuntimeException('Invalid private directory');
    }
    return $folder;
}

function limitWrites(string $folder): void {
    $file = fopen($folder . '/.rate', 'c+');
    if (!$file || !flock($file, LOCK_EX)) {
        throw new RuntimeException('Could not lock submission counter');
    }
    $now = time();
    $entries = json_decode(stream_get_contents($file), true) ?: [];
    $entries = array_filter($entries, fn($item) => $item['until'] > $now);
    $key = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'local');
    $entries[$key] ??= ['until' => $now + 60, 'count' => 0];
    if (++$entries[$key]['count'] > 10) {
        reply(429, ['error' => 'Too many inquiries. Please wait a minute and try again.']);
    }
    rewind($file);
    if (!ftruncate($file, 0) || !fwrite($file, json_encode($entries, JSON_THROW_ON_ERROR))) {
        throw new RuntimeException('Could not update submission counter');
    }
    fclose($file);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['error' => 'Use the project inquiry form.']);
}
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    reply(403, ['error' => 'Use our project form to submit your inquiry.']);
}
if (!$native && $type !== 'application/json') {
    reply(415, ['error' => 'Unsupported request format.']);
}

$raw = file_get_contents(PHP_SAPI === 'cli' ? 'php://stdin' : 'php://input', false, null, 0, 32769);
if ($raw === false || strlen($raw) > 32768) {
    reply(413, ['error' => 'Your inquiry is too large. Please shorten it.']);
}
if ($native) {
    parse_str($raw, $body);
} else {
    $body = json_decode($raw, true);
}
if (!is_array($body)) {
    reply(400, ['error' => 'Invalid request. Please try again.']);
}

$services = json_decode(<<<'SERVICES'
{"btl":"BTL Marketing","atl":"ATL Marketing","ttl":"TTL Marketing","branding":"Branding & Design","strategy":"Strategy Deck","campaigns":"Creative Campaigns","collaboration":"Influencer Campaigns","community":"AWO Community Management","creative":"Creative Ads","web":"Web Design & Development","other":"Help me decide"}
SERVICES, true, 512, JSON_THROW_ON_ERROR);
$limits = ['name'=>100, 'email'=>254, 'phone'=>32, 'company'=>150, 'service'=>64, 'message'=>4000];
$data = [];
foreach ($limits as $field => $max) {
    $value = $body[$field] ?? '';
    if (!is_string($value) || str_contains($value, "\0") || preg_match('/^.{0,' . $max . '}$/usD', $value) !== 1) {
        invalid($field, "Use at most $max characters.");
    }
    $data[$field] = preg_replace('/^\s+|\s+$/u', '', $value);
}
if (!preg_match('/^.{2}/us', $data['name'])) invalid('name', 'Enter your full name.');
if (strpbrk($data['email'], "\r\n") !== false || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    invalid('email', 'Enter a complete email address.');
}
$digits = strlen(preg_replace('/\D/', '', $data['phone']));
if (!preg_match('/^\+?[0-9 ()-]+$/D', $data['phone']) || $digits < 7 || $digits > 15) {
    invalid('phone', 'Enter a phone number with 7 to 15 digits.');
}
if (!isset($services[$data['service']])) invalid('service', 'Select a service.');
if (!preg_match('/^.{10}/us', $data['message'])) invalid('message', 'Describe your project in at least 10 characters.');

try {
    umask(0077);
    $folder = privateFolder();
    limitWrites($folder);
    $data['created_at'] = gmdate('c');
    $file = $folder . '/' . gmdate('Y-m-d_His') . '_' . bin2hex(random_bytes(8));
    $json = json_encode($data, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if (file_put_contents($file . '.tmp', $json, LOCK_EX) !== strlen($json) || !rename($file . '.tmp', $file . '.json')) {
        @unlink($file . '.tmp');
        throw new RuntimeException('Could not write submission');
    }
} catch (Throwable $e) {
    error_log('Krinfud inquiry storage failed. Check private directory permissions and disk quota.');
    reply(503, ['error' => 'We couldn’t save your inquiry. Please try again shortly.']);
}
// A saved inquiry is still received if the host cannot accept outgoing mail.
try {
    $accepted = notifyTeam($data, $services[$data['service']]);
} catch (Throwable $e) {
    $accepted = false;
}
if (!$accepted) {
    error_log('Krinfud inquiry saved but mail was not accepted. Check mail settings. Reference ' . basename($file));
    rename($file . '.json', $file . '.mail-failed.json');
}
reply(201, ['saved' => true]);
