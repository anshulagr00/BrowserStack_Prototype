export const markdownToHtml = (markdown: string): string => {
  if (!markdown) return "";

  // Split into sections based on ### headers, which is our main structural element.
  const sections = markdown.split('### ').filter(s => s.trim() !== '');

  let html = '';

  for (const section of sections) {
    const lines = section.trim().split('\n');
    const title = lines.shift()?.trim() || '';
    const content = lines.join('\n');
    
    // Add the section header
    html += `<h3 class="text-xl font-bold mt-6 mb-3 text-gray-900">${title.replace(/\*\*/g, '')}</h3>\n`;

    const isHighlightSection = title.includes('Affected Systems & Code') || title.includes('Potential Risks & Warnings');
    
    // If it's a section to highlight, wrap its content in a styled div.
    if (isHighlightSection) {
      html += '<div class="p-4 rounded-md bg-red-50 border-l-4 border-red-300">\n';
    }

    // Process the content lines within the section for lists and bolding.
    let inList = false;
    for (const line of content.trim().split('\n')) {
      let processedLine = line.trim();
      if (processedLine === '') continue;

      // Bold text
      processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-800">$1</strong>');

      // Unordered lists
      if (processedLine.startsWith('* ') || processedLine.startsWith('- ')) {
        if (!inList) {
          html += '<ul class="list-disc list-inside space-y-2 text-gray-700">\n';
          inList = true;
        }
        html += `<li>${processedLine.substring(2)}</li>\n`;
      } else {
        if (inList) {
          html += '</ul>\n';
          inList = false;
        }
        // Regular paragraphs
        html += `<p class="text-gray-700 leading-relaxed">${processedLine}</p>\n`;
      }
    }
    if (inList) {
      html += '</ul>\n';
    }

    if (isHighlightSection) {
      html += '</div>\n';
    }
  }

  return html;
};