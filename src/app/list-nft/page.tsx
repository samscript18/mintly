// app/list-nft/page.tsx
"use client"

import { useAccount, useChainId } from "wagmi"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { chainsToContracts } from "@/constants"
import ListNftForm from "@/components/ListNftForm"

export default function ListNftPage() {
    const account = useAccount()
    const chainId = useChainId()
    const chainSupported =
        chainId in chainsToContracts && chainsToContracts[chainId]?.nftMarketplace !== undefined

    return (
        <div className="min-h-screen flex flex-col">
            <main className="flex-1 container mx-auto px-4 py-10">
                <div className="max-w-4xl mx-auto">
                    <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
                        Create Listing
                    </p>
                    <h1 className="section-title text-3xl font-semibold text-slate-900">
                        List your NFT for sale
                    </h1>
                    <p className="mt-2 text-slate-600">
                        Approve the marketplace, preview your asset, and publish it on-chain.
                    </p>

                    {/* Connection Status */}
                    {!account.isConnected ? (
                        <div className="glass mt-8 rounded-3xl p-8 text-center">
                            <p className="text-lg text-slate-600 mb-4">
                                Connect your wallet to list your NFT
                            </p>
                            <div className="flex justify-center">
                                <ConnectButton />
                            </div>
                        </div>
                    ) : !chainSupported ? (
                        <div className="glass mt-8 rounded-3xl p-8 text-center">
                            <p className="text-lg text-rose-600 mb-4">
                                The current network is not supported. Please switch to a supported
                                network.
                            </p>
                            <div className="flex justify-center">
                                <ConnectButton />
                            </div>
                        </div>
                    ) : (
                        <div className="mt-8">
                            <ListNftForm />
                        </div>
                    )}
                </div>
            </main>

            <footer className="border-t border-white/70 bg-white/70 py-4 backdrop-blur">
                <div className="container mx-auto px-4">
                    <p className="text-center text-slate-500 text-sm">
                        NFT Marketplace • Built with Next.js, Wagmi, and Rainbow Kit
                    </p>
                </div>
            </footer>
        </div>
    )
}
