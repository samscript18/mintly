"use client"

import { useAccount } from "wagmi"
import RecentlyListedNFTs from "@/components/RecentlyListed"

export default function Home() {
    const { isConnected } = useAccount()

    return (
        <main className="container mx-auto px-4 py-10">
            {!isConnected ? (
                <div className="glass mx-auto max-w-2xl rounded-3xl p-8 text-center mt-[10%]">
                    <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
                        Wallet Required
                    </p>
                    <h2 className="section-title mt-3 text-2xl font-semibold text-slate-900">
                        Connect your wallet to explore listings
                    </h2>
                    <p className="mt-2 text-slate-600">
                        You will see the latest NFTs as soon as your wallet is connected.
                    </p>
                </div>
            ) : (
                <div className="flex items-center justify-center">
                    <RecentlyListedNFTs />
                </div>
            )}
        </main>
    )
}
