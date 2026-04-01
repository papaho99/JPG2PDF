const fileInput = document.getElementById('fileInput');
const convertButton = document.getElementById('convertButton');
const previewGrid = document.getElementById('previewGrid');
const statusText = document.getElementById('statusText');

let selectedFiles = [];

function updateStatus(message, tone = 'text-slate-300') {
  statusText.textContent = message;
  statusText.className = `mt-6 text-sm ${tone}`;
}

function createPreviewCard(name, src) {
  const wrapper = document.createElement('div');
  wrapper.className = 'group overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-4 transition duration-300 hover:-translate-y-1 hover:border-pink-400/40';

  const image = document.createElement('img');
  image.src = src;
  image.alt = name;
  image.className = 'h-40 w-full rounded-3xl object-cover object-center';

  const label = document.createElement('p');
  label.textContent = name;
  label.className = 'mt-4 text-sm font-medium text-slate-200';

  wrapper.appendChild(image);
  wrapper.appendChild(label);
  return wrapper;
}

function renderPreviews(files) {
  previewGrid.innerHTML = '';
  if (!files.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'rounded-3xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-sm text-slate-500';
    emptyState.textContent = 'No images selected yet. Choose JPG files to preview them here.';
    previewGrid.appendChild(emptyState);
    return;
  }

  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const preview = createPreviewCard(file.name, event.target.result);
      previewGrid.appendChild(preview);
    };
    reader.readAsDataURL(file);
  });
}

fileInput.addEventListener('change', (event) => {
  selectedFiles = Array.from(event.target.files).filter((file) => file.type === 'image/jpeg' || file.type === 'image/jpg');
  if (!selectedFiles.length) {
    updateStatus('Please choose JPG files only.', 'text-rose-300');
    previewGrid.innerHTML = '';
    return;
  }

  updateStatus(`${selectedFiles.length} image(s) ready for conversion.`, 'text-lime-200');
  renderPreviews(selectedFiles);
});

convertButton.addEventListener('click', async () => {
  if (!selectedFiles.length) {
    updateStatus('Upload at least one JPG to convert.', 'text-amber-300');
    return;
  }

  try {
    convertButton.disabled = true;
    convertButton.classList.add('opacity-60', 'cursor-not-allowed');
    updateStatus('Building your PDF with bold luxury…', 'text-cyan-200');

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    for (let index = 0; index < selectedFiles.length; index++) {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Image load failed'));
        reader.readAsDataURL(selectedFiles[index]);
      });

      const image = new Image();
      image.src = dataUrl;

      await new Promise((resolve) => {
        image.onload = resolve;
      });

      const ratio = Math.min(pageWidth / image.width, pageHeight / image.height);
      const width = image.width * ratio;
      const height = image.height * ratio;
      const x = (pageWidth - width) / 2;
      const y = (pageHeight - height) / 2;

      if (index > 0) pdf.addPage();
      pdf.addImage(dataUrl, 'JPEG', x, y, width, height, undefined, 'FAST');
    }

    pdf.save('Luxurius-JPGs.pdf');
    updateStatus('Download ready. Enjoy your luxurious PDF!', 'text-emerald-200');
  } catch (error) {
    console.error(error);
    updateStatus('Conversion failed. Please try again with valid JPG files.', 'text-rose-300');
  } finally {
    convertButton.disabled = false;
    convertButton.classList.remove('opacity-60', 'cursor-not-allowed');
  }
});

renderPreviews(selectedFiles);
