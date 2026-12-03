<?php
/*
 * enviar.php · Formulário de contato do site da Remo Polímeros
 *
 * Recebe o POST do formulário de contato.html e envia a solicitação por e-mail
 * em texto puro (UTF-8). Responde sempre em JSON:
 *   {"ok":true}  ou  {"ok":false,"erro":"mensagem em português"}
 * Status HTTP: 200 (ok), 400 (dados inválidos), 405 (método diferente de POST),
 * 429 (limite de envios por IP), 500 (falha no envio).
 *
 * COMO TROCAR O DESTINATÁRIO E O REMETENTE
 *   Edite só as constantes logo abaixo deste comentário:
 *   - REMO_TO: caixa que recebe as solicitações do site. Para mandar a mais de
 *     uma caixa, separe os endereços por vírgula, ex.: 'a@remopolimeros.com.br, b@remopolimeros.com.br'.
 *   - REMO_FROM: endereço que aparece como remetente. Precisa ser de um domínio
 *     autorizado a enviar pela hospedagem (SPF). O SPF de remopolimeros.com.br só
 *     autoriza o Microsoft 365, por isso o remetente usa o domínio técnico da
 *     hospedagem Locaweb. Se o SPF do domínio passar a incluir a Locaweb, dá para
 *     trocar por algo como 'site@remopolimeros.com.br'.
 *   - REMO_FROM_NAME: nome que aparece como remetente na caixa de entrada.
 *   O e-mail do visitante vai no Reply-To: basta clicar em "Responder".
 *   Nenhum dado digitado no formulário é usado como destinatário.
 *
 * CAMPOS ACEITOS (name ou chave JSON; os nomes seguem os ids de contato.html)
 *   tipo (obrigatório): amostra, sob-medida, cotacao, documentacao, suporte, outro
 *   nome, empresa, email (obrigatórios), tel, cidade, uf, msg
 *   lgpd (obrigatório: "on", "1", "true" ou "sim")
 *   Extras por assunto: am-linha, am-ref (amostra); sm-peca, sm-proc (sob-medida);
 *   ct-linha, ct-vol (cotacao); doc (documentacao); sp-linha (suporte)
 *   Proteção: website (honeypot, deve vir vazio); t0 (Date.now() de quando a
 *   página abriu); dt (opcional: milissegundos entre abrir a página e enviar,
 *   medido no navegador; se vier, vale no lugar de t0 e não sofre com relógio errado)
 *   pagina (opcional): endereço da página de origem; sem ele, usa o Referer.
 *
 * Compatível com PHP 7.4 (hospedagem compartilhada Locaweb).
 */

define('REMO_TO', 'remo@remopolimeros.com.br');
define('REMO_FROM', 'formulario@remopolimeros1.hospedagemdesites.ws');
define('REMO_FROM_NAME', 'Site Remo Polímeros');

// Limite de envios por IP
define('REMO_LIMITE_ENVIOS', 5);
define('REMO_LIMITE_JANELA', 3600); // segundos (1 hora)

// Tempo mínimo entre abrir a página e enviar (abaixo disso, trata como robô)
define('REMO_TEMPO_MINIMO_MS', 3000);

// Tamanho máximo do corpo da requisição (bytes)
define('REMO_MAX_CORPO', 65536);

// Cópia de segurança de cada mensagem, fora da pasta pública (um arquivo por mês).
// Serve para nada se perder se o e-mail falhar ou cair no spam. Arquivos com mais
// de REMO_COPIA_MESES meses são apagados automaticamente.
define('REMO_COPIA_PASTA', 'mensagens-site');
define('REMO_COPIA_MESES', 12);

if (function_exists('mb_internal_encoding')) {
    mb_internal_encoding('UTF-8');
}

// ---------------------------------------------------------------------------
// Respostas
// ---------------------------------------------------------------------------

function remo_responder($status, $dados)
{
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
    }
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function remo_ok()
{
    remo_responder(200, array('ok' => true));
}

function remo_erro($status, $mensagem)
{
    remo_responder($status, array('ok' => false, 'erro' => $mensagem));
}

// ---------------------------------------------------------------------------
// Texto
// ---------------------------------------------------------------------------

function remo_tamanho($texto)
{
    return function_exists('mb_strlen') ? mb_strlen($texto, 'UTF-8') : strlen(utf8_decode($texto));
}

// Linha única: sem \r, \n nem outros caracteres de controle (vale para tudo que vai a cabeçalho)
function remo_linha($texto)
{
    $texto = str_replace(array("\r\n", "\r", "\n", "\t"), ' ', $texto);
    $texto = preg_replace('/[\x00-\x1F\x7F]/u', '', $texto);
    return trim(preg_replace('/ {2,}/', ' ', (string) $texto));
}

// Texto de várias linhas (mensagem): mantém \n, tira o resto dos caracteres de controle
function remo_bloco($texto)
{
    $texto = str_replace(array("\r\n", "\r"), "\n", $texto);
    $texto = preg_replace('/[\x00-\x08\x0B-\x1F\x7F]/u', '', $texto);
    return trim((string) $texto);
}

// Lê o primeiro campo existente entre os nomes aceitos; só aceita texto (nada de listas)
function remo_campo($dados, $nomes)
{
    foreach ($nomes as $nome) {
        if (isset($dados[$nome]) && is_scalar($dados[$nome])) {
            $valor = (string) $dados[$nome];
            if (!preg_match('//u', $valor)) {
                return null; // UTF-8 inválido
            }
            return $valor;
        }
    }
    return '';
}

// Codifica um texto para cabeçalho de e-mail (Subject, nome do remetente)
function remo_cabecalho_utf8($texto)
{
    $texto = remo_linha($texto);
    if (!preg_match('/[^\x20-\x7E]/', $texto)) {
        return $texto;
    }
    if (function_exists('mb_encode_mimeheader')) {
        return mb_encode_mimeheader($texto, 'UTF-8', 'B', "\r\n");
    }
    return '=?UTF-8?B?' . base64_encode($texto) . '?=';
}

// ---------------------------------------------------------------------------
// Cópia de segurança das mensagens (JSON Lines, fora do público)
// ---------------------------------------------------------------------------

function remo_guardar_copia($assunto, $corpo, $enviado)
{
    $base = dirname(__DIR__);
    if (!is_dir($base) || !is_writable($base)) {
        error_log('enviar.php: sem pasta fora do público para a cópia das mensagens');
        return;
    }
    $pasta = $base . '/' . REMO_COPIA_PASTA;
    if (!is_dir($pasta) && !@mkdir($pasta, 0700)) {
        error_log('enviar.php: não foi possível criar ' . $pasta);
        return;
    }
    $quando = new DateTime('now', new DateTimeZone('America/Sao_Paulo'));
    $linha = json_encode(array(
        'data' => $quando->format('c'),
        'enviado_por_email' => (bool) $enviado,
        'assunto' => $assunto,
        'mensagem' => $corpo,
    ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($linha === false) {
        return;
    }
    @file_put_contents($pasta . '/' . $quando->format('Y-m') . '.jsonl', $linha . "\n", FILE_APPEND | LOCK_EX);
    // Apaga cópias mais antigas que o prazo
    $limite = $quando->modify('-' . REMO_COPIA_MESES . ' months')->format('Y-m');
    $arquivos = glob($pasta . '/*.jsonl');
    foreach (($arquivos ? $arquivos : array()) as $arq) {
        if (basename($arq, '.jsonl') < $limite) {
            @unlink($arq);
        }
    }
}

// ---------------------------------------------------------------------------
// Limite de envios por IP (arquivo JSON com flock)
// ---------------------------------------------------------------------------

function remo_pasta_limite()
{
    $fora_do_publico = dirname(__DIR__) . '/tmp';
    if (is_dir($fora_do_publico) && is_writable($fora_do_publico)) {
        return $fora_do_publico;
    }
    return sys_get_temp_dir();
}

// Devolve true se o IP ainda pode enviar (e já registra este envio); false se passou do limite.
// Se o arquivo não puder ser aberto, deixa passar (o envio não para por falha do controle) e registra no log.
function remo_limite_ok($ip)
{
    $arquivo = rtrim(remo_pasta_limite(), '/\\') . '/remo-formulario-limite.json';
    $fp = @fopen($arquivo, 'c+');
    if ($fp === false) {
        error_log('enviar.php: não foi possível abrir ' . $arquivo);
        return true;
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        error_log('enviar.php: não foi possível travar ' . $arquivo);
        return true;
    }

    $conteudo = stream_get_contents($fp);
    $registros = json_decode((string) $conteudo, true);
    if (!is_array($registros)) {
        $registros = array();
    }

    $agora = time();
    $limite = $agora - REMO_LIMITE_JANELA;
    // O IP é guardado só como hash (não fica o IP em texto no servidor)
    $chave = hash('sha256', 'remo-form|' . $ip);

    // Limpa envios fora da janela de todos os IPs
    foreach ($registros as $k => $lista) {
        $validos = array();
        if (is_array($lista)) {
            foreach ($lista as $ts) {
                if (is_int($ts) && $ts > $limite) {
                    $validos[] = $ts;
                }
            }
        }
        if ($validos) {
            $registros[$k] = $validos;
        } else {
            unset($registros[$k]);
        }
    }

    $permitido = !isset($registros[$chave]) || count($registros[$chave]) < REMO_LIMITE_ENVIOS;
    if ($permitido) {
        $registros[$chave][] = $agora;
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($registros));
        fflush($fp);
    }

    flock($fp, LOCK_UN);
    fclose($fp);
    return $permitido;
}

// ---------------------------------------------------------------------------
// 1. Método e tipo de conteúdo
// ---------------------------------------------------------------------------

$metodo = isset($_SERVER['REQUEST_METHOD']) ? strtoupper($_SERVER['REQUEST_METHOD']) : '';
if ($metodo !== 'POST') {
    if (!headers_sent()) {
        header('Allow: POST');
    }
    remo_erro(405, 'Método não permitido. Use o formulário da página de contato.');
}

$tamanho_corpo = isset($_SERVER['CONTENT_LENGTH']) ? (int) $_SERVER['CONTENT_LENGTH'] : 0;
if ($tamanho_corpo > REMO_MAX_CORPO) {
    remo_erro(400, 'A solicitação é grande demais. Encurte a mensagem e tente de novo.');
}

$tipo_conteudo = isset($_SERVER['CONTENT_TYPE']) ? strtolower(trim($_SERVER['CONTENT_TYPE'])) : '';
$tipo_base = trim(explode(';', $tipo_conteudo)[0]);

if ($tipo_base === 'application/json') {
    $bruto = file_get_contents('php://input', false, null, 0, REMO_MAX_CORPO + 1);
    if ($bruto === false || strlen($bruto) > REMO_MAX_CORPO) {
        remo_erro(400, 'A solicitação é grande demais. Encurte a mensagem e tente de novo.');
    }
    $dados = json_decode($bruto, true);
    if (!is_array($dados)) {
        remo_erro(400, 'Não foi possível ler os dados enviados. Recarregue a página e tente de novo.');
    }
} elseif ($tipo_base === 'application/x-www-form-urlencoded' || $tipo_base === 'multipart/form-data') {
    $dados = $_POST;
} else {
    remo_erro(400, 'Formato de envio não aceito. Use o formulário da página de contato.');
}

// ---------------------------------------------------------------------------
// 2. Proteção contra robôs: finge sucesso e descarta
// ---------------------------------------------------------------------------

$honeypot = remo_campo($dados, array('website'));
if ($honeypot === null || trim($honeypot) !== '') {
    remo_ok();
}

// Tempo entre abrir a página e enviar. "dt" (medido no navegador) tem preferência;
// sem ele, usa "t0" contra o relógio do servidor. Diferença negativa = relógio do
// visitante adiantado: não descarta, porque não dá para medir.
$dt = remo_campo($dados, array('dt'));
$t0 = remo_campo($dados, array('t0'));
if ($dt !== null && $dt !== '' && is_numeric($dt)) {
    if ((float) $dt < REMO_TEMPO_MINIMO_MS) {
        remo_ok();
    }
} elseif ($t0 !== null && $t0 !== '' && is_numeric($t0)) {
    $decorrido = microtime(true) * 1000 - (float) $t0;
    if ($decorrido >= 0 && $decorrido < REMO_TEMPO_MINIMO_MS) {
        remo_ok();
    }
} else {
    // Sem t0 nem dt: o formulário do site sempre manda; quem não manda é envio direto (robô)
    remo_ok();
}

// ---------------------------------------------------------------------------
// 3. Leitura e validação dos campos
// ---------------------------------------------------------------------------

$ASSUNTOS = array(
    'amostra'      => 'Solicitar amostra de cor',
    'sob-medida'   => 'Desenvolver um material sob medida',
    'cotacao'      => 'Cotação de produto do portfólio',
    'documentacao' => 'Documentação e certificados',
    'suporte'      => 'Suporte técnico',
    'outro'        => 'Outro assunto',
);

$DOCUMENTOS = array(
    'iso'       => 'Certificado ISO 9001:2015',
    'ambiental' => 'Documentação ambiental',
    'ficha'     => 'Ficha técnica de produto',
    'outro'     => 'Outro documento',
);

// Campos extras de cada assunto: rótulo => nomes aceitos
$EXTRAS = array(
    'amostra'      => array('Linha' => array('am-linha', 'am_linha'), 'Referência de cor' => array('am-ref', 'am_ref')),
    'sob-medida'   => array('Aplicação ou peça' => array('sm-peca', 'sm_peca'), 'Processo' => array('sm-proc', 'sm_proc')),
    'cotacao'      => array('Linha ou grade' => array('ct-linha', 'ct_linha'), 'Volume mensal estimado' => array('ct-vol', 'ct_vol')),
    'documentacao' => array('Documento' => array('doc')),
    'suporte'      => array('Linha ou grade em uso' => array('sp-linha', 'sp_linha')),
    'outro'        => array(),
);

// Campos comuns: chave => array(nomes aceitos, tamanho máximo, rótulo)
$CAMPOS = array(
    'nome'    => array(array('nome'), 120, 'Nome'),
    'empresa' => array(array('empresa'), 160, 'Empresa'),
    'email'   => array(array('email', 'e-mail'), 160, 'E-mail'),
    'tel'     => array(array('tel', 'telefone'), 40, 'Telefone'),
    'cidade'  => array(array('cidade'), 120, 'Cidade'),
    'uf'      => array(array('uf'), 2, 'UF'),
);
define('REMO_MAX_EXTRA', 200);
define('REMO_MAX_MENSAGEM', 5000);

$v = array();
foreach ($CAMPOS as $chave => $def) {
    $bruto = remo_campo($dados, $def[0]);
    if ($bruto === null) {
        remo_erro(400, 'O campo ' . $def[2] . ' tem caracteres inválidos.');
    }
    $v[$chave] = remo_linha($bruto);
    if (remo_tamanho($v[$chave]) > $def[1]) {
        remo_erro(400, 'O campo ' . $def[2] . ' passou do limite de ' . $def[1] . ' caracteres.');
    }
}
$v['uf'] = strtoupper($v['uf']);

$mensagem = remo_campo($dados, array('msg', 'mensagem'));
if ($mensagem === null) {
    remo_erro(400, 'A mensagem tem caracteres inválidos.');
}
$mensagem = remo_bloco($mensagem);
if (remo_tamanho($mensagem) > REMO_MAX_MENSAGEM) {
    remo_erro(400, 'A mensagem passou do limite de ' . REMO_MAX_MENSAGEM . ' caracteres.');
}

$tipo = remo_linha((string) remo_campo($dados, array('tipo', 'assunto')));
if (!isset($ASSUNTOS[$tipo])) {
    remo_erro(400, 'Escolha o assunto da solicitação.');
}
if ($v['nome'] === '') {
    remo_erro(400, 'Informe seu nome.');
}
if ($v['empresa'] === '') {
    remo_erro(400, 'Informe a empresa.');
}
if ($v['email'] === '' || filter_var($v['email'], FILTER_VALIDATE_EMAIL) === false) {
    remo_erro(400, 'Informe um e-mail válido.');
}

$lgpd = strtolower(remo_linha((string) remo_campo($dados, array('lgpd'))));
if (!in_array($lgpd, array('on', '1', 'true', 'sim', 'yes'), true)) {
    remo_erro(400, 'Para enviar, aceite a Política de Privacidade (LGPD).');
}

// Extras só do assunto escolhido
$extras = array();
foreach ($EXTRAS[$tipo] as $rotulo => $nomes) {
    $bruto = remo_campo($dados, $nomes);
    if ($bruto === null) {
        remo_erro(400, 'O campo ' . $rotulo . ' tem caracteres inválidos.');
    }
    $valor = remo_linha($bruto);
    if (remo_tamanho($valor) > REMO_MAX_EXTRA) {
        remo_erro(400, 'O campo ' . $rotulo . ' passou do limite de ' . REMO_MAX_EXTRA . ' caracteres.');
    }
    if ($tipo === 'documentacao' && isset($DOCUMENTOS[$valor])) {
        $valor = $DOCUMENTOS[$valor];
    }
    $extras[$rotulo] = $valor;
}

// Página de origem: campo "pagina" ou o Referer
$pagina = remo_linha((string) remo_campo($dados, array('pagina')));
if ($pagina === '' && isset($_SERVER['HTTP_REFERER'])) {
    $pagina = remo_linha((string) $_SERVER['HTTP_REFERER']);
}
if (remo_tamanho($pagina) > 300) {
    $pagina = function_exists('mb_substr') ? mb_substr($pagina, 0, 300, 'UTF-8') : substr($pagina, 0, 300);
}

$ip = isset($_SERVER['REMOTE_ADDR']) ? remo_linha((string) $_SERVER['REMOTE_ADDR']) : '';
if (filter_var($ip, FILTER_VALIDATE_IP) === false) {
    $ip = 'desconhecido';
}

// ---------------------------------------------------------------------------
// 4. Limite de envios por IP
// ---------------------------------------------------------------------------

if (!remo_limite_ok($ip)) {
    if (!headers_sent()) {
        header('Retry-After: ' . REMO_LIMITE_JANELA);
    }
    remo_erro(429, 'Recebemos várias solicitações deste endereço na última hora. Tente de novo mais tarde ou escreva para ' . REMO_TO . '.');
}

// ---------------------------------------------------------------------------
// 5. Montagem e envio do e-mail
// ---------------------------------------------------------------------------

try {
    $quando = new DateTime('now', new DateTimeZone('America/Sao_Paulo'));
    $data_hora = $quando->format('d/m/Y H:i:s') . ' (horário de São Paulo)';
} catch (Exception $e) {
    $data_hora = gmdate('d/m/Y H:i:s') . ' (UTC)';
}

$vazio = function ($texto) {
    return $texto === '' ? '(não informado)' : $texto;
};

$linhas = array();
$linhas[] = 'Nova solicitação pelo formulário de contato do site.';
$linhas[] = '';
$linhas[] = 'Assunto: ' . $ASSUNTOS[$tipo];
foreach ($extras as $rotulo => $valor) {
    $linhas[] = $rotulo . ': ' . $vazio($valor);
}
$linhas[] = '';
$linhas[] = 'Nome: ' . $v['nome'];
$linhas[] = 'Empresa: ' . $v['empresa'];
$linhas[] = 'E-mail: ' . $v['email'];
$linhas[] = 'Telefone: ' . $vazio($v['tel']);
$linhas[] = 'Cidade: ' . $vazio($v['cidade']);
$linhas[] = 'UF: ' . $vazio($v['uf']);
$linhas[] = '';
$linhas[] = 'Mensagem:';
$linhas[] = $vazio($mensagem);
$linhas[] = '';
$linhas[] = 'Aceite da Política de Privacidade (LGPD): sim';
$linhas[] = '';
$linhas[] = '----';
$linhas[] = 'Enviado em: ' . $data_hora;
$linhas[] = 'IP: ' . $ip;
$linhas[] = 'Página de origem: ' . $vazio($pagina);
$linhas[] = 'Para responder, use "Responder": a resposta vai para ' . $v['email'] . '.';

$corpo = implode("\r\n", $linhas);
// Base64 em linhas de 76 caracteres: o texto chega íntegro mesmo com acentos e linhas longas
$corpo_codificado = rtrim(chunk_split(base64_encode($corpo), 76, "\r\n"));

$quem = $v['empresa'] !== '' ? $v['empresa'] : $v['nome'];
$assunto = remo_cabecalho_utf8('[Site] ' . $ASSUNTOS[$tipo] . ' · ' . $quem);

$destinatario = remo_linha(REMO_TO);
$remetente = remo_linha(REMO_FROM);
$responder_para = remo_linha($v['email']);

$cabecalhos = array(
    'From: ' . remo_cabecalho_utf8(REMO_FROM_NAME) . ' <' . $remetente . '>',
    'Reply-To: ' . $responder_para,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    'X-Mailer: Site Remo Polimeros',
);

$enviado = @mail($destinatario, $assunto, $corpo_codificado, implode("\r\n", $cabecalhos), '-f' . $remetente);

remo_guardar_copia($assunto, $corpo, $enviado);

if (!$enviado) {
    error_log('enviar.php: mail() retornou false');
    remo_erro(500, 'Não foi possível enviar agora. Tente de novo em alguns minutos ou escreva para ' . REMO_TO . '.');
}

remo_ok();
