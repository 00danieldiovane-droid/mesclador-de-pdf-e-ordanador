# Editor de PDF Profissional

Este é um editor de PDF baseado em web que permite aos usuários carregar múltiplos arquivos PDF, visualizar suas páginas em uma grade interativa, rotacionar páginas individuais, reordená-las via arrasta-e-solta e gerar um novo arquivo PDF consolidado.

## 🚀 Funcionalidades

*   **Upload Múltiplo:** Selecione vários arquivos PDF de uma só vez.
    *   **Visualização em Grade:** Veja miniaturas de todas as páginas dos documentos carregados.
    *   **Controle de Exibição:** Ajuste a quantidade de colunas na grade para melhor visualização.
    *   **Reordenação Interativa:** Arraste e solte as páginas para definir a ordem final do documento (utiliza SortableJS).
    *   **Rotação de Páginas:** Rotacione páginas individualmente em 90°.
    *   **Movimentação Precisa:** Mova uma página para uma posição específica através de um menu numérico.
    *   **Processamento no Servidor:** A mesclagem final é feita via PHP, garantindo a integridade do arquivo gerado.
    *   **Compatibilidade Avançada:** Utiliza Ghostscript para processar e "reparar" PDFs com versões superiores à 1.4, evitando erros comuns de bibliotecas de manipulação de PDF.

## 🛠️ Pré-requisitos

Para rodar esta aplicação, você precisará de:

1.  **Servidor Web:** Apache ou Nginx (recomendado o uso do **XAMPP** para ambiente Windows).
2.  **PHP:** Versão 7.4 ou superior.
3.  **Ghostscript:** Essencial para compatibilidade com versões modernas de PDF.
    *   O projeto está configurado para o caminho: `C:\Program Files (x86)\gs\gs10.07.0\bin\gswin32c.exe`.
4.  **Bibliotecas PHP (incluídas ou via Composer):**
    *   TCPDF
    *   FPDI

## 📂 Estrutura do Projeto

*   `index.html`: Interface principal (HTML5/CSS3).
    *   `style.css`: Estilização visual moderna e responsiva.
    *   `script.js`: Lógica de front-end (Renderização de miniaturas com PDF.js e interatividade).
    *   `process.php`: Script de back-end que recebe os arquivos e a ordem das páginas para gerar o PDF final.
    *   `uploads/`: Pasta (deve ser criada) para armazenar temporariamente os arquivos processados.

## 🔧 Instalação e Configuração

### 1. Preparação dos Arquivos
Certifique-se de que as pastas das bibliotecas `tcpdf/` e `fpdi/` estejam na raiz do projeto, conforme referenciado em `process.php`.

### 2. Criação do Diretório de Uploads
Crie uma pasta chamada `uploads` no diretório raiz do projeto e dê permissões de escrita (CHMOD 777 em Linux ou permissão de escrita para o usuário do Apache em Windows).

### 3. Configuração do Ghostscript (Windows)
Se você estiver usando Windows, o FPDI pode falhar ao ler PDFs gerados por softwares modernos (versão > 1.4). Para resolver isso:
1.  Instale o **Ghostscript**.
2.  Verifique se a versão instalada coincide com o caminho no `process.php`. Se for diferente, ajuste a variável `$gsExecutable` no início do arquivo PHP.
3.  Siga as instruções detalhadas no arquivo `config_ghostscript.md` para configurar as Variáveis de Ambiente do Sistema.

### 4. Ajustes no PHP
Certifique-se de que as seguintes diretivas no `php.ini` permitam o upload de arquivos grandes se necessário:
```ini
upload_max_filesize = 50M
post_max_size = 50M
memory_limit = 1024M
max_execution_time = 300
```

## 📖 Como usar

1.  Abra a aplicação no seu navegador (ex: `http://localhost/editor_pdf`).
2.  Clique em **"Selecionar PDFs"** e escolha os arquivos.
3.  Aguarde a geração das miniaturas. Você pode acompanhar o progresso na barra lateral.
4.  Use o **Slider de Colunas** para ajustar a grade.
5.  Organize as páginas:
    *   Arraste as miniaturas para trocar a ordem.
    *   Clique no ícone de **rotação (↻)** para girar a página.
    *   Clique no ícone de **setas (⇄)** para digitar uma posição exata para a página.
6.  Clique em **"Gerar PDF Final"**.
7.  Após o processamento, um modal aparecerá pedindo o nome do arquivo.
8.  Clique em **"Salvar e Baixar"**.

## 🛡️ Segurança e Limpeza
O script está configurado para deletar os arquivos temporários do servidor 2 segundos após o download ser iniciado, garantindo que o servidor não fique sobrecarregado com arquivos antigos.

## 📝 Créditos
*   **PDF.js**: Renderização de PDF no navegador.
*   **SortableJS**: Interatividade de arrastar e soltar.
*   **TCPDF/FPDI**: Geração e manipulação de arquivos PDF no servidor.
*   **Ghostscript**: Motor de compatibilidade e reparo de arquivos.

---
*Desenvolvido para uso profissional e manipulação ágil de documentos.*