import { getApiBaseUrl } from './Apiconfig.js';


const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 10;

function validar(file) {
    if(!TIPOS_PERMITIDOS.includes(file.type)) {
        throw new Error(`"${file.name}" no es un una imagen valida. Usá JPG, PNG o WebP.`);
    }
    if (file.size > MAX_MB * 1024 * 1024) {
        const mb = (file.size / 1024 / 1024).toFixed(1);
        throw new Error(`"${file.name}" pesa ${mb} MB. El tamaño maximo es ${MAX_MB} MB. Comprimí la imagen o elegí otra.`);
    }
}

async function pedirFirma(folder) {
    let res;
    try {
        res = await fetch(`${getApiBaseUrl()}/uploads/firma`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ folder })
        });
    } catch (error) {
        throw new Error('No se pudo conectar con el servidor. Revisa tu conexión.');
    }
    if (res.status === 401 || res.status === 403) {
        throw new Error('Tu sesión expiró. Volve a Iniciar Sesion para subir la imagen.');
    }
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.mensaje || 'No se pudo subir la imagen. Reintenta mas tarde.');
    }
    return res.json();
}
//xmlhttprequest para medir el proceso de subida, el otro ya intente y no dice nada.
function enviarACloudinary(file, firma, onProgress) {
    return new Promise((resolve, reject) => {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('api_key', firma.apiKey);
        fd.append('timestamp', firma.timestamp);
        fd.append('signature', firma.signature);
        fd.append('folder', firma.folder);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', `https://api.cloudinary.com/v1_1/${firma.cloudName}/image/upload`);

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
            let data = {};
            try { data = JSON.parse(xhr.responseText); } catch (e) { }
            if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
            console.error('Clodinary rechazo la subida:', data?.Error?.message || xhr.responseText);
            reject(new Error('No se pudo subir la foto. Probá denuevo.'));
        };
        xhr.onerror = () => reject(new Error('Fallo la conexión al subir la foto, Revisa tu internet'));
        xhr.send(fd);
    });
}
export async function subirImagenDetallada(file, folder = 'plazas', onProgress) {
    validar(file);
    const firma = await pedirFirma(folder);
    const d = await enviarACloudinary(file, firma, onProgress);
    return { url: d.secure_url, publicId: d.publicId, ancho: d.width, alto: d.height };
}

export async function subirImagen(file, folder = 'plazas', onProgress) {
    const { url } = await subirImagenDetallada(file, folder, onProgress);
    return url;
}

export async function subirImagenes(files, folder= 'plazas', onProgress) {
    const urls = [];
    for (let i = 0; i < files.length; i++) {
        urls.push(await subirImagen(files[i], folder, (p) => onProgress?.(i, p)));
    }
    return urls;
}

export const urlOptimizada = (url, ancho = 800) =>
    url?.includes('/upload/') ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${ancho}/`) : url;