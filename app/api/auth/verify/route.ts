import { NextResponse } from 'next/server';
import { validateSignature } from '@/lib/wallet-auth';

export const runtime = 'nodejs';

interface SignatureVerification {
  message: string;
  signature: string;
  address: string;
}

/**
 * POST /api/auth/verify
 * Verify wallet signature for authentication
 * Returns a session token after successful verification
 */
export async function POST(request: Request) {
  try {
    const body: SignatureVerification = await request.json();
    const { message, signature, address } = body;

    if (!message || !signature || !address) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: message, signature, address' },
        { status: 400 }
      );
    }

    // Verify the signature (implementation in lib/wallet-auth.ts)
    const isValid = await validateSignature(message, signature, address);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Generate session token
    const sessionToken = Buffer.from(
      JSON.stringify({
        address: address.toLowerCase(),
        timestamp: Date.now(),
        nonce: Math.random().toString(36).substring(7),
      })
    ).toString('base64');

    return NextResponse.json({
      success: true,
      data: {
        sessionToken,
        address: address.toLowerCase(),
        expiresIn: 86400, // 24 hours
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[v0] Auth verification error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Authentication failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/auth/nonce
 * Generate a nonce for wallet sign-in
 */
export async function GET() {
  try {
    const nonce = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const message = `Sign this message to authenticate with OptraFi:\n\nNonce: ${nonce}\nTimestamp: ${new Date().toISOString()}`;

    return NextResponse.json({
      success: true,
      data: {
        nonce,
        message,
        expiresIn: 600, // 10 minutes
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[v0] Nonce generation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate nonce',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
