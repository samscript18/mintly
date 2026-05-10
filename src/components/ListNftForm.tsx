// components/ListNftForm.tsx
"use client"

import { useState } from "react"
import {
    useAccount,
    useChainId,
    useWriteContract,
    useReadContract,
    useWaitForTransactionReceipt,
} from "wagmi"
import { parseEther } from "viem"
import { chainsToContracts, nftAbi, marketplaceAbi } from "@/constants"
import NFTBox from "@/components/NFTBox"
import { addDecimalsToPrice } from "../utils/formatPrice"

export default function ListNftForm() {
    const { address } = useAccount()
    const chainId = useChainId()
    const marketplaceAddress =
        (chainsToContracts[chainId]?.nftMarketplace as `0x${string}`) || "0x"

    const [nftAddress, setNftAddress] = useState("")
    const [tokenId, setTokenId] = useState("")
    const [price, setPrice] = useState("")
    const [step, setStep] = useState(1) // 1: Form Input, 2: Preview, 3: Approval, 4: Listing

    // For NFT owner verification
    const { data: ownerData } = useReadContract({
        abi: nftAbi,
        address: nftAddress as `0x${string}`,
        functionName: "ownerOf",
        args: tokenId ? [BigInt(tokenId)] : undefined,
    })

    // For NFT approval
    const {
        data: approvalHash,
        isPending: isApprovalPending,
        writeContract: approveNft,
        error: approvalError,
    } = useWriteContract()

    // For listing NFT
    const {
        data: listingHash,
        isPending: isListingPending,
        writeContract: listNft,
        error: listingError,
    } = useWriteContract()

    // Transaction receipts
    const { isSuccess: isApprovalSuccess } = useWaitForTransactionReceipt({
        hash: approvalHash,
    })

    const { isSuccess: isListingSuccess } = useWaitForTransactionReceipt({
        hash: listingHash,
    })

    // Check if user owns the NFT
    const isOwner = ownerData === address

    if (ownerData && price) {
        if (!isOwner) {
            console.log("You are not the owner, the owner is: ", ownerData)
        } else {
            console.log("You are the owner")
        }
    }

    // Handle form submission to proceed to preview
    const handlePreview = (e: React.FormEvent) => {
        e.preventDefault()
        if (nftAddress && tokenId && price) {
            setStep(2)
        }
    }

    // Handle approve NFT for marketplace
    const handleApprove = async () => {
        if (!nftAddress || !tokenId) return

        try {
            await approveNft({
                abi: nftAbi,
                address: nftAddress as `0x${string}`,
                functionName: "approve",
                args: [marketplaceAddress, BigInt(tokenId)],
            })
            setStep(3)
        } catch (error) {
            console.error("Error approving NFT:", error)
        }
    }

    // Handle list NFT
    const handleList = async () => {
        if (!nftAddress || !tokenId || !price) return

        try {
            const formattedPrice = addDecimalsToPrice(price)
            await listNft({
                abi: marketplaceAbi,
                address: marketplaceAddress,
                functionName: "listItem",
                args: [nftAddress as `0x${string}`, BigInt(tokenId), formattedPrice],
            })
            setStep(4)
        } catch (error) {
            console.error("Error listing NFT:", error)
        }
    }

    return (
        <div className="glass rounded-3xl p-6 md:p-8">
            {step === 1 && (
                <form onSubmit={handlePreview} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">
                            NFT Contract Address
                        </label>
                        <input
                            type="text"
                            className="input-base w-full"
                            placeholder="0x..."
                            value={nftAddress}
                            onChange={e => setNftAddress(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">
                            Token ID
                        </label>
                        <input
                            type="text"
                            className="input-base w-full"
                            placeholder="1"
                            value={tokenId}
                            onChange={e => setTokenId(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">
                            Price (USDC)
                        </label>
                        <input
                            type="text"
                            className="input-base w-full"
                            placeholder="0.1"
                            value={price}
                            onChange={e => setPrice(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-primary w-full rounded-xl py-3 text-sm font-semibold"
                    >
                        Preview Listing
                    </button>
                </form>
            )}

            {step === 2 && (
                <div className="space-y-6">
                    <h2 className="section-title text-2xl font-semibold text-slate-900">
                        Preview Your Listing
                    </h2>

                    {!isOwner ? (
                        <div className="p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200">
                            You don&apos;t own this NFT. Please make sure you entered the correct
                            contract address and token ID.
                        </div>
                    ) : (
                        <>
                            <div className="w-64 mx-auto">
                                <NFTBox
                                    tokenId={tokenId}
                                    contractAddress={nftAddress}
                                    price={addDecimalsToPrice(price)}
                                />
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <button
                                    onClick={() => setStep(1)}
                                    className="btn-secondary flex-1 rounded-xl py-3 text-sm font-semibold"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleApprove}
                                    className="btn-primary flex-1 rounded-xl py-3 text-sm font-semibold"
                                    disabled={isApprovalPending}
                                >
                                    {isApprovalPending ? "Approving..." : "Approve NFT"}
                                </button>
                            </div>

                            {approvalError && (
                                <div className="p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 mt-4">
                                    {approvalError.message}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6">
                    <h2 className="section-title text-2xl font-semibold text-slate-900">
                        List Your NFT
                    </h2>

                    {isApprovalSuccess ? (
                        <>
                            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                                Approval successful! You can now list your NFT on the marketplace.
                            </div>

                            <div className="w-64 mx-auto">
                                <NFTBox
                                    tokenId={tokenId}
                                    contractAddress={nftAddress}
                                    price={addDecimalsToPrice(price)}
                                />
                            </div>

                            <button
                                onClick={handleList}
                                className="btn-primary w-full rounded-xl py-3 text-sm font-semibold"
                                disabled={isListingPending}
                            >
                                {isListingPending ? "Listing..." : "List NFT for Sale"}
                            </button>

                            {listingError && (
                                <div className="p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 mt-4">
                                    {listingError.message}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="p-4 bg-sky-50 text-sky-700 rounded-xl border border-sky-200">
                            Waiting for approval transaction to be confirmed...
                        </div>
                    )}
                </div>
            )}

            {step === 4 && (
                <div className="space-y-6">
                    <h2 className="section-title text-2xl font-semibold text-slate-900">
                        NFT Listed
                    </h2>

                    {isListingSuccess ? (
                        <>
                            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                                Your NFT has been successfully listed on the marketplace!
                            </div>

                            <div className="w-64 mx-auto">
                                <NFTBox
                                    tokenId={tokenId}
                                    contractAddress={nftAddress}
                                    price={addDecimalsToPrice(price)}
                                />
                            </div>

                            <div className="flex">
                                <button
                                    onClick={() => {
                                        setNftAddress("")
                                        setTokenId("")
                                        setPrice("")
                                        setStep(1)
                                    }}
                                    className="btn-primary flex-1 rounded-xl py-3 text-sm font-semibold"
                                >
                                    List Another NFT
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="p-4 bg-sky-50 text-sky-700 rounded-xl border border-sky-200">
                            Waiting for listing transaction to be confirmed...
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
