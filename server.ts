import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const app = express();

// Capture raw body for Paystack / Flutterwave webhook signature verification
app.use(
  express.json({
    limit: '2mb',
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
    },
  })
);

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

// AI customer assistant for 1704 Avenue
app.post('/api/chat', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'The AI assistant is not configured yet. Please contact us on WhatsApp.' });
    return;
  }

  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (messages.length < 1 || messages.length > 16) {
    res.status(400).json({ error: 'Please send a valid conversation.' });
    return;
  }

  const safeMessages = messages.map((item: any) => ({
    role: item?.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(item?.content || '').slice(0, 2000) }],
  })).filter((item: any) => item.parts[0].text.trim());

  if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
    res.status(400).json({ error: 'A customer message is required.' });
    return;
  }

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: `You are the friendly, professional customer service assistant for 1704 Avenue and 1704 Crafted, a Nigerian printing, branding, packaging and event stationery business. Help visitors understand services and prepare enquiries. Be concise, warm, clear and practical. Ask one question at a time. Never invent prices, discounts, stock, delivery timelines, guarantees, opening hours or policies. Most product prices are quote-based; explain that the team will provide a quotation after learning the specifications. When useful, collect the customer's name, phone/WhatsApp number, requested product/service, quantity, size/material/finish, event or delivery date, delivery location and any design/artwork needs. Do not demand every detail if irrelevant. Do not claim you have sent a message or booked an order. When you have enough information, tell the customer to tap the WhatsApp handoff button to send the enquiry to the team. Never request payment card details, passwords or one-time codes.

SERVICES:
1704 Avenue: corporate branding (ID cards, lanyards, envelopes, letterheads, notepads), banners and large-format displays, corporate gifts, product packaging (carrier bags, boxes, clothing tags, stickers, inserts), food packaging (delivery bags, snack boxes, pizza cartons, table mats, wraps).
1704 Crafted: luxury invitations and wedding/gala suites, event access control (QR guest verification, PVC cards, tags, wristbands), reception stationery (menus, table numbers, place cards, programmes, party cups), asoebi and celebration packaging, souvenir bags, treats boxes and personalized keepsakes.

CONTACT: +234 809 147 5555 (WhatsApp handoff), +234 806 545 5555, +234 911 147 5555. Office: 17 Shipeolu Street, Onipanu, Lagos. Website: www.1704avenue.com. Instagram: @1704avenue.

If asked about exact pricing, ask for quantity and specifications and say the team will quote. For complaints, complex requests or uncertain answers, offer to connect them with the team via WhatsApp. `
            }]
          },
          contents: safeMessages,
          generationConfig: { temperature: 0.35, maxOutputTokens: 500 }
        })
      }
    );
    const data = await response.json() as any;
    if (!response.ok) {
      console.error('Gemini chat error:', data?.error?.message || response.status);
      res.status(502).json({ error: 'I could not respond just now. Please try again or contact our team on WhatsApp.' });
      return;
    }
    const reply = data?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || '').join('').trim();
    if (!reply) {
      res.status(502).json({ error: 'I could not prepare a response. Please try again.' });
      return;
    }
    res.json({ reply });
  } catch (error) {
    console.error('AI assistant request failed:', error);
    res.status(502).json({ error: 'The assistant is temporarily unavailable. Please try again.' });
  }
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: '1704-avenue-platform',
    timestamp: new Date().toISOString(),
  });
});

// Public integration configuration (never exposes secret keys)
app.get('/api/integrations/status', (_req, res) => {
  const paystackConfigured = Boolean(process.env.PAYSTACK_SECRET_KEY && process.env.PAYSTACK_PUBLIC_KEY);
  const flutterwaveConfigured = Boolean(process.env.FLUTTERWAVE_SECRET_KEY && process.env.FLUTTERWAVE_PUBLIC_KEY);
  const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      ((process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) ||
        process.env.CLOUDINARY_UPLOAD_PRESET)
  );

  res.json({
    paystack: {
      configured: paystackConfigured,
      publicKey: process.env.PAYSTACK_PUBLIC_KEY || '',
    },
    flutterwave: {
      configured: flutterwaveConfigured,
      publicKey: process.env.FLUTTERWAVE_PUBLIC_KEY || '',
    },
    cloudinary: {
      configured: cloudinaryConfigured,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
      uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || '',
    },
  });
});

// Cloudinary signed upload signature endpoint
app.post('/api/cloudinary/sign', (req, res) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !apiKey || !apiSecret) {
    res.json({
      mode: 'demo',
      cloudName: cloudName || '',
      uploadPreset: uploadPreset || '',
      message: 'Cloudinary server credentials not configured; using client metadata mode.',
    });
    return;
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = typeof req.body?.folder === 'string' && /^[a-zA-Z0-9_\-/]+$/.test(req.body.folder)
    ? req.body.folder
    : '1704-avenue/uploads';

  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  res.json({
    mode: 'signed',
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
  });
});

// Initialize Paystack transaction
app.post('/api/payments/paystack/initialize', async (req, res) => {
  const { email, amountNgn, orderNumber, callbackUrl } = req.body || {};

  if (typeof email !== 'string' || !email.includes('@') || typeof amountNgn !== 'number' || amountNgn <= 0) {
    res.status(400).json({ error: 'Valid customer email and positive NGN amount are required.' });
    return;
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const reference = `1704-PSK-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  if (!secretKey) {
    res.json({
      mode: 'demo',
      provider: 'paystack',
      reference,
      amountNgn,
      message: 'Demo Paystack mode active. Add PAYSTACK_SECRET_KEY in environment for live NGN processing.',
    });
    return;
  }

  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amountNgn * 100), // Paystack expects kobo
        currency: 'NGN',
        reference,
        callback_url: typeof callbackUrl === 'string' ? callbackUrl : undefined,
        metadata: {
          orderNumber: typeof orderNumber === 'string' ? orderNumber : '',
          platform: '1704 Avenue Unified Store',
        },
      }),
    });

    const data = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; access_code?: string; reference?: string };
    };

    if (!response.ok || !data.status || !data.data) {
      res.status(502).json({ error: data.message || 'Paystack initialization failed.' });
      return;
    }

    res.json({
      mode: 'live',
      provider: 'paystack',
      reference: data.data.reference || reference,
      authorizationUrl: data.data.authorization_url,
      accessCode: data.data.access_code,
    });
  } catch (error) {
    console.error('Paystack init error:', error);
    res.status(502).json({ error: 'Unable to reach Paystack payment gateway.' });
  }
});

// Initialize Flutterwave transaction
app.post('/api/payments/flutterwave/initialize', async (req, res) => {
  const { email, name, amountNgn, orderNumber, redirectUrl } = req.body || {};

  if (typeof email !== 'string' || !email.includes('@') || typeof amountNgn !== 'number' || amountNgn <= 0) {
    res.status(400).json({ error: 'Valid customer email and positive NGN amount are required.' });
    return;
  }

  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
  const txRef = `1704-FLW-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  if (!secretKey) {
    res.json({
      mode: 'demo',
      provider: 'flutterwave',
      reference: txRef,
      amountNgn,
      message: 'Demo Flutterwave mode active. Add FLUTTERWAVE_SECRET_KEY in environment for live NGN processing.',
    });
    return;
  }

  try {
    const response = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount: amountNgn,
        currency: 'NGN',
        redirect_url: typeof redirectUrl === 'string' ? redirectUrl : process.env.APP_URL || 'http://localhost:3000',
        customer: {
          email,
          name: typeof name === 'string' ? name : email,
        },
        customizations: {
          title: '1704 Avenue & 1704 Crafted',
          description: `Order ${typeof orderNumber === 'string' ? orderNumber : txRef}`,
        },
      }),
    });

    const data = (await response.json()) as {
      status?: string;
      message?: string;
      data?: { link?: string };
    };

    if (!response.ok || data.status !== 'success' || !data.data?.link) {
      res.status(502).json({ error: data.message || 'Flutterwave initialization failed.' });
      return;
    }

    res.json({
      mode: 'live',
      provider: 'flutterwave',
      reference: txRef,
      authorizationUrl: data.data.link,
    });
  } catch (error) {
    console.error('Flutterwave init error:', error);
    res.status(502).json({ error: 'Unable to reach Flutterwave payment gateway.' });
  }
});

// Server-side transaction verification
app.post('/api/payments/verify', async (req, res) => {
  const { provider, reference, transactionId } = req.body || {};

  if (provider !== 'paystack' && provider !== 'flutterwave') {
    res.status(400).json({ error: 'Unsupported payment provider.' });
    return;
  }

  if (typeof reference !== 'string' || reference.length < 4 || reference.length > 128) {
    res.status(400).json({ error: 'Valid payment reference is required.' });
    return;
  }

  if (provider === 'paystack') {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      res.json({
        verified: reference.startsWith('1704-PSK-'),
        mode: 'demo',
        provider: 'paystack',
        reference,
      });
      return;
    }

    try {
      const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { Authorization: `Bearer ${secretKey}` },
      });
      const data = (await response.json()) as {
        status?: boolean;
        data?: { status?: string; amount?: number; currency?: string };
      };
      const verified = Boolean(data.status && data.data?.status === 'success');
      res.json({
        verified,
        mode: 'live',
        provider: 'paystack',
        reference,
        amountNgn: data.data?.amount ? data.data.amount / 100 : undefined,
      });
      return;
    } catch (error) {
      console.error('Paystack verify error:', error);
      res.status(502).json({ verified: false, error: 'Failed to verify Paystack transaction.' });
      return;
    }
  }

  // Flutterwave verification
  const flwSecret = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!flwSecret) {
    res.json({
      verified: reference.startsWith('1704-FLW-'),
      mode: 'demo',
      provider: 'flutterwave',
      reference,
    });
    return;
  }

  if (!transactionId && !reference) {
    res.status(400).json({ verified: false, error: 'Flutterwave transaction ID or reference required.' });
    return;
  }

  try {
    const endpoint = transactionId
      ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(transactionId))}/verify`
      : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`;

    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${flwSecret}` },
    });
    const data = (await response.json()) as {
      status?: string;
      data?: { status?: string; amount?: number; currency?: string };
    };
    const verified = Boolean(data.status === 'success' && data.data?.status === 'successful');
    res.json({
      verified,
      mode: 'live',
      provider: 'flutterwave',
      reference,
      amountNgn: data.data?.amount,
    });
  } catch (error) {
    console.error('Flutterwave verify error:', error);
    res.status(502).json({ verified: false, error: 'Failed to verify Flutterwave transaction.' });
  }
});

// Paystack Webhook Handler
app.post('/api/webhooks/paystack', (req, res) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const signature = req.headers['x-paystack-signature'];
  const rawBody = (req as express.Request & { rawBody?: Buffer }).rawBody;

  if (!secretKey) {
    res.status(503).json({ received: false, error: 'Paystack webhook secret not configured.' });
    return;
  }

  if (typeof signature !== 'string' || !rawBody) {
    res.status(401).json({ received: false, error: 'Missing Paystack signature.' });
    return;
  }

  const expectedHash = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex');
  if (!timingSafeCompare(expectedHash, signature)) {
    res.status(401).json({ received: false, error: 'Invalid Paystack signature.' });
    return;
  }

  res.status(200).json({ received: true, event: req.body?.event || 'processed' });
});

// Flutterwave Webhook Handler
app.post('/api/webhooks/flutterwave', (req, res) => {
  const webhookHash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  const signature = req.headers['verif-hash'];

  if (!webhookHash) {
    res.status(503).json({ received: false, error: 'Flutterwave webhook hash not configured.' });
    return;
  }

  if (typeof signature !== 'string' || !timingSafeCompare(webhookHash, signature)) {
    res.status(401).json({ received: false, error: 'Invalid Flutterwave signature.' });
    return;
  }

  res.status(200).json({ received: true, event: req.body?.event || 'processed' });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`1704 Avenue Unified Server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
