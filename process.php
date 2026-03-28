<?php
require_once('tcpdf/tcpdf.php');
require_once('fpdi/src/autoload.php');
use setasign\Fpdi\TcpdfFpdi;

ini_set('memory_limit', '1024M');
set_time_limit(300);

$uploadDir = __DIR__ . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR;
if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);

// Limpeza de arquivo individual
if (isset($_GET['delete'])) {
    $file = $uploadDir . basename($_GET['delete']);
    if (file_exists($file)) @unlink($file);
    exit;
}

$gsExecutable = '"C:\\Program Files (x86)\\gs\\gs10.07.0\\bin\\gswin32c.exe"';
$files = [];
$cleanupQueue = [];

// Recebe os arquivos enviados
if (isset($_FILES['pdfs'])) {
    foreach ($_FILES['pdfs']['tmp_name'] as $key => $tmpName) {
        $name = "temp_" . uniqid() . ".pdf";
        $dest = $uploadDir . $name;
        if (move_uploaded_file($tmpName, $dest)) {
            $files[$key] = $dest;
            $cleanupQueue[] = $dest;
        }
    }
}

$ordem = json_decode($_POST['ordem'] ?? '[]', true);
$pdf = new TcpdfFpdi();
$pdf->setPrintHeader(false); 
$pdf->setPrintFooter(false);
$a4W = 210; 
$a4H = 297;

try {
    foreach ($ordem as $item) {
        $filePath = $files[(int)$item['fileIndex']];
        $pageNo = (int)$item['page'];
        $rot = (int)$item['rotation'];
        
        try {
            $pdf->setSourceFile($filePath);
        } catch (Exception $e) {
            // Tenta reparar PDF se versão for incompatível (>1.4)
            $fixedPath = $filePath . "_v14.pdf";
            shell_exec("$gsExecutable -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dNOPAUSE -dQUIET -dBATCH -sOutputFile=\"$fixedPath\" \"$filePath\" 2>&1");
            $pdf->setSourceFile($fixedPath);
            $cleanupQueue[] = $fixedPath;
        }

        $tplId = $pdf->importPage($pageNo);
        $size = $pdf->getTemplateSize($tplId);
        
        // Determina orientação final baseada no aspecto original e rotação
        $isLandscape = ($rot == 90 || $rot == 270) ? ($size['width'] < $size['height']) : ($size['width'] > $size['height']);
        $tw = $isLandscape ? $a4H : $a4W;
        $th = $isLandscape ? $a4W : $a4H;
        
        $pdf->AddPage($isLandscape ? 'L' : 'P', [$tw, $th]);
        
        // Ajuste proporcional para caber na página A4
        $scale = min($tw / $size['width'], $th / $size['height']);
        $newW = $size['width'] * $scale;
        $newH = $size['height'] * $scale;
        $dx = ($tw - $newW) / 2;
        $dy = ($th - $newH) / 2;

        if ($rot != 0) $pdf->Rotate($rot * -1, $tw / 2, $th / 2);
        $pdf->useTemplate($tplId, $dx, $dy, $newW, $newH);
        if ($rot != 0) $pdf->Rotate(0);
    }

    $finalName = 'final_' . time() . '.pdf';
    $pdf->Output($uploadDir . $finalName, 'F');
    
    // Limpa temporários
    foreach ($cleanupQueue as $f) { if (file_exists($f)) @unlink($f); }
    echo $finalName;

} catch (Exception $e) { 
    header("HTTP/1.1 500 Internal Server Error"); 
    echo $e->getMessage(); 
}