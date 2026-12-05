<?php
/**
 * Enquiry handler for Sri Nandana Paradise.
 * Receives JSON from the site forms, validates it and sends the lead by SMTP
 * to the addresses in mail-config.php. No visitor auto-reply.
 * Self-contained: no Composer / PHPMailer needed.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

// Never print PHP's HTML error pages: always answer the form with JSON.
ini_set('display_errors', '0');
$IS_LOCAL = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
register_shutdown_function(function () use ($IS_LOCAL) {
    $err = error_get_last();
    if ($err && in_array($err['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        $out = ['ok' => false, 'message' => 'Your enquiry could not be sent right now.'];
        if ($IS_LOCAL) {
            $out['debug'] = $err['message'] . ' (line ' . $err['line'] . ')';
        }
        echo json_encode($out);
    }
});
if (PHP_VERSION_ID < 70400) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Your enquiry could not be sent right now.',
        'debug' => 'PHP 7.4 or newer is needed; this server runs ' . PHP_VERSION]);
    exit;
}
foreach (['mbstring', 'openssl'] as $ext) {
    if (!extension_loaded($ext)) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'message' => 'Your enquiry could not be sent right now.',
            'debug' => "PHP extension '$ext' is not enabled (php.ini: extension=$ext)"]);
        exit;
    }
}

function respond(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

$PHONE_FALLBACK = '+91 9066 664 444';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['ok' => false, 'message' => 'Use the form on the website to send an enquiry.']);
}

$config = require __DIR__ . '/mail-config.php';

// ---- input -------------------------------------------------------------
$raw = file_get_contents('php://input') ?: '';
if (strlen($raw) > 20000) {
    respond(413, ['ok' => false, 'message' => 'The enquiry is too long.']);
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot: bots fill the hidden "website" field. Pretend success.
if (!empty($data['website'])) {
    respond(200, ['ok' => true]);
}

function clean($value, int $max = 200): string
{
    $v = is_scalar($value) ? (string) $value : '';
    $v = strip_tags($v);
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    return trim(mb_substr($v, 0, $max));
}
function oneLine(string $v): string
{
    return trim(preg_replace('/[\r\n]+/', ' ', $v) ?? '');
}

$lead = [
    'name'          => oneLine(clean($data['name'] ?? '', 80)),
    'phone'         => preg_replace('/[^\d+]/', '', clean($data['phone'] ?? '', 20)) ?? '',
    'email'         => oneLine(clean($data['email'] ?? '', 120)),
    'configuration' => oneLine(clean($data['configuration'] ?? '', 60)),
    'message'       => clean($data['message'] ?? '', 1500),
    'source'        => oneLine(clean($data['source'] ?? 'website', 30)),
    'page'          => oneLine(clean($data['page'] ?? '', 300)),
];
$utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
$utm = [];
foreach ($utmKeys as $k) {
    if (!empty($data[$k])) {
        $utm[$k] = oneLine(clean($data[$k], 150));
    }
}

// ---- validation --------------------------------------------------------
$errors = [];
if (mb_strlen($lead['name']) < 2) {
    $errors[] = 'Enter your name.';
}
if (!preg_match('/^(?:\+?91)?[6-9]\d{9}$/', $lead['phone'])) {
    $errors[] = 'Enter a valid 10-digit mobile number.';
}
if ($lead['email'] !== '' && !filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Enter a valid email address or leave it blank.';
}
if (empty($data['consent'])) {
    $errors[] = 'Tick the consent box so the team can contact you.';
}
if ($errors) {
    respond(422, ['ok' => false, 'message' => implode(' ', $errors)]);
}

// ---- rate limit (per IP, 10 minutes) ------------------------------------
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rlFile = sys_get_temp_dir() . '/snp_rl_' . md5($ip) . '.json';
$now = time();
$hits = [];
if (is_file($rlFile)) {
    $hits = json_decode((string) @file_get_contents($rlFile), true) ?: [];
}
$hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - 600));
if (count($hits) >= (int) ($config['rate_limit'] ?? 6)) {
    respond(429, ['ok' => false, 'message' => 'Too many enquiries from this connection. Please try again in a few minutes.']);
}
$hits[] = $now;
@file_put_contents($rlFile, json_encode($hits), LOCK_EX);

// ---- backup to CSV -------------------------------------------------------
$sourceLabels = [
    'hero' => 'Hero form', 'popup' => 'Popup', 'brochure' => 'Brochure download',
    'floorplan' => 'Floor plan unlock', 'sitevisit' => 'Site visit booking', 'contact' => 'Contact form', 'unit' => 'Unit finder',
];
$sourceLabel = $sourceLabels[$lead['source']] ?? ucfirst($lead['source']);
$when = (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('d M Y, h:i A');

if (!empty($config['save_leads_csv'])) {
    $dir = __DIR__ . '/leads';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
        @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");
    }
    $fh = @fopen($dir . '/leads.csv', 'ab');
    if ($fh) {
        $csvSafe = fn($v) => preg_match('/^[=+\-@]/', (string) $v) ? "'" . $v : $v; // stop spreadsheet formulas
        fputcsv($fh, array_map($csvSafe, [
            $when, $lead['name'], $lead['phone'], $lead['email'], $lead['configuration'],
            $lead['message'], $sourceLabel, $lead['page'], json_encode($utm), $ip,
        ]));
        fclose($fh);
    }
}

// ---- email ----------------------------------------------------------------
$h = fn($v) => htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8');
$rows = [
    'Name'          => $lead['name'],
    'Mobile'        => $lead['phone'],
    'Email'         => $lead['email'] ?: '-',
    'Looking for'   => $lead['configuration'] ?: '-',
    'Message'       => $lead['message'] ?: '-',
    'Form'          => $sourceLabel,
    'Received'      => $when . ' IST',
    'Page'          => $lead['page'] ?: '-',
];
foreach ($utm as $k => $v) {
    $rows[strtoupper($k)] = $v;
}

$htmlRows = '';
$textRows = '';
foreach ($rows as $label => $value) {
    $htmlRows .= '<tr><td style="padding:8px 12px;border-bottom:1px solid #e3e9e7;color:#4b5d61;width:130px;vertical-align:top">'
        . $h($label) . '</td><td style="padding:8px 12px;border-bottom:1px solid #e3e9e7;color:#1b2a2d">'
        . nl2br($h($value)) . '</td></tr>';
    $textRows .= str_pad($label . ':', 14) . $value . "\n";
}
$telLink = 'tel:' . $h($lead['phone']);
$html = '<!doctype html><html><body style="margin:0;background:#eef2ee;font-family:Arial,sans-serif">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">'
    . '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:6px;overflow:hidden">'
    . '<tr><td style="background:#123f48;padding:20px 24px;color:#e8d5a0;font-size:20px">Sri Nandana Paradise: new enquiry</td></tr>'
    . '<tr><td style="padding:16px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">'
    . $htmlRows . '</table></td></tr>'
    . '<tr><td style="padding:0 24px 24px"><a href="' . $telLink . '" style="display:inline-block;background:#c6a052;color:#0b2c33;padding:10px 18px;border-radius:4px;text-decoration:none;font-weight:bold">Call ' . $h($lead['name']) . '</a></td></tr>'
    . '</table></td></tr></table></body></html>';
$text = "New enquiry for Sri Nandana Paradise\n\n" . $textRows;

$isPlaceholder = fn($addr) => stripos($addr, 'CHANGE_ME') !== false;
$to = array_values(array_filter((array) $config['to'], fn($a) => filter_var($a, FILTER_VALIDATE_EMAIL) && !$isPlaceholder($a)));
$cc = array_values(array_filter((array) ($config['cc'] ?? []), fn($a) => filter_var($a, FILTER_VALIDATE_EMAIL) && !$isPlaceholder($a)));
$subject = ($config['subject'] ?? 'New enquiry') . ' - ' . $lead['name'] . ' (' . $sourceLabel . ')';
$replyTo = $lead['email'] !== '' ? $lead['email'] : null;

try {
    if (!$to) {
        throw new RuntimeException('No valid recipient configured in mail-config.php');
    }
    if ($isPlaceholder((string) $config['smtp_user'])) {
        throw new RuntimeException('SMTP login not configured in mail-config.php');
    }
    smtp_send($config, $to, $cc, $subject, $html, $text, $replyTo, $lead['name']);
} catch (Throwable $e) {
    error_log('[SNP enquiry] ' . $e->getMessage());
    $body = ['ok' => false, 'message' => 'Your enquiry could not be sent right now.'];
    // when testing on your own machine, show the real reason
    if ($IS_LOCAL) {
        $body['debug'] = $e->getMessage();
    }
    respond(500, $body);
}

respond(200, ['ok' => true]);

// ===========================================================================
// Minimal SMTP client (AUTH LOGIN over SSL or STARTTLS)
// ===========================================================================
function smtp_send(array $c, array $to, array $cc, string $subject, string $html, string $text, ?string $replyTo, string $replyName): void
{
    $host   = (string) $c['smtp_host'];
    $port   = (int) $c['smtp_port'];
    $secure = strtolower((string) ($c['smtp_secure'] ?? 'ssl'));
    $remote = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;

    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'SNI_enabled' => true]]);
    $fp = @stream_socket_client($remote, $errno, $errstr, 20, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) {
        throw new RuntimeException("SMTP connect to $remote failed: $errstr ($errno)");
    }
    stream_set_timeout($fp, 20);

    $read = function () use ($fp): string {
        $resp = '';
        while (($line = fgets($fp, 515)) !== false) {
            $resp .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') {
                break;
            }
        }
        return $resp;
    };
    $cmd = function (?string $command, array $expect, string $label = '') use ($fp, $read): string {
        if ($command !== null) {
            fwrite($fp, $command . "\r\n");
        }
        $resp = $read();
        $code = (int) substr($resp, 0, 3);
        if (!in_array($code, $expect, true)) {
            $what = $label ?: ($command !== null ? strtok($command, ' ') : 'greeting');
            throw new RuntimeException("SMTP $what failed: " . trim($resp));
        }
        return $resp;
    };

    $helo = preg_replace('/[^a-z0-9.\-]/i', '', $_SERVER['SERVER_NAME'] ?? 'localhost') ?: 'localhost';

    $cmd(null, [220]);
    $cmd("EHLO $helo", [250]);
    if ($secure === 'tls') {
        $cmd('STARTTLS', [220]);
        if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            throw new RuntimeException('SMTP STARTTLS negotiation failed');
        }
        $cmd("EHLO $helo", [250]);
    }
    $cmd('AUTH LOGIN', [334]);
    $cmd(base64_encode((string) $c['smtp_user']), [334], 'username');
    $pass = (string) $c['smtp_pass'];
    if (stripos($host, 'gmail.com') !== false) {
        $pass = str_replace(' ', '', $pass); // Gmail app passwords are shown with spaces
    }
    $cmd(base64_encode($pass), [235], 'password');
    $cmd('MAIL FROM:<' . $c['from_email'] . '>', [250]);
    foreach (array_merge($to, $cc) as $rcpt) {
        $cmd("RCPT TO:<$rcpt>", [250, 251]);
    }
    $cmd('DATA', [354]);

    $enc = fn(string $s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
    $boundary = 'b_' . bin2hex(random_bytes(12));
    $domain = substr(strrchr((string) $c['from_email'], '@') ?: '@localhost', 1);

    $headers = [
        'Date: ' . date('r'),
        'From: ' . $enc((string) $c['from_name']) . ' <' . $c['from_email'] . '>',
        'To: ' . implode(', ', $to),
    ];
    if ($cc) {
        $headers[] = 'Cc: ' . implode(', ', $cc);
    }
    if ($replyTo) {
        $headers[] = 'Reply-To: ' . $enc($replyName) . ' <' . $replyTo . '>';
    }
    $headers[] = 'Subject: ' . $enc($subject);
    $headers[] = 'Message-ID: <' . bin2hex(random_bytes(10)) . '@' . $domain . '>';
    $headers[] = 'MIME-Version: 1.0';
    $headers[] = 'Content-Type: multipart/alternative; boundary="' . $boundary . '"';

    $body = "--$boundary\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text))
        . "--$boundary\r\n"
        . "Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html))
        . "--$boundary--\r\n";

    $message = implode("\r\n", $headers) . "\r\n\r\n" . $body;
    $message = preg_replace('/^\./m', '..', $message); // dot-stuffing

    fwrite($fp, $message . "\r\n.\r\n");
    $cmd(null, [250], 'message body');
    $cmd('QUIT', [221, 250]);
    fclose($fp);
}
