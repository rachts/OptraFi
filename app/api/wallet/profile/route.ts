import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface WalletProfile {
  walletAddress: string;
  salary: number;
  expenses: number;
  riskLevel: 'low' | 'medium' | 'high';
  investmentGoal?: 'short_term' | 'long_term';
  createdAt: string;
  updatedAt: string;
}

// In-memory storage for demo (replace with database in production)
const profiles = new Map<string, WalletProfile>();

/**
 * GET /api/wallet/profile?address=0x...
 * Retrieve user financial profile by wallet address
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('address');

    if (!walletAddress) {
      return NextResponse.json(
        { success: false, error: 'Missing wallet address parameter' },
        { status: 400 }
      );
    }

    const profile = profiles.get(walletAddress.toLowerCase());

    if (!profile) {
      return NextResponse.json({
        success: true,
        data: null,
        message: 'No profile found for this wallet',
      });
    }

    return NextResponse.json({
      success: true,
      data: profile,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[v0] Wallet profile GET error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve profile',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/wallet/profile
 * Create or update user financial profile linked to wallet
 */
export async function POST(request: Request) {
  try {
    const body: WalletProfile = await request.json();
    const { walletAddress, salary, expenses, riskLevel } = body;

    if (!walletAddress || salary === undefined || expenses === undefined || !riskLevel) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const normalizedAddress = walletAddress.toLowerCase();
    const now = new Date().toISOString();

    const profile: WalletProfile = {
      walletAddress: normalizedAddress,
      salary: Number(salary),
      expenses: Number(expenses),
      riskLevel,
      investmentGoal: body.investmentGoal || 'long_term',
      createdAt: profiles.has(normalizedAddress) 
        ? profiles.get(normalizedAddress)!.createdAt 
        : now,
      updatedAt: now,
    };

    profiles.set(normalizedAddress, profile);

    return NextResponse.json({
      success: true,
      data: profile,
      message: 'Profile saved successfully',
      timestamp: now,
    });
  } catch (error) {
    console.error('[v0] Wallet profile POST error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to save profile',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/wallet/profile?address=0x...
 * Delete user financial profile
 */
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('address');

    if (!walletAddress) {
      return NextResponse.json(
        { success: false, error: 'Missing wallet address parameter' },
        { status: 400 }
      );
    }

    const normalizedAddress = walletAddress.toLowerCase();
    const existed = profiles.has(normalizedAddress);

    if (existed) {
      profiles.delete(normalizedAddress);
    }

    return NextResponse.json({
      success: true,
      data: { deleted: existed },
      message: existed ? 'Profile deleted successfully' : 'No profile found to delete',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[v0] Wallet profile DELETE error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete profile',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
