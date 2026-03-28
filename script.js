const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const container = document.getElementById('pages-container');
const btnMerge = document.getElementById('generate-btn');
const progContainer = document.getElementById('progress-container');
const progBar = document.getElementById('progress-bar');
const progPercent = document.getElementById('progress-percent');
const statusMsg = document.getElementById('status-message');

let allFiles = [];
let elementToMove = null;
let currentGeneratedFile = null;

// Inicializa Sortable
new Sortable(container, { animation: 150, onEnd: updatePageNumbers });

// Controle de Colunas (Min 1, Default 2)
document.getElementById('column-slider').addEventListener('input', (e) => {
    container.style.setProperty('--cols', e.target.value);
    document.getElementById('col-count').innerText = e.target.value;
});

// Lógica de Upload com Barra de Progresso Ativa
document.getElementById('pdf-input').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    if(files.length === 0) return;

    progContainer.style.display = 'block';
    statusMsg.innerText = "Analisando documentos...";
    
    let totalPages = 0;
    let processedPages = 0;
    const loadedPdfs = [];

    // Passo 1: Carregar arquivos e contar páginas
    for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({data: arrayBuffer}).promise;
        totalPages += pdf.numPages;
        loadedPdfs.push({ pdf, name: file.name, originalFile: file });
    }

    // Passo 2: Renderizar miniaturas com progresso
    for (const item of loadedPdfs) {
        const fileIndex = allFiles.length;
        allFiles.push(item.originalFile);
        
        for (let i = 1; i <= item.pdf.numPages; i++) {
            await createThumbnail(item.pdf, i, fileIndex, item.name);
            processedPages++;
            
            // Atualiza Barra
            const percent = Math.round((processedPages / totalPages) * 100);
            progBar.style.width = percent + '%';
            progPercent.innerText = percent + '%';
            statusMsg.innerText = `Processando: ${processedPages} de ${totalPages} páginas`;
        }
    }

    setTimeout(() => {
        progContainer.style.display = 'none';
        statusMsg.innerText = "Arquivos carregados com sucesso.";
    }, 500);

    btnMerge.disabled = false;
    updatePageNumbers();
});

async function createThumbnail(pdf, pageNum, fileIndex, fileName) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.0 });
    const div = document.createElement('div');
    div.className = 'page-thumb';
    div.dataset.fileIndex = fileIndex;
    div.dataset.page = pageNum;
    div.dataset.rotation = 0;
    div.innerHTML = `
        <div class="page-number-badge"></div>
        <div class="thumb-controls">
            <button class="btn-action rotate-btn" title="Rotacionar">↻</button>
            <button class="btn-action move-btn" title="Mover para posição">⇄</button>
        </div>
        <div class="canvas-wrapper"></div>
        <div class="page-label">${fileName}</div>
    `;
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
    div.querySelector('.canvas-wrapper').appendChild(canvas);

    div.querySelector('.rotate-btn').onclick = (e) => {
        e.stopPropagation();
        let r = (parseInt(div.dataset.rotation) + 90) % 360;
        div.dataset.rotation = r;
        canvas.style.transform = `rotate(${r}deg)`;
    };

    div.querySelector('.move-btn').onclick = (e) => {
        e.stopPropagation();
        elementToMove = div;
        const total = container.querySelectorAll('.page-thumb').length;
        document.getElementById('page-range-info').innerText = `(01 a ${String(total).padStart(2, '0')})`;
        document.getElementById('move-modal').style.display = 'flex';
    };
    container.appendChild(div);
}

function updatePageNumbers() {
    container.querySelectorAll('.page-number-badge').forEach((b, i) => b.innerText = i + 1);
}

// Lógica de Modais
document.getElementById('cancel-move').onclick = () => document.getElementById('move-modal').style.display = 'none';
document.getElementById('confirm-move').onclick = () => {
    const pos = parseInt(document.getElementById('move-to-input').value) - 1;
    const items = [...container.querySelectorAll('.page-thumb')];
    if (pos >= 0 && pos < items.length && elementToMove) {
        const currentIdx = items.indexOf(elementToMove);
        if (pos > currentIdx) container.insertBefore(elementToMove, items[pos].nextSibling);
        else container.insertBefore(elementToMove, items[pos]);
        updatePageNumbers();
    }
    document.getElementById('move-modal').style.display = 'none';
};

// Gerar PDF Final com Progresso
btnMerge.onclick = async () => {
    btnMerge.disabled = true;
    progContainer.style.display = 'block';
    statusMsg.innerText = "Mesclando arquivos no servidor...";
    
    let progress = 0;
    const interval = setInterval(() => {
        if (progress < 92) {
            progress += Math.random() * 3;
            progBar.style.width = progress + '%';
            progPercent.innerText = Math.round(progress) + '%';
        }
    }, 400);

    const formData = new FormData();
    allFiles.forEach(f => formData.append('pdfs[]', f));
    const order = [...container.querySelectorAll('.page-thumb')].map(t => ({
        fileIndex: t.dataset.fileIndex, page: t.dataset.page, rotation: t.dataset.rotation
    }));
    formData.append('ordem', JSON.stringify(order));

    try {
        const resp = await fetch('process.php', { method: 'POST', body: formData });
        if (!resp.ok) throw new Error("Erro no servidor");
        
        currentGeneratedFile = await resp.text();
        clearInterval(interval);
        progBar.style.width = '100%';
        progPercent.innerText = '100%';
        document.getElementById('save-modal').style.display = 'flex';
    } catch (e) {
        alert("Erro: " + e.message);
        btnMerge.disabled = false;
        progContainer.style.display = 'none';
        clearInterval(interval);
    }
};

// Salvar e Baixar
document.getElementById('confirm-save').onclick = () => {
    let customName = document.getElementById('file-name-input').value.trim();
    if (!customName) customName = "documento_final";
    
    const a = document.createElement('a');
    a.href = `uploads/${currentGeneratedFile}`;
    a.download = `${customName}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    document.getElementById('save-modal').style.display = 'none';
    
    setTimeout(() => {
        fetch(`process.php?delete=${currentGeneratedFile}`);
        alert("Arquivo baixado com sucesso!");
        location.reload();
    }, 2000);
};