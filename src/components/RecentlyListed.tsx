import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import NFTBox from "./NFTBox"
import Link from "next/link"

export default function RecentlyListedNFTs() {
    return (
        <div className="container mx-auto px-4 py-10">
            <div className="glass rounded-3xl p-8 md:p-10">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="max-w-2xl">
                        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
                            Live Marketplace
                        </p>
                        <h2 className="section-title text-3xl font-semibold text-slate-900 md:text-4xl">
                            Recently listed NFTs on-chain
                        </h2>
                        <p className="mt-3 text-slate-600">
                            Explore the latest drops, filter by contract, and list your own assets
                            with a few clicks.
                        </p>
                    </div>
                    <div className="flex  items-center gap-3">
                        <Link
                            href="/list-nft"
                            className="btn-primary inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold"
                        >
                            List Your NFT
                        </Link>
                        <Link
                            href="/cake-nft"
                            className="btn-secondary inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold"
                        >
                            Mint a Cake NFT
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                <div className="panel p-4">
                    <img
                        src="/placeholder.png"
                        alt="NFT"
                        className="h-40 w-full rounded-2xl object-contain bg-slate-50"
                        onError={() => {
                            console.error("Error loading NFT image")
                        }}
                    />
                    <div className="mt-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                                Preview
                            </p>
                            <p className="text-base font-semibold text-slate-900">NFT Sample</p>
                        </div>
                        <span className="tag">0.00 USDC</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
