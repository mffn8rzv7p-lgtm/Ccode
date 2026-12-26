<?php
// Servidor de Sencillo. Los datos viven en SQLite, fuera de la carpeta pública.
declare(strict_types=1);
const CODIGO_INICIAL = '8d25acdaacdad8f4c2c69e7be46d466fc67255c1f0f0885b5d97cf5848adf1b5'; // sha256 del código que crea la primera cuenta; deja de servir cuando hay una.
const SITIO = 'https://timeless-khaki-lyrebird-88.hostingersite.com'; // fija a propósito: el encabezado Host lo puede falsificar quien pide el correo.
// hostingersite.com prohíbe enviar correos (SPF -all, DMARC reject). Con un dominio propio, cambiar a true.
const CORREO = false;
const CATS = ['mercado','comer','transporte','hogar','servicios','salud','gustos','otros'];
const TIPOS = ['salario','negocio','venta','regalo','intereses','otros'];
ini_set('display_errors', '0');
date_default_timezone_set('America/Bogota');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

class Falla extends Exception {}
function falla(string $m, int $c = 400): never { throw new Falla($m, $c); }
function sha(string $s): string { return hash('sha256', $s); }

// Copia diaria: la hace la primera visita del día, antes de cambiar nada. Quedan 30 días y el día 1 de cada mes por un año.
function copia(PDO $d, string $dir): void {
  $c = "$dir/copias"; $hoy = "$c/sencillo-" . date('Y-m-d') . '.sqlite';
  if (is_file($hoy)) return;
  if (!is_dir($c)) @mkdir($c, 0700, true);
  $l = fopen("$dir/copias.lock", 'c');
  if (!$l || !flock($l, LOCK_EX | LOCK_NB)) return;
  $tmp = "$c/tmp.sqlite";
  try {
    clearstatcache();
    if (is_file($hoy)) return;
    @unlink($tmp);
    $d->exec('VACUUM INTO ' . $d->quote($tmp));
    if ((new PDO("sqlite:$tmp"))->query('PRAGMA integrity_check')->fetchColumn() !== 'ok') throw new RuntimeException('copia dañada');
    chmod($tmp, 0600); rename($tmp, $hoy);
    // Solo se limpia lo viejo cuando la copia nueva quedó bien.
    foreach (glob("$c/sencillo-????-??-??.sqlite") as $f) {
      $x = substr(basename($f), 9, 10);
      if ($x < date('Y-m-d', time() - (substr($x, 8) === '01' ? 366 : 30) * 86400)) unlink($f);
    }
  } catch (Throwable $e) { error_log('sencillo copia: ' . $e->getMessage()); }
  finally { flock($l, LOCK_UN); fclose($l); }
}

function db(): PDO {
  static $d = null;
  if ($d) return $d;
  $dir = getenv('SENCILLO_DATOS') ?: dirname(__DIR__) . '/sencillo-datos';
  if (!is_dir($dir)) mkdir($dir, 0700, true);
  $d = new PDO("sqlite:$dir/sencillo.sqlite", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 8]);
  @chmod("$dir/sencillo.sqlite", 0600);
  $d->exec('PRAGMA foreign_keys=ON');
  if (!$d->query('PRAGMA user_version')->fetchColumn()) $d->exec("
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS hogares(id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, pres INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS usuarios(id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, nombre TEXT NOT NULL, pass TEXT NOT NULL, pres INTEGER NOT NULL DEFAULT 0, hogar INTEGER REFERENCES hogares(id), clave TEXT UNIQUE, clave_esp TEXT NOT NULL DEFAULT 'p');
    CREATE TABLE IF NOT EXISTS gastos(id INTEGER PRIMARY KEY, usuario INTEGER NOT NULL REFERENCES usuarios(id), hogar INTEGER REFERENCES hogares(id), monto INTEGER NOT NULL, com TEXT NOT NULL, cat TEXT NOT NULL, fecha TEXT NOT NULL, t INTEGER NOT NULL, via TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS g_u ON gastos(usuario, fecha); CREATE INDEX IF NOT EXISTS g_h ON gastos(hogar, fecha);
    CREATE TABLE IF NOT EXISTS sesiones(token TEXT PRIMARY KEY, usuario INTEGER NOT NULL REFERENCES usuarios(id), vence INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS invitaciones(codigo TEXT PRIMARY KEY, hogar INTEGER NOT NULL REFERENCES hogares(id), de INTEGER NOT NULL REFERENCES usuarios(id), vence INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS intentos(quien TEXT NOT NULL, t INTEGER NOT NULL);
    PRAGMA user_version=1;");
  copia($d, $dir);
  if ($d->query('PRAGMA user_version')->fetchColumn() < 2) $d->exec('CREATE TABLE IF NOT EXISTS restablecer(codigo TEXT PRIMARY KEY, usuario INTEGER NOT NULL REFERENCES usuarios(id), vence INTEGER NOT NULL); PRAGMA user_version=2');
  if ($d->query('PRAGMA user_version')->fetchColumn() < 3) {
    $d->exec('BEGIN IMMEDIATE');
    if (!in_array('senal', array_column($d->query('PRAGMA table_info(usuarios)')->fetchAll(), 'name'), true)) $d->exec('ALTER TABLE usuarios ADD COLUMN senal TEXT');
    $d->exec('PRAGMA user_version=3; COMMIT');
  }
  if ($d->query('PRAGMA user_version')->fetchColumn() < 4) $d->exec('CREATE TABLE IF NOT EXISTS invitaciones_app(codigo TEXT PRIMARY KEY, de INTEGER NOT NULL REFERENCES usuarios(id), vence INTEGER NOT NULL); PRAGMA user_version=4');
  if ($d->query('PRAGMA user_version')->fetchColumn() < 5) {
    $d->exec('BEGIN IMMEDIATE');
    if (!in_array('base', array_column($d->query('PRAGMA table_info(usuarios)')->fetchAll(), 'name'), true)) $d->exec('ALTER TABLE usuarios ADD COLUMN base INTEGER');
    $d->exec('CREATE TABLE IF NOT EXISTS ingresos(id INTEGER PRIMARY KEY, usuario INTEGER NOT NULL REFERENCES usuarios(id), monto INTEGER NOT NULL, com TEXT NOT NULL, tipo TEXT NOT NULL, fecha TEXT NOT NULL, t INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS i_u ON ingresos(usuario, fecha); PRAGMA user_version=5; COMMIT');
  }
  if ($d->query('PRAGMA user_version')->fetchColumn() < 6) {
    $d->exec('BEGIN IMMEDIATE');
    if (!in_array('rescate', array_column($d->query('PRAGMA table_info(usuarios)')->fetchAll(), 'name'), true)) $d->exec('ALTER TABLE usuarios ADD COLUMN rescate TEXT');
    $d->exec('PRAGMA user_version=6; COMMIT');
  }
  return $d;
}
// Guarda solo lo último que mandó el iPhone, para que cada quien vea en Ajustes si el atajo llega y con qué.
function senal(int $u, string $que, string $llego): void {
  q('UPDATE usuarios SET senal=? WHERE id=?', [json_encode(['t' => time() * 1000, 'que' => $que, 'llego' => $llego], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE), $u]);
}
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function fila(string $sql, array $p = []): ?array { return q($sql, $p)->fetch() ?: null; }

function freno(string $quien, int $max): void {
  q('DELETE FROM intentos WHERE t<?', [time() - 900]);
  if (q('SELECT COUNT(*) FROM intentos WHERE quien=?', [$quien])->fetchColumn() >= $max) falla('Demasiados intentos. Espera 15 minutos.', 429);
}
function intento(string ...$quien): void { foreach ($quien as $x) q('INSERT INTO intentos VALUES(?,?)', [$x, time()]); }

function texto(array $d, string $k, int $max): string {
  $v = $d[$k] ?? ''; if (!is_scalar($v)) falla('Dato no válido.');
  $v = (string)$v; if (!mb_check_encoding($v, 'UTF-8')) falla('Dato no válido.');
  return mb_substr(trim(preg_replace('/\p{C}+/u', ' ', $v)), 0, $max);
}
function entero(mixed $v): int { return is_int($v) && $v >= 0 && $v <= 9999999999 ? $v : falla('Monto no válido.'); }
// Entiende "$ 12.500,00", "COP 12,500.00", "12500.5" y "12.500".
function montoAtajo(mixed $v): int {
  if (!is_scalar($v)) falla('Monto no válido.');
  $s = preg_replace('/[^\d.,]/u', '', (string)$v);
  $s = preg_replace('/[.,]\d{1,2}$/', '', $s);
  $n = (int)preg_replace('/\D/', '', $s);
  return $n > 0 && $n <= 9999999999 ? $n : falla('Monto no válido.');
}
// Separa "$ 12.500,00 Café Uno" en monto y comercio: el atajo solo pega las dos variables con un espacio.
function pago(string $p): array {
  $p = trim(preg_replace('/(?<=\d)[\x{00A0}\x{202F}](?=\d{3})/u', '', $p));
  if (!preg_match('/^([^\d]*)([\d.,]+)(.*)$/us', $p, $m)) return ['', ''];
  $com = trim($m[3]); $mon = $m[1];
  if (preg_match('/^(COP|USD|EUR|US\$|€|\$)(\s+|$)(.*)$/us', $com, $x)) { $mon .= $x[1]; $com = $x[3]; }
  if (preg_match('/USD|US\$|EUR|€/u', $mon, $x)) $com = trim("(en {$x[0]}, corregir) $com");
  // Por si las variables quedaron al revés: "Café Uno $ 12.500".
  if ($com === '') $com = trim(preg_replace('/(COP|US\$|USD|EUR|€|\$)\s*$/u', '', trim($m[1])));
  return [$m[2], $com];
}
// Lo que mandó el atajo como texto "importe comercio", esté al final del enlace o en campos (cantidad, comercio) del enlace o del cuerpo.
function loQueLlego(): string {
  $p = explode('&p=', $_SERVER['QUERY_STRING'] ?? '', 2)[1] ?? '';
  $campos = [];
  if (preg_match('/^(.*?)&(?=(monto|importe|cantidad|amount|comercio|merchant)=)(.*)$/is', $p, $m)) { $p = $m[1]; parse_str($m[3], $campos); }
  $p = trim(rawurldecode(str_replace('+', ' ', $p)));
  // Si la dirección llegó cortada ("$"), manda lo que venga en el cuerpo.
  if (preg_match('/\d/', $p)) return $p;
  $b = file_get_contents('php://input', false, null, 0, 20000); $j = json_decode($b, true);
  $campos += array_diff_key($_GET, ['op' => 1, 'clave' => 1, 'p' => 1]) + $_POST + (is_array($j) ? $j : []);
  unset($campos['clave']);
  $r = ['', '', '']; $sueltos = [];
  foreach ($campos as $k => $v) {
    if (is_array($v)) $v = json_encode($v, JSON_UNESCAPED_UNICODE);
    if (!is_scalar($v) || trim((string)$v) === '') continue;
    $n = norma((string)$k);
    $i = preg_match('/^(monto|importe|cantidad|amount|valor|total|precio)$/', $n) ? 0 : (preg_match('/^(comercio|merchant|tienda|establecimiento|nombre|name|vendedor)$/', $n) ? 1 : 2);
    if ($i === 2) $sueltos[] = trim((string)$v); elseif ($r[$i] === '') $r[$i] = trim((string)$v);
  }
  // Campos sin nombre conocido: el importe es el que solo tiene moneda y cifras ("$ 12.500"), no "D1".
  foreach ($sueltos as $x) {
    if ($r[0] === '' && preg_match('/^(COP|USD|EUR|US\$|€|\$)?[\s\x{00A0}\x{202F}]*[\d.,\x{00A0}\x{202F} ]*\d[\d.,]*[\s\x{00A0}]*(COP|USD|EUR|US\$|€|\$)?$/u', $x)) $r[0] = $x;
    elseif ($r[1] === '') $r[1] = $x;
    else $r[2] = trim("$r[2] $x");
  }
  $t = trim("$r[0] $r[1]");
  if ($t === '' && !is_array($j) && !$_POST) $t = trim((string)$b);
  return $t !== '' ? $t : $p;
}
function norma(string $s): string { return strtr(mb_strtolower(trim($s)), ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ú'=>'u','ü'=>'u','ñ'=>'n']); }
function adivina(int $u, string $com): string {
  foreach (q('SELECT com,cat FROM gastos WHERE usuario=? ORDER BY t DESC LIMIT 1000', [$u]) as $g) if (norma($g['com']) === norma($com)) return $g['cat'];
  foreach (['mercado'=>'mercado|super|tienda|fruver|panader|carnicer','comer'=>'caf|restaur|almuerzo|comida|pizza|hamburg|desayuno|cena|domicilio|helad','transporte'=>'taxi|bus|metro|gasolin|parqueadero|peaje|transporte|pasaje','hogar'=>'arriendo|hogar|ferreter|aseo|mueble','servicios'=>'internet|energ|luz|agua|gas\b|celular|plan|suscrip','salud'=>'drogu|farmac|medic|gimnas|odont|salud','gustos'=>'cine|ropa|libr|bar\b|concierto|regalo|juego'] as $c => $r)
    if (preg_match("/$r/", norma($com))) return $c;
  return 'otros';
}

function clave(mixed $p): string {
  if (!is_string($p) || mb_strlen($p) < 10 || strlen($p) > 72) falla('La contraseña debe tener entre 10 y 72 caracteres.');
  return password_hash($p, PASSWORD_BCRYPT);
}
function rescate(string $c): string { return preg_replace('/[^A-Z0-9]/', '', strtoupper($c)); }
function correo(string $a, string $asunto, string $texto): void {
  $de = 'no-responder@' . parse_url(SITIO, PHP_URL_HOST);
  $ok = mail($a, mb_encode_mimeheader($asunto, 'UTF-8'), chunk_split(base64_encode($texto)), ['From' => "Sencillo <$de>", 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'], "-f$de");
  if (!$ok) error_log('sencillo: no salió el correo para restablecer');
}
// Responde ya y sigue trabajando, para que el tiempo no delate si un correo tiene cuenta.
function respondeYa(array $r): void {
  echo json_encode($r, JSON_UNESCAPED_UNICODE);
  if (function_exists('litespeed_finish_request')) litespeed_finish_request();
  elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
}

function cookie(string $v, int $vence): void {
  $s = getenv('SENCILLO_DATOS') ? false : true; // sin HTTPS solo en pruebas locales
  setcookie('sencillo', $v, ['expires' => $vence, 'path' => '/', 'secure' => $s, 'httponly' => true, 'samesite' => 'Lax']);
}
function abreSesion(int $u): void {
  $t = bin2hex(random_bytes(32)); $v = time() + 180 * 86400;
  q('DELETE FROM sesiones WHERE vence<?', [time()]);
  q('INSERT INTO sesiones VALUES(?,?,?)', [sha($t), $u, $v]);
  cookie($t, $v);
}
function yo(): array {
  $t = $_COOKIE['sencillo'] ?? '';
  return (is_string($t) && $t !== '' ? fila('SELECT u.* FROM sesiones s JOIN usuarios u ON u.id=s.usuario WHERE s.token=? AND s.vence>?', [sha($t), time()]) : null) ?? falla('Entra a tu cuenta.', 401);
}
function estado(int $id): array {
  $u = fila('SELECT * FROM usuarios WHERE id=?', [$id]); $h = null;
  if ($u['hogar']) {
    $h = fila('SELECT id,nombre,pres FROM hogares WHERE id=?', [$u['hogar']]);
    $h['miembros'] = q('SELECT id,nombre FROM usuarios WHERE hogar=? ORDER BY id', [$u['hogar']])->fetchAll();
  }
  $g = q("SELECT id,usuario quien,CASE WHEN hogar IS NULL THEN 'p' ELSE 'h' END esp,monto,com,cat,fecha,t,via FROM gastos WHERE (usuario=? AND hogar IS NULL) OR hogar=?", [$id, $u['hogar'] ?? 0])->fetchAll();
  return ['yo' => ['id' => $u['id'], 'nombre' => $u['nombre'], 'email' => $u['email'], 'dueno' => esDueno($u['id']), 'rescate' => $u['rescate'] !== null], 'pres' => $u['pres'], 'hogar' => $h, 'clave' => $u['clave'] ? $u['clave_esp'] : null, 'senal' => json_decode($u['senal'] ?? 'null'), 'gastos' => $g,
    'base' => $u['base'], 'ingresos' => q('SELECT id,monto,com,tipo,fecha,t FROM ingresos WHERE usuario=?', [$id])->fetchAll()];
}
function invitacion(string $c): ?array {
  return fila('SELECT i.*,h.nombre hogar_nombre,u.nombre de_nombre FROM invitaciones i JOIN hogares h ON h.id=i.hogar JOIN usuarios u ON u.id=i.de WHERE i.codigo=? AND i.vence>?', [sha($c), time()]);
}
// Invitación a usar Sencillo por separado, sin entrar a ningún hogar. Solo la crea la primera cuenta.
function invitacionApp(string $c): ?array {
  return fila('SELECT i.*,u.nombre de_nombre FROM invitaciones_app i JOIN usuarios u ON u.id=i.de WHERE i.codigo=? AND i.vence>?', [sha($c), time()]);
}
function esDueno(int $id): bool { return $id === (int)q('SELECT MIN(id) FROM usuarios')->fetchColumn(); }
function esInicial(string $c): bool { return hash_equals(CODIGO_INICIAL, sha($c)) && !fila('SELECT 1 FROM usuarios LIMIT 1'); }
function fecha(array $d): string {
  $f = texto($d, 'fecha', 10); $x = DateTime::createFromFormat('!Y-m-d', $f);
  if (!$x || $x->format('Y-m-d') !== $f || $f < '2000-01-01' || $f > date('Y-m-d', time() + 86400)) falla('Revisa la fecha.');
  return $f;
}
function hogarDe(array $u): int { return $u['hogar'] ?? falla('Primero crea tu hogar.'); }
// Un gasto se puede tocar si es personal de quien pregunta o de su hogar.
function gasto(array $u, mixed $id): array {
  $g = is_int($id) ? fila('SELECT * FROM gastos WHERE id=?', [$id]) : null;
  if (!$g || !($g['hogar'] === null ? $g['usuario'] === $u['id'] : $g['hogar'] === $u['hogar'])) falla('Ese gasto ya no existe.', 404);
  return $g;
}

function corre(string $op, array $d): array {
  $ip = 'ip:' . ($_SERVER['REMOTE_ADDR'] ?? '');
  switch ($op) {
    case 'atajo':
      freno($ip, 40);
      $c = texto($d, 'clave', 80);
      $u = $c === '' ? null : fila('SELECT * FROM usuarios WHERE clave=?', [sha($c)]);
      if (!$u) { intento($ip); falla('Clave no válida.', 401); }
      if (isset($d['p'])) {
        $p = is_string($d['p']) && mb_check_encoding($d['p'], 'UTF-8') ? trim($d['p']) : '';
        [$d['monto'], $d['comercio']] = pago($p);
        senal($u['id'], $d['monto'] === '' ? 'sinmonto' : 'ok', mb_substr($p, 0, 120));
        if ($d['monto'] === '') return ['ok' => true, 'mensaje' => 'Tu enlace funciona. Falta que llegue el pago: haz una compra con Apple Pay.'];
      }
      $com = texto($d, 'comercio', 60) ?: 'Pago con Apple Pay'; $m = montoAtajo($d['monto'] ?? ''); $cat = adivina($u['id'], $com);
      // Si el iPhone repite el aviso, no se anota dos veces.
      if (fila("SELECT 1 FROM gastos WHERE usuario=? AND via='atajo' AND monto=? AND com=? AND t>?", [$u['id'], $m, $com, (time() - 60) * 1000])) return ['ok' => true, 'mensaje' => 'Ese pago ya estaba anotado.'];
      q("INSERT INTO gastos(usuario,hogar,monto,com,cat,fecha,t,via) VALUES(?,?,?,?,?,?,?,'atajo')", [$u['id'], $u['clave_esp'] === 'h' ? $u['hogar'] : null, $m, $com, $cat, date('Y-m-d'), time() * 1000]);
      return ['ok' => true, 'mensaje' => 'Anotado: $ ' . number_format($m, 0, ',', '.') . " en $com"];
    case 'invitacion':
      freno($ip, 40);
      $c = texto($d, 'codigo', 80);
      if (esInicial($c)) return ['inicial' => true];
      if ($i = invitacionApp($c)) return ['de' => $i['de_nombre']];
      if (!$i = invitacion($c)) { intento($ip); falla('Esta invitación ya se usó o venció. Pide una nueva.', 404); }
      return ['hogar' => $i['hogar_nombre'], 'de' => $i['de_nombre']];
    case 'registrar':
      freno($ip, 40);
      $c = texto($d, 'codigo', 80); $n = texto($d, 'nombre', 40); $e = mb_strtolower(texto($d, 'email', 160)); 
      if ($n === '') falla('Escribe tu nombre.');
      if (!filter_var($e, FILTER_VALIDATE_EMAIL)) falla('Revisa el correo.');
      $hash = clave($d['pass'] ?? '');
      db()->exec('BEGIN IMMEDIATE');
      try {
        $h = null;
        if (!esInicial($c) && !invitacionApp($c)) {
          if (!$i = invitacion($c)) falla('Esta invitación ya se usó o venció. Pide una nueva.', 404);
          $h = $i['hogar'];
        }
        if (fila('SELECT 1 FROM usuarios WHERE email=?', [$e])) falla('Ese correo ya tiene cuenta. Entra con tu contraseña y abre otra vez la invitación.');
        q('INSERT INTO usuarios(email,nombre,pass,hogar) VALUES(?,?,?,?)', [$e, $n, $hash, $h]);
        $id = (int)db()->lastInsertId();
        q('DELETE FROM invitaciones WHERE codigo=?', [sha($c)]); q('DELETE FROM invitaciones_app WHERE codigo=?', [sha($c)]);
        db()->exec('COMMIT');
      } catch (Throwable $x) { db()->exec('ROLLBACK'); if ($x instanceof Falla) intento($ip); throw $x; }
      abreSesion($id);
      return estado($id);
    case 'entrar':
      $e = mb_strtolower(texto($d, 'email', 160)); $p = $d['pass'] ?? '';
      freno($ip, 40); freno("$ip|$e", 8);
      $u = fila('SELECT * FROM usuarios WHERE email=?', [$e]);
      $ok = password_verify(is_string($p) ? $p : '', $u['pass'] ?? '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG');
      if (!$u || !$ok) { intento($ip, "$ip|$e"); falla('Correo o contraseña incorrectos.', 403); }
      abreSesion($u['id']);
      return estado($u['id']);
    case 'olvide':
      if (!CORREO && !getenv('SENCILLO_CORREO')) falla('Usa tu código de recuperación.');
      $e = mb_strtolower(texto($d, 'email', 160));
      if (!filter_var($e, FILTER_VALIDATE_EMAIL)) falla('Revisa el correo.');
      freno($ip, 40); freno("olvide|$e", 3); intento($ip, "olvide|$e");
      $u = fila('SELECT id,nombre,email FROM usuarios WHERE email=?', [$e]);
      respondeYa(['ok' => true]);
      if ($u) {
        $c = bin2hex(random_bytes(16));
        q('DELETE FROM restablecer WHERE vence<?', [time()]);
        q('INSERT INTO restablecer VALUES(?,?,?)', [sha($c), $u['id'], time() + 3600]);
        correo($u['email'], 'Cambia tu contraseña de Sencillo', "Hola, {$u['nombre']}:\n\nAbre este enlace para poner una contraseña nueva. Sirve una vez y vence en una hora.\n\n" . SITIO . "/#r-$c\n\nSi no lo pediste, ignora este correo: tu contraseña sigue igual.\n");
      }
      exit;
    // Cambia la contraseña con el código que la persona guardó. Sirve una vez.
    case 'rescatar':
      $e = mb_strtolower(texto($d, 'email', 160)); $c = sha(rescate(texto($d, 'codigo', 80)));
      freno($ip, 40); freno("rescate|$e", 8);
      $u = fila('SELECT id FROM usuarios WHERE email=? AND rescate=?', [$e, $c]);
      if (!$u) { intento($ip, "rescate|$e"); falla('El correo o el código no coinciden.', 403); }
      $hash = clave($d['pass'] ?? '');
      db()->exec('BEGIN IMMEDIATE');
      try {
        if (!q('UPDATE usuarios SET pass=?,rescate=NULL WHERE id=? AND rescate=?', [$hash, $u['id'], $c])->rowCount()) falla('Ese código ya se usó.', 403);
        q('DELETE FROM sesiones WHERE usuario=?', [$u['id']]);
        db()->exec('COMMIT');
      } catch (Throwable $x) { db()->exec('ROLLBACK'); throw $x; }
      abreSesion($u['id']);
      return estado($u['id']);
    case 'restablecer':
      freno($ip, 40);
      $c = sha(texto($d, 'codigo', 80));
      $r = fila('SELECT usuario FROM restablecer WHERE codigo=? AND vence>?', [$c, time()]);
      if (!$r) { intento($ip); falla('Este enlace ya se usó o venció. Pide uno nuevo.', 404); }
      $hash = clave($d['pass'] ?? '');
      db()->exec('BEGIN IMMEDIATE');
      try {
        if (!q('DELETE FROM restablecer WHERE codigo=?', [$c])->rowCount()) falla('Este enlace ya se usó o venció. Pide uno nuevo.', 404);
        q('DELETE FROM restablecer WHERE usuario=?', [$r['usuario']]);
        q('UPDATE usuarios SET pass=? WHERE id=?', [$hash, $r['usuario']]);
        q('DELETE FROM sesiones WHERE usuario=?', [$r['usuario']]);
        db()->exec('COMMIT');
      } catch (Throwable $x) { db()->exec('ROLLBACK'); throw $x; }
      abreSesion($r['usuario']);
      return estado($r['usuario']);
    case 'salir':
      q('DELETE FROM sesiones WHERE token=?', [sha((string)($_COOKIE['sencillo'] ?? ''))]); cookie('', 1);
      return ['ok' => true];
  }
  $u = yo(); $id = $u['id']; $esp = ($d['esp'] ?? 'p') === 'h' ? 'h' : 'p'; $extra = [];
  switch ($op) {
    case 'estado': break;
    case 'guardar':
      $m = entero($d['monto'] ?? null) ?: falla('Escribe el monto.');
      $f = fecha($d);
      if (!in_array($d['cat'] ?? '', CATS, true)) falla('Elige una categoría.');
      $h = null; $quien = $id;
      if ($esp === 'h') {
        $h = hogarDe($u); $quien = $d['quien'] ?? $id;
        if (!is_int($quien) || !fila('SELECT 1 FROM usuarios WHERE id=? AND hogar=?', [$quien, $h])) falla('Elige quién pagó.');
      }
      $v = [$quien, $h, $m, texto($d, 'com', 60), $d['cat'], $f];
      if (isset($d['id'])) {
        $g = gasto($u, $d['id']);
        if ($h === null && $g['usuario'] !== $id) falla('Solo quien pagó puede pasar este gasto a Personal.', 403);
        q('UPDATE gastos SET usuario=?,hogar=?,monto=?,com=?,cat=?,fecha=? WHERE id=?', [...$v, $g['id']]);
      } else q('INSERT INTO gastos(usuario,hogar,monto,com,cat,fecha,t,via) VALUES(?,?,?,?,?,?,?,?)', [...$v, (int)(microtime(true) * 1000), ($d['via'] ?? '') === 'atajo' ? 'atajo' : 'manual']);
      break;
    case 'borrar': q('DELETE FROM gastos WHERE id=?', [gasto($u, $d['id'] ?? null)['id']]); break;
    case 'ingreso':
      $m = entero($d['monto'] ?? null) ?: falla('Escribe el monto.');
      if (!in_array($d['tipo'] ?? '', TIPOS, true)) falla('Elige de dónde viene.');
      $v = [$m, texto($d, 'com', 60), $d['tipo'], fecha($d)];
      if (isset($d['id'])) {
        if (!is_int($d['id']) || !q('UPDATE ingresos SET monto=?,com=?,tipo=?,fecha=? WHERE id=? AND usuario=?', [...$v, $d['id'], $id])->rowCount()) falla('Ese ingreso ya no existe.', 404);
      } else q('INSERT INTO ingresos(monto,com,tipo,fecha,usuario,t) VALUES(?,?,?,?,?,?)', [...$v, $id, (int)(microtime(true) * 1000)]);
      break;
    case 'borrarIngreso':
      if (!is_int($d['id'] ?? null) || !q('DELETE FROM ingresos WHERE id=? AND usuario=?', [$d['id'], $id])->rowCount()) falla('Ese ingreso ya no existe.', 404);
      break;
    // Total = base + ingresos - gastos que pagó la persona. Fijarlo calcula la base, así todo cambio posterior lo mueve.
    case 'total':
      q('UPDATE usuarios SET base=? - (SELECT COALESCE(SUM(monto),0) FROM ingresos WHERE usuario=?) + (SELECT COALESCE(SUM(monto),0) FROM gastos WHERE usuario=?) WHERE id=?', [entero($d['monto'] ?? null), $id, $id, $id]);
      break;
    case 'presupuesto':
      $m = entero($d['monto'] ?? null);
      if ($esp === 'h') q('UPDATE hogares SET pres=? WHERE id=?', [$m, hogarDe($u)]); else q('UPDATE usuarios SET pres=? WHERE id=?', [$m, $id]);
      break;
    case 'crearHogar':
      db()->exec('BEGIN IMMEDIATE');
      try {
        if (fila('SELECT 1 FROM usuarios WHERE id=? AND hogar IS NOT NULL', [$id])) falla('Ya tienes un hogar.');
        q('INSERT INTO hogares(nombre) VALUES(?)', [texto($d, 'nombre', 40) ?: 'Hogar']);
        q('UPDATE usuarios SET hogar=? WHERE id=?', [(int)db()->lastInsertId(), $id]);
        db()->exec('COMMIT');
      } catch (Throwable $x) { db()->exec('ROLLBACK'); throw $x; }
      break;
    case 'invitar':
      $h = hogarDe($u); $c = bin2hex(random_bytes(16));
      q('DELETE FROM invitaciones WHERE hogar=? OR vence<?', [$h, time()]);
      q('INSERT INTO invitaciones VALUES(?,?,?,?)', [sha($c), $h, $id, time() + 7 * 86400]);
      $extra = ['codigo' => $c]; break;
    case 'invitarApp':
      if (!esDueno($id)) falla('Solo quien administra Sencillo puede invitar a otras personas.', 403);
      $c = bin2hex(random_bytes(16));
      q('DELETE FROM invitaciones_app WHERE vence<?', [time()]);
      q('INSERT INTO invitaciones_app VALUES(?,?,?)', [sha($c), $id, time() + 7 * 86400]);
      $extra = ['codigo' => $c]; break;
    case 'unirse':
      if (invitacionApp(texto($d, 'codigo', 80))) falla('Ya tienes cuenta. Ese enlace es para otra persona y sigue sirviendo.');
      if ($u['hogar']) falla('Ya haces parte de un hogar.');
      $c = texto($d, 'codigo', 80);
      if (!$i = invitacion($c)) falla('Esta invitación ya se usó o venció. Pide una nueva.', 404);
      if (q('DELETE FROM invitaciones WHERE codigo=?', [sha($c)])->rowCount()) q('UPDATE usuarios SET hogar=? WHERE id=?', [$i['hogar'], $id]);
      break;
    case 'clave':
      if ($esp === 'h') hogarDe($u);
      $c = bin2hex(random_bytes(16)); q('UPDATE usuarios SET clave=?,clave_esp=?,senal=NULL WHERE id=?', [sha($c), $esp, $id]);
      $extra = ['nueva' => $c]; break;
    case 'crearRescate':
      $a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $c = '';
      for ($i = 0; $i < 16; $i++) $c .= $a[random_int(0, 31)];
      q('UPDATE usuarios SET rescate=? WHERE id=?', [sha($c), $id]);
      $extra = ['rescate' => implode('-', str_split($c, 4))]; break;
    case 'anularClave': q('UPDATE usuarios SET clave=NULL WHERE id=?', [$id]); break;
    default: falla('Operación desconocida.', 404);
  }
  return estado($id) + $extra;
}

try {
  // El atajo abre un enlace simple, con cualquier método. Lo que va después de &p= se lee completo, aunque el comercio tenga & o #.
  if (($_GET['op'] ?? '') === 'atajo' && isset($_GET['clave'])) {
    echo json_encode(corre('atajo', ['clave' => is_string($_GET['clave']) && preg_match('/^[0-9a-f]{32}/', $_GET['clave'], $k) ? $k[0] : '', 'p' => loQueLlego()]), JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
  }
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') falla('Usa POST.', 405);
  // Un formulario de otro sitio no puede mandar JSON sin permiso previo del navegador.
  if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) falla('Usa JSON.', 415);
  $b = file_get_contents('php://input', false, null, 0, 20000);
  $d = json_decode($b, true);
  if (!is_array($d)) falla('Datos no válidos.');
  echo json_encode(corre((string)($_GET['op'] ?? ''), $d), JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
} catch (Falla $e) {
  http_response_code($e->getCode()); echo json_encode(['error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
  error_log('sencillo: ' . $e->getMessage()); http_response_code(500); echo '{"error":"Algo falló en el servidor. Intenta otra vez."}';
}
