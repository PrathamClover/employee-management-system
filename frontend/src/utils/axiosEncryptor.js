import axios from 'axios';

const CRYPTO_KEY =
  process.env.REACT_APP_CRYPTO_KEY || '12345678901234567890123456789012';

function toBase64(bytes) {
  const binary = String.fromCharCode(...bytes);
  return btoa(binary);
}

function fromStringToBytes(str) {
  return new TextEncoder().encode(str);
}

async function encryptJson(jsonString, keyString) {
  const keyBytes = fromStringToBytes(keyString);
  if (![16, 24, 32].includes(keyBytes.length)) {
    throw new Error('Invalid crypto key length');
  }

  const iv = crypto.getRandomValues(new Uint8Array(16));
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'AES-CBC' },
    false,
    ['encrypt']
  );

  const dataBytes = fromStringToBytes(jsonString);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-CBC', iv },
    cryptoKey,
    dataBytes
  );

  return {
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(cipherBuffer)),
  };
}

axios.interceptors.request.use(
  async (config) => {
    const method = (config.method || '').toUpperCase();
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return config;
    }

    const requestUrl = (config.url || '').toString();
    if (requestUrl.includes('/api/email')) {
      return config;
    }

    if (!config.data) {
      return config;
    }

    if (config.data instanceof FormData) {
      return config;
    }

    if (config.data && config.data.iv && config.data.data) {
      return config;
    }

    const jsonString = JSON.stringify(config.data);
    const encryptedPayload = await encryptJson(jsonString, CRYPTO_KEY);
    config.data = encryptedPayload;
    config.headers = {
      ...config.headers,
      'Content-Type': 'application/json',
    };
    return config;
  },
  (error) => Promise.reject(error)
);
