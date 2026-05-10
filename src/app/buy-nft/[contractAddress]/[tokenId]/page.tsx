// app/buy-nft/[contractAddress]/[tokenId]/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import {
    useAccount,
    useChainId,
    useWriteContract,
    useReadContract,
    useWaitForTransactionReceipt,
} from "wagmi"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { chainsToContracts, erc20Abi, marketplaceAbi } from "@/constants"
import NFTBox from "@/components/NFTBox"

export default function BuyNftPage() {
    const router = useRouter()
    const { contractAddress, tokenId } = useParams() as {
        contractAddress: string
        tokenId: string
    }
    const { address } = useAccount()
    const chainId = useChainId()

    const marketplaceAddress =
        (chainsToContracts[chainId]?.nftMarketplace as `0x${string}`) || "0x"
    const usdcAddress = (chainsToContracts[chainId]?.usdc as `0x${string}`) || "0x"

    const [step, setStep] = useState(1) // 1: Preview, 2: Approval, 3: Purchase

    interface Listing {
        price: bigint
        seller: string
    }

    // Get the listing details
    const { data: listingData, isLoading: isListingLoading } = useReadContract({
        abi: marketplaceAbi,
        address: marketplaceAddress,
        functionName: "getListing",
        args: [contractAddress as `0x${string}`, BigInt(tokenId)],
    })

    // Destructure listing data if available
    const listing = listingData as Listing | undefined
    const price = listing ? listing.price.toString() : "0"
    const seller = listing ? listing.seller : undefined

    // For token approval
    const {
        data: approvalHash,
        isPending: isApprovalPending,
        writeContract: approveToken,
        error: approvalError,
    } = useWriteContract()

    // For buying NFT
    const {
        data: purchaseHash,
        isPending: isPurchasePending,
        writeContract: buyNft,
        error: purchaseError,
    } = useWriteContract()

    // Transaction receipts
    const { isSuccess: isApprovalSuccess } = useWaitForTransactionReceipt({
        hash: approvalHash,
    })

    const { isSuccess: isPurchaseSuccess } = useWaitForTransactionReceipt({
        hash: purchaseHash,
    })

    // Check if NFT is actually listed (price > 0)
    const isListed = price && BigInt(price) > BigInt(0)

    // Handle approve token
    const handleApprove = async () => {
        if (!price) return

        try {
            await approveToken({
                abi: erc20Abi,
                address: usdcAddress,
                functionName: "approve",
                args: [marketplaceAddress, BigInt(price)],
            })
            setStep(2)
        } catch (error) {
            console.error("Error approving token:", error)
        }
    }

    // Handle buy NFT
    const handleBuy = async () => {
        try {
            await buyNft({
                abi: marketplaceAbi,
                address: marketplaceAddress,
                functionName: "buyItem",
                args: [contractAddress as `0x${string}`, BigInt(tokenId)],
            })
            setStep(3)
        } catch (error) {
            console.error("Error buying NFT:", error)
        }
    }

    // Redirect to home if purchase is successful
    useEffect(() => {
        if (step === 3 && isPurchaseSuccess) {
            const timer = setTimeout(() => {
                router.push("/")
            }, 5000)

            return () => clearTimeout(timer)
        }
    }, [step, isPurchaseSuccess, router])

    // Check if the current user is the seller
    const isSeller = seller === address

    const chainSupported =
        chainId in chainsToContracts && chainsToContracts[chainId]?.nftMarketplace !== undefined

    return (
        <div className="min-h-screen flex flex-col">
            <main className="flex-1 container mx-auto px-4 py-10">
                <div className="max-w-4xl mx-auto">
                    <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Purchase</p>
                    <h1 className="section-title text-3xl font-semibold text-slate-900">
                        Buy NFT
                    </h1>

                    {!address ? (
                        <div className="glass mt-8 rounded-3xl p-8 text-center">
                            <p className="text-lg text-slate-600 mb-4">
                                Connect your wallet to purchase this NFT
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
                    ) : isListingLoading ? (
                        <div className="glass mt-8 rounded-3xl p-8 text-center">
                            <p className="text-lg text-slate-600">Loading NFT details...</p>
                        </div>
                    ) : !isListed ? (
                        <div className="glass mt-8 rounded-3xl p-8 text-center">
                            <p className="text-lg text-rose-600 mb-4">
                                This NFT is not currently listed for sale.
                            </p>
                            <button
                                onClick={() => router.push("/")}
                                className="btn-primary rounded-full px-5 py-2 text-sm font-semibold"
                            >
                                Back to Home
                            </button>
                        </div>
                    ) : isSeller ? (
                        <div className="glass mt-8 rounded-3xl p-8 text-center">
                            <p className="text-lg text-amber-600 mb-4">
                                You are the seller of this NFT.
                            </p>
                            <button
                                onClick={() => router.push("/")}
                                className="btn-primary rounded-full px-5 py-2 text-sm font-semibold"
                            >
                                Back to Home
                            </button>
                        </div>
                    ) : (
                        <div className="glass mt-8 rounded-3xl p-6 md:p-8">
                            {step === 1 && (
                                <div className="space-y-6">
                                    <h2 className="section-title text-2xl font-semibold text-slate-900">
                                        NFT Details
                                    </h2>

                                    <div className="flex flex-col md:flex-row gap-8">
                                        <div className="md:w-1/3">
                                            <NFTBox
                                                tokenId={tokenId}
                                                contractAddress={contractAddress}
                                                price={price}
                                            />
                                        </div>

                                        <div className="md:w-2/3 space-y-4">
                                            <div>
                                                <h3 className="text-sm font-medium text-slate-500">
                                                    Contract Address
                                                </h3>
                                                <p className="mono mt-1 text-sm text-slate-900 break-all">
                                                    {contractAddress}
                                                </p>
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-medium text-slate-500">
                                                    Token ID
                                                </h3>
                                                <p className="mt-1 text-sm text-slate-900">
                                                    {tokenId}
                                                </p>
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-medium text-slate-500">
                                                    Seller
                                                </h3>
                                                <p className="mono mt-1 text-sm text-slate-900 break-all">
                                                    {seller}
                                                </p>
                                            </div>

                                            <div className="pt-4">
                                                <button
                                                    onClick={handleApprove}
                                                    className="btn-primary w-full rounded-xl py-3 text-sm font-semibold"
                                                    disabled={isApprovalPending}
                                                >
                                                    {isApprovalPending
                                                        ? "Approving..."
                                                        : "Approve Payment Token"}
                                                </button>

                                                {approvalError && (
                                                    <div className="p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 mt-4">
                                                        {approvalError.message}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-6">
                                    <h2 className="section-title text-2xl font-semibold text-slate-900">
                                        Complete Purchase
                                    </h2>

                                    {isApprovalSuccess ? (
                                        <>
                                            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                                                Payment token approved! You can now complete the
                                                purchase.
                                            </div>

                                            <div className="flex flex-col md:flex-row gap-8">
                                                <div className="md:w-1/3">
                                                    <NFTBox
                                                        tokenId={tokenId}
                                                        contractAddress={contractAddress}
                                                        price={price}
                                                    />
                                                </div>

                                                <div className="md:w-2/3 space-y-4">
                                                    <button
                                                        onClick={handleBuy}
                                                        className="btn-primary w-full rounded-xl py-3 text-sm font-semibold"
                                                        disabled={isPurchasePending}
                                                    >
                                                        {isPurchasePending
                                                            ? "Processing..."
                                                            : "Buy Now"}
                                                    </button>

                                                    {purchaseError && (
                                                        <div className="p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 mt-4">
                                                            {purchaseError.message}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="p-4 bg-sky-50 text-sky-700 rounded-xl border border-sky-200">
                                            Waiting for approval transaction to be confirmed...
                                        </div>
                                    )}
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-6">
                                    <h2 className="section-title text-2xl font-semibold text-slate-900">
                                        Purchase Complete
                                    </h2>

                                    {isPurchaseSuccess ? (
                                        <>
                                            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                                                Congratulations! You have successfully purchased
                                                this NFT. You will be redirected to the homepage in
                                                a few seconds.
                                            </div>

                                            <div className="mx-auto w-64">
                                                <NFTBox
                                                    tokenId={tokenId}
                                                    contractAddress={contractAddress}
                                                    price={price}
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <div className="p-4 bg-sky-50 text-sky-700 rounded-xl border border-sky-200">
                                            Waiting for purchase transaction to be confirmed...
                                        </div>
                                    )}
                                </div>
                            )}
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
