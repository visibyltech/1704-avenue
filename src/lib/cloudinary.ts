export interface UploadResult {
  url: string;
  filename: string;
  mode: 'cloudinary' | 'local_preview';
  bytes: number;
}

export async function uploadAssetToCloudinary(
  file: File,
  folder = '1704-avenue/artwork'
): Promise<UploadResult> {
  const maxBytes = 15 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('File exceeds 15MB upload limit.');
  }

  try {
    const signRes = await fetch('/api/cloudinary/sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder }),
    });

    if (signRes.ok) {
      const signData = (await signRes.json()) as {
        mode: 'signed' | 'demo';
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        folder?: string;
        signature?: string;
        uploadPreset?: string;
      };

      if (signData.mode === 'signed' && signData.cloudName && signData.apiKey && signData.signature) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('api_key', signData.apiKey);
        formData.append('timestamp', String(signData.timestamp));
        formData.append('signature', signData.signature);
        formData.append('folder', signData.folder || folder);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(signData.cloudName)}/auto/upload`,
          { method: 'POST', body: formData }
        );
        if (uploadRes.ok) {
          const uploaded = (await uploadRes.json()) as { secure_url: string };
          return {
            url: uploaded.secure_url,
            filename: file.name,
            mode: 'cloudinary',
            bytes: file.size,
          };
        }
      } else if (signData.cloudName && signData.uploadPreset) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', signData.uploadPreset);
        formData.append('folder', folder);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(signData.cloudName)}/auto/upload`,
          { method: 'POST', body: formData }
        );
        if (uploadRes.ok) {
          const uploaded = (await uploadRes.json()) as { secure_url: string };
          return {
            url: uploaded.secure_url,
            filename: file.name,
            mode: 'cloudinary',
            bytes: file.size,
          };
        }
      }
    }
  } catch (err) {
    console.warn('Cloudinary upload falling back to local reference metadata:', err);
  }

  // Clean fallback storing reference filename & preview metadata when Cloudinary env vars are not yet configured
  return {
    url: `artwork-ref://${encodeURIComponent(file.name)}`,
    filename: file.name,
    mode: 'local_preview',
    bytes: file.size,
  };
}
