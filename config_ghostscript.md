# Guia de Configuração: Ghostscript + XAMPP (Windows 10)

Este guia detalha como configurar o Ghostscript para resolver erros de compressão de PDF (FPDI) em aplicações PHP rodando no XAMPP.

---

## 1. Instalação e Variáveis de Ambiente

### Passo A: Localizar as Pastas
Certifique-se de que o Ghostscript está instalado no caminho:
`C:\Program Files (x86)\gs\gs10.07.0\`

### Passo B: Configurar o PATH do Windows
Para que o PHP reconheça o comando `gswin32c`, adicione os seguintes caminhos às Variáveis de Ambiente do Sistema:

1. No menu Iniciar, digite **"Variáveis de Ambiente"** > **Editar as variáveis de ambiente do sistema**.
2. Clique em **Variáveis de Ambiente**.
3. Em **Variáveis do Sistema**, selecione **Path** e clique em **Editar**.
4. Clique em **Novo** e adicione:
   - `C:\Program Files (x86)\gs\gs10.07.0\bin`
   - `C:\Program Files (x86)\gs\gs10.07.0\lib`
5. Clique em **OK** em todas as janelas e **reinicie o Apache** no painel do XAMPP.

---

## 2. Implementação no PHP (`process.php`)

Substitua a lógica de importação de páginas pelo bloco abaixo para garantir compatibilidade com PDF 1.4:

```php
try {
    foreach ($ordem as $item) {
        $filePath = $files[(int)$item['fileIndex']];
        $pageNo = (int)$item['page'];
        $rot = (int)$item['rotation'];

        try {
            $pdf->setSourceFile($filePath);
        } catch (Exception $e) {
            // Se falhar (erro de compressão), converte via Ghostscript
            $fixedPath = $filePath . "_v14.pdf";
            
            // Comando para versão 32 bits instalada (gswin32c)
            $cmd = "gswin32c -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dNOPAUSE -dQUIET -dBATCH -sOutputFile=\"" . $fixedPath . "\" \"" . $filePath . "\"";
            
            shell_exec($cmd);

            if (file_exists($fixedPath)) {
                $pdf->setSourceFile($fixedPath);
                $files[] = $fixedPath; // Adiciona para limpeza posterior
            } else {
                throw new Exception("Erro na conversão Ghostscript.");
            }
        }

        $tplId = $pdf->importPage($pageNo);
        $size = $pdf->getTemplateSize($tplId);

        // Lógica de Orientação
        $pdf->AddPage($size['orientation'], [$size['width'], $size['height']]);
        
        if ($rot != 0) {
            $pdf->Rotate($rot * -1, $pdf->GetPageWidth() / 2, $pdf->GetPageHeight() / 2);
        }

        $pdf->useTemplate($tplId, 0, 0, $size['width'], $size['height'], true);
        if ($rot != 0) $pdf->Rotate(0);
    }

    $pdf->Output($uploadDir . 'final.pdf', 'F');

    // Limpeza de temporários
    foreach ($files as $f) {
        if (file_exists($f)) unlink($f);
    }
} catch (Exception $e) {
    echo "Erro: " . $e->getMessage();
}