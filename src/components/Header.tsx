"use client"

import { ConnectButton } from "@rainbow-me/rainbowkit"
import Image from "next/image"

export default function Header() {
    return (
        <nav className="sticky top-0 z-50 border-b border-white/60 bg-white/70 backdrop-blur-xl">
            <div className="mx-auto flex flex-row items-center justify-between px-6 py-4 xl:min-h-19.25 md:px-10">
                <div className="flex items-center gap-2.5 md:gap-6">
                    <a href="/" className="flex items-center gap-2 text-slate-900">
                        <Image
                            src="/nft-marketplace.png"
                            alt="nft marketplace"
                            width={36}
                            height={36}
                        />
                        <div className="hidden md:block">
                            <h1 className="text-2xl font-semibold">Mintly</h1>
                        </div>
                    </a>
                </div>
                <h3 className="hidden text-left text-sm text-slate-500 lg:block">
                    A non-custodial, permissionless NFT marketplace
                </h3>
                <a href="/cake-nft" className="flex items-center gap-1 text-slate-900">
                    <span className="btn-secondary rounded-full px-4 py-2 text-sm font-semibold">
                        Cake NFT
                    </span>
                </a>
                <div className="flex items-center gap-4">
                    <ConnectButton
                        accountStatus={{ smallScreen: "avatar", largeScreen: "full" }}
                        chainStatus="full"
                        showBalance={{ smallScreen: false, largeScreen: true }}
                        label="Connect Wallet"
                    />
                </div>
            </div>
        </nav>
    )
}
