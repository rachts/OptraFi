/**
 * Web3 Wallet Management
 * Handles MetaMask connection and wallet interactions
 */

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  chainId: number | null;
  balance: string | null;
}

export interface StoredProfile {
  walletAddress: string;
  salary: number;
  expenses: number;
  riskLevel: 'low' | 'medium' | 'high';
  investmentGoal: 'short_term' | 'long_term';
  savedAt: string;
}

const STORAGE_KEY = 'optraFi_profiles';

/**
 * Check if MetaMask is available
 */
export const isMetaMaskAvailable = (): boolean => {
  if (typeof window === 'undefined') return false;
  return typeof (window as any).ethereum !== 'undefined';
};

/**
 * Connect to MetaMask wallet
 */
export const connectWallet = async (): Promise<string | null> => {
  try {
    if (!isMetaMaskAvailable()) {
      throw new Error('MetaMask is not installed');
    }

    const ethereum = (window as any).ethereum;
    const accounts = await ethereum.request({ method: 'eth_requestAccounts' });

    if (accounts.length > 0) {
      console.log('[v0] Wallet connected:', accounts[0]);
      return accounts[0];
    }
    return null;
  } catch (error) {
    console.error('[v0] Error connecting wallet:', error);
    throw error;
  }
};

/**
 * Disconnect wallet (local state only - MetaMask doesn't support true disconnect)
 */
export const disconnectWallet = (): void => {
  console.log('[v0] Wallet disconnected');
  // MetaMask doesn't support programmatic disconnect
  // This is a client-side state reset
};

/**
 * Get current wallet address
 */
export const getCurrentWallet = async (): Promise<string | null> => {
  try {
    if (!isMetaMaskAvailable()) {
      return null;
    }

    const ethereum = (window as any).ethereum;
    const accounts = await ethereum.request({ method: 'eth_accounts' });

    return accounts.length > 0 ? accounts[0] : null;
  } catch (error) {
    console.error('[v0] Error getting current wallet:', error);
    return null;
  }
};

/**
 * Get wallet balance (in ETH)
 */
export const getWalletBalance = async (address: string): Promise<string | null> => {
  try {
    if (!isMetaMaskAvailable()) {
      return null;
    }

    const ethereum = (window as any).ethereum;
    const balance = await ethereum.request({
      method: 'eth_getBalance',
      params: [address, 'latest'],
    });

    // Convert from Wei to ETH (1 ETH = 10^18 Wei)
    const balanceInEth = parseInt(balance, 16) / 1e18;
    return balanceInEth.toFixed(4);
  } catch (error) {
    console.error('[v0] Error getting wallet balance:', error);
    return null;
  }
};

/**
 * Get current chain ID
 */
export const getChainId = async (): Promise<number | null> => {
  try {
    if (!isMetaMaskAvailable()) {
      return null;
    }

    const ethereum = (window as any).ethereum;
    const chainId = await ethereum.request({ method: 'eth_chainId' });
    return parseInt(chainId, 16);
  } catch (error) {
    console.error('[v0] Error getting chain ID:', error);
    return null;
  }
};

/**
 * Store financial profile locally
 */
export const saveFinancialProfile = (profile: StoredProfile): void => {
  try {
    const profiles = getStoredProfiles();
    
    // Remove existing profile for this wallet if it exists
    const filtered = profiles.filter(p => p.walletAddress.toLowerCase() !== profile.walletAddress.toLowerCase());
    
    // Add new profile
    filtered.push({
      ...profile,
      savedAt: new Date().toISOString(),
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    console.log('[v0] Profile saved:', profile.walletAddress);
  } catch (error) {
    console.error('[v0] Error saving profile:', error);
    throw error;
  }
};

/**
 * Get stored profiles
 */
export const getStoredProfiles = (): StoredProfile[] => {
  try {
    if (typeof window === 'undefined') return [];
    
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('[v0] Error reading stored profiles:', error);
    return [];
  }
};

/**
 * Get profile for specific wallet
 */
export const getProfileForWallet = (walletAddress: string): StoredProfile | null => {
  try {
    const profiles = getStoredProfiles();
    return profiles.find(
      p => p.walletAddress.toLowerCase() === walletAddress.toLowerCase()
    ) || null;
  } catch (error) {
    console.error('[v0] Error getting profile:', error);
    return null;
  }
};

/**
 * Delete profile for specific wallet
 */
export const deleteProfileForWallet = (walletAddress: string): void => {
  try {
    const profiles = getStoredProfiles();
    const filtered = profiles.filter(
      p => p.walletAddress.toLowerCase() !== walletAddress.toLowerCase()
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    console.log('[v0] Profile deleted:', walletAddress);
  } catch (error) {
    console.error('[v0] Error deleting profile:', error);
    throw error;
  }
};

/**
 * Format wallet address for display
 */
export const formatWalletAddress = (address: string): string => {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};
