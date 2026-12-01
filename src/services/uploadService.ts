export type UploadFolder = 'properties' | 'site' | 'landing-pages' | 'floorplans' | 'general';

export interface UploadResult {
  url: string;
  pathname: string;
  provider: 'vercel-blob' | 'local-preview';
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Falha ao ler arquivo.'));
    };
    reader.onerror = () => reject(new Error('Erro na leitura do arquivo.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadMediaToVercelBlob(
  file: File,
  folder: UploadFolder,
  bearerToken: string,
): Promise<UploadResult> {
  const maxMb = file.type === 'video/mp4' ? 45 : 12;
  if (file.size > maxMb * 1024 * 1024) {
    throw new Error(`O arquivo "${file.name}" excede o limite de ${maxMb}MB.`);
  }

  const dataBase64 = await fileToBase64(file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type || 'image/jpeg',
      dataBase64,
      folder,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'Falha no upload do arquivo.');
  }

  return {
    url: data.url,
    pathname: data.pathname,
    provider: data.provider,
  };
}
