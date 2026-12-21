/**
 * Client-side file parser helper for PDF.js, Mammoth.js, and text/image files with comprehensive exception handling
 */
declare global {
  interface Window {
    pdfjsLib: any;
    mammoth: any;
  }
}

export async function parseFileToText(file: File): Promise<{ text?: string; imageBase64?: string; mimeType?: string }> {
  try {
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    // 1. Image files (.png, .jpg, .jpeg, .webp)
    if (fileType.startsWith('image/') || /\.(png|jpg|jpeg|webp)$/i.test(fileName)) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const result = reader.result as string;
            const base64Data = result.includes(',') ? result.split(',')[1] : result;
            resolve({
              imageBase64: base64Data,
              mimeType: fileType || 'image/jpeg',
              text: `[Image Upload: ${file.name}]`
            });
          } catch (err) {
            console.error('Image base64 conversion error:', err);
            resolve({ text: `[Image Upload Error: ${file.name}]` });
          }
        };
        reader.onerror = (error) => {
          console.error('FileReader error:', error);
          resolve({ text: `[Image Read Error: ${file.name}]` });
        };
        reader.readAsDataURL(file);
      });
    }

    // 2. Word documents (.docx)
    if (fileName.endsWith('.docx') || fileType.includes('wordprocessingml')) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        if (window.mammoth) {
          const result = await window.mammoth.extractRawText({ arrayBuffer });
          return { text: result.value || '' };
        }
      } catch (err) {
        console.warn('Mammoth docx parse exception, falling back to raw text:', err);
      }
    }

    // 3. PDF documents (.pdf)
    if (fileName.endsWith('.pdf') || fileType === 'application/pdf') {
      try {
        const arrayBuffer = await file.arrayBuffer();
        if (window.pdfjsLib) {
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
        }
      } catch (err) {
        console.warn('PDF.js parse exception, falling back to raw text:', err);
      }
    }

    // 4. Text, Markdown, CSV, JSON fallback
    const text = await file.text();
    return { text: text || '' };
  } catch (err) {
    console.error('Global file parse exception:', err);
    return { text: `[File Read Exception: ${file.name}]` };
  }
}
