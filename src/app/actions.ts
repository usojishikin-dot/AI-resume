'use server';

import pdf from 'pdf-parse';

export async function getPdfText(buffer: Buffer): Promise<{ text: string }> {
  try {
    const data = await pdf(buffer);
    return { text: data.text };
  } catch (error) {
    console.error('Failed to parse PDF on server', error);
    throw new Error('PDF parsing failed.');
  }
}
