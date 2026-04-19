'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Wallet } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  connectWallet,
  disconnectWallet,
  getCurrentWallet,
  isMetaMaskAvailable,
  getWalletBalance,
  getChainId,
  formatWalletAddress,
} from '@/lib/web3';

interface WalletConnectProps {
  onConnect?: (address: string) => void;
  onDisconnect?: () => void;
}

export default function WalletConnect({ onConnect, onDisconnect }: WalletConnectProps) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMetaMaskInstalled, setIsMetaMaskInstalled] = useState(false);

  // Check MetaMask availability and restore connection
  useEffect(() => {
    const initWallet = async () => {
      const installed = isMetaMaskAvailable();
      setIsMetaMaskInstalled(installed);

      if (installed) {
        const currentAddress = await getCurrentWallet();
        if (currentAddress) {
          console.log('[v0] Restoring wallet connection:', currentAddress);
          setAddress(currentAddress);
          const bal = await getWalletBalance(currentAddress);
          setBalance(bal);
          const chain = await getChainId();
          setChainId(chain);
        }
      }
    };

    initWallet();
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (!isMetaMaskInstalled) return;

    const ethereum = (window as any).ethereum;

    const handleAccountsChanged = async (accounts: string[]) => {
      if (accounts.length === 0) {
        console.log('[v0] Wallet disconnected');
        setAddress(null);
        setBalance(null);
        onDisconnect?.();
      } else {
        console.log('[v0] Account changed:', accounts[0]);
        setAddress(accounts[0]);
        const bal = await getWalletBalance(accounts[0]);
        setBalance(bal);
        onConnect?.(accounts[0]);
      }
    };

    const handleChainChanged = async () => {
      const chain = await getChainId();
      setChainId(chain);
    };

    ethereum.on('accountsChanged', handleAccountsChanged);
    ethereum.on('chainChanged', handleChainChanged);

    return () => {
      ethereum.removeListener('accountsChanged', handleAccountsChanged);
      ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [isMetaMaskInstalled, onConnect, onDisconnect]);

  const handleConnect = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const connectedAddress = await connectWallet();

      if (connectedAddress) {
        setAddress(connectedAddress);
        const bal = await getWalletBalance(connectedAddress);
        setBalance(bal);
        const chain = await getChainId();
        setChainId(chain);
        onConnect?.(connectedAddress);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(errorMessage);
      console.error('[v0] Connection error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    setAddress(null);
    setBalance(null);
    setChainId(null);
    onDisconnect?.();
  };

  // Chain ID to chain name mapping
  const getChainName = (id: number | null) => {
    const chains: { [key: number]: string } = {
      1: 'Ethereum Mainnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      137: 'Polygon Mainnet',
      80001: 'Mumbai Testnet',
    };
    return chains[id || 0] || `Chain ${id}`;
  };

  if (!isMetaMaskInstalled) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Web3 Wallet Connection
          </CardTitle>
          <CardDescription>Connect MetaMask to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              MetaMask is not installed. Please install the MetaMask browser extension to connect your wallet.
            </AlertDescription>
          </Alert>
          <Button
            variant="outline"
            className="mt-4 w-full bg-transparent"
            onClick={() => window.open('https://metamask.io/', '_blank')}
          >
            Install MetaMask
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Web3 Wallet Connection
        </CardTitle>
        <CardDescription>
          {address ? 'Wallet connected - Your profile data is stored locally' : 'Connect MetaMask to link your wallet'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {address ? (
          <div className="space-y-3">
            <div className="rounded-lg bg-secondary p-4">
              <div className="mb-2 text-sm font-medium text-muted-foreground">Connected Wallet</div>
              <div className="font-mono text-lg font-semibold">{formatWalletAddress(address)}</div>
              <div className="mt-2 text-xs text-muted-foreground">{address}</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-secondary p-3">
                <div className="text-xs font-medium text-muted-foreground">Balance</div>
                <div className="mt-1 text-lg font-semibold">{balance || '—'} ETH</div>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <div className="text-xs font-medium text-muted-foreground">Network</div>
                <div className="mt-1 text-sm font-semibold">{getChainName(chainId)}</div>
              </div>
            </div>

            <Button
              onClick={handleDisconnect}
              variant="outline"
              className="w-full bg-transparent"
            >
              Disconnect Wallet
            </Button>
          </div>
        ) : (
          <Button
            onClick={handleConnect}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? 'Connecting...' : 'Connect MetaMask'}
          </Button>
        )}

        <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          <div className="font-semibold mb-1">💾 Local Storage</div>
          <p>Your financial profile is securely stored locally in your browser after wallet connection.</p>
        </div>
      </CardContent>
    </Card>
  );
}
