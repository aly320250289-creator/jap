/**
 * Client-side file parser helper for PDF.js, Mammoth.js, and text/image files
 */
declare global {
  interface Window {
    pdfjsLib: any;
    mammoth: any;
  }
}

export async function parseFileToText(file: File): Promise<{ text?: string; imageBase64?: string; mimeType?: string }> {
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  // 1. Image files (.png, .jpg, .jpeg, .webp)
  if (fileType.startsWith('image/') || /\.(png|jpg|jpeg|webp)$/i.test(fileName)) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Strip data URL prefix if present for base64
        const base64Data = result.includes(',') ? result.split(',')[1] : result;
        resolve({
          imageBase64: base64Data,
          mimeType: fileType || 'image/jpeg',
          text: `[Image Upload: ${file.name}]`
        });
      };
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  }

  // 2. Word documents (.docx)
  if (fileName.endsWith('.docx') || fileType.includes('wordprocessingml')) {
    const arrayBuffer = await file.arrayBuffer();
    if (window.mammoth) {
      try {
        const result = await window.mammoth.extractRawText({ arrayBuffer });
        return { text: result.value };
      } catch (err) {
        console.error('Mammoth docx parse error:', err);
      }
    }
    // Fallback if mammoth fails or not loaded
    const text = await file.text();
    return { text };
  }

  // 3. PDF documents (.pdf)
  if (fileName.endsWith('.pdf') || fileType === 'application/pdf') {
    const arrayBuffer = await file.arrayBuffer();
    if (window.pdfjsLib) {
      try {
        const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;
        let fullText = '';
        for (let i = 1; i <= pdfDoc.numPages; i++) {
          const page = await pdfDoc.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += `--- Page ${i} ---\n` + pageText + '\n';
        }
        return { text: fullText };
      } catch (err) {
        console.error('PDF.js parse error:', err);
      }
    }
  }

  // 4. Text, Markdown, CSV, JSON (.txt, .md, .csv, .json)
  const text = await file.text();
  return { text };
}
