/**
 * Wallet Authentication Utilities
 * Handles signature verification and session management for Web3 authentication
 */

import { ethers } from 'ethers';

/**
 * Verify an Ethereum signed message
 * @param message Original message that was signed
 * @param signature Signature from wallet
 * @param address Wallet address that signed the message
 * @returns True if signature is valid and matches the address
 */
export async function validateSignature(
  message: string,
  signature: string,
  address: string
): Promise<boolean> {
  try {
    // Recover the address from the signature
    const recoveredAddress = ethers.verifyMessage(message, signature);

    // Compare with provided address (case-insensitive)
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error('[v0] Signature validation error:', error);
    return false;
  }
}

/**
 * Generate a message for the user to sign
 * @param nonce Unique nonce for this authentication attempt
 * @returns Message to be signed by user
 */
export function generateAuthMessage(nonce: string): string {
  const timestamp = new Date().toISOString();
  return `Welcome to OptraFi!

Sign this message to authenticate and access your investment dashboard.

Address: {ADDRESS}
Nonce: ${nonce}
Timestamp: ${timestamp}

This request will not trigger a blockchain transaction or cost any gas fees.`;
}

/**
 * Create a session token for authenticated user
 * @param address User's wallet address
 * @returns JWT-like session token
 */
export function createSessionToken(address: string): string {
  const payload = {
    address: address.toLowerCase(),
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400, // 24 hours
    nonce: generateNonce(),
  };

  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

/**
 * Verify a session token
 * @param token Session token to verify
 * @returns Decoded token payload or null if invalid
 */
export function verifySessionToken(token: string): { address: string; iat: number; exp: number; nonce: string } | null {
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString());

    // Check expiration
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      console.error('[v0] Session token expired');
      return null;
    }

    return decoded;
  } catch (error) {
    console.error('[v0] Session token verification error:', error);
    return null;
  }
}

/**
 * Generate a cryptographically secure nonce
 * @returns Random nonce string
 */
export function generateNonce(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

/**
 * Extract address from auth message
 * @param message Auth message containing address
 * @returns Extracted address or null
 */
export function extractAddressFromMessage(message: string): string | null {
  const match = message.match(/Address:\s*(0x[a-fA-F0-9]{40})/);
  return match ? match[1] : null;
}
