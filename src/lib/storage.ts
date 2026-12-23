import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '../firebase';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_PREFIX = 'image/';

export function validateImageFile(file: File): string | null {
  if (!file.type || !file.type.startsWith(ALLOWED_MIME_PREFIX)) {
    return 'Please choose a valid image file (JPG, PNG, WebP, or GIF).';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Image file size must be 5 MB or smaller.';
  }
  return null;
}

export function uploadImageToStorage(
  file: File,
  folder: 'products' | 'categories' | 'banners',
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      reject(new Error(validationError));
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${folder}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    let settled = false;
    const timeoutId = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          task.cancel();
        } catch {
          // ignore
        }
        reject(new Error('Storage upload timed out.'));
      }
    }, 3000);

    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timeoutId);
          reject(error);
        }
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          if (!settled) {
            settled = true;
            window.clearTimeout(timeoutId);
            resolve(url);
          }
        } catch (err) {
          if (!settled) {
            settled = true;
            window.clearTimeout(timeoutId);
            reject(err);
          }
        }
      }
    );
  });
}
