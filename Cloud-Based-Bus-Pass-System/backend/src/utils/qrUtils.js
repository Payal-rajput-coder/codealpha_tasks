const QRCode = require('qrcode');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

const ALGORITHM = 'aes-256-cbc';
const KEY = Buffer.from(process.env.QR_ENCRYPTION_KEY || 'a'.repeat(32), 'utf8').slice(0, 32);

const encryptData = (data) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
};

const decryptData = (encrypted) => {
  const [ivHex, encryptedData] = encrypted.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return JSON.parse(decrypted);
};

const generateQRCodeData = (payload) => {
  const data = {
    ...payload,
    nonce: uuidv4(),
    generatedAt: new Date().toISOString(),
    checksum: crypto.createHash('sha256')
      .update(JSON.stringify(payload) + process.env.QR_ENCRYPTION_KEY)
      .digest('hex')
      .slice(0, 16),
  };
  return encryptData(data);
};

const verifyQRCodeData = (encryptedData) => {
  try {
    const data = decryptData(encryptedData);
    const { checksum, nonce, generatedAt, ...payload } = data;

    const expectedChecksum = crypto.createHash('sha256')
      .update(JSON.stringify(payload) + process.env.QR_ENCRYPTION_KEY)
      .digest('hex')
      .slice(0, 16);

    if (checksum !== expectedChecksum) {
      return { valid: false, error: 'QR code has been tampered with' };
    }

    return { valid: true, data: payload };
  } catch (error) {
    return { valid: false, error: 'Invalid QR code' };
  }
};

const generateQRCodeImage = async (data, options = {}) => {
  const qrOptions = {
    type: 'png',
    quality: 0.95,
    margin: 1,
    color: {
      dark: '#1a1a2e',
      light: '#ffffff',
    },
    width: 300,
    ...options,
  };

  const qrBuffer = await QRCode.toBuffer(data, qrOptions);
  return qrBuffer;
};

const generateQRCodeDataURL = async (data, options = {}) => {
  return await QRCode.toDataURL(data, {
    type: 'image/png',
    width: 300,
    margin: 1,
    color: { dark: '#1a1a2e', light: '#ffffff' },
    ...options,
  });
};

module.exports = {
  encryptData,
  decryptData,
  generateQRCodeData,
  verifyQRCodeData,
  generateQRCodeImage,
  generateQRCodeDataURL,
};
