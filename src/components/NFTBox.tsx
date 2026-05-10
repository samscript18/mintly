import React, { useState, useEffect } from "react"
import Image from "next/image"
import { useReadContract } from "wagmi"
import { cakeAbi } from "../constants"
import formatPrice from "../utils/formatPrice"

interface NFTBoxProps {
    tokenId: string
    contractAddress: string
    price: string
}

export default function NFTBox({ tokenId, contractAddress, price }: NFTBoxProps) {
    const [nftImageUrl, setNftImageUrl] = useState<string | null>(null)
    const [isLoadingImage, setIsLoadingImage] = useState(false)
    const [imageError, setImageError] = useState(false)

    const {
        data: tokenURIData,
        isLoading: isTokenURILoading,
        error: tokenURIError,
    } = useReadContract({
        abi: cakeAbi,
        address: contractAddress as `0x${string}`,
        functionName: "tokenURI",
        args: [tokenId ? BigInt(tokenId) : undefined],
        query: {
            enabled: !!tokenId && !!contractAddress,
        },
    })

    useEffect(() => {
        if (tokenURIData && !isTokenURILoading) {
            const fetchMetadata = async () => {
                setIsLoadingImage(true)
                try {
                    const uri = tokenURIData as string
                    let url = uri

                    const response = await fetch(url)
                    const metadata = await response.json()

                    let imageUrl = metadata.image

                    setNftImageUrl(imageUrl)
                } catch (error) {
                    console.error("Error fetching metadata:", error)
                    setImageError(true)
                } finally {
                    setIsLoadingImage(false)
                }
            }

            fetchMetadata()
        }
    }, [tokenURIData, isTokenURILoading, tokenId, contractAddress])

    return (
        <div className="panel overflow-hidden transition-shadow hover:shadow-lg">
            <div className="aspect-square relative bg-slate-100">
                {isLoadingImage || isTokenURILoading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="animate-pulse text-slate-500">Loading...</span>
                    </div>
                ) : imageError || tokenURIError || !nftImageUrl ? (
                    <Image
                        src="/placeholder.png"
                        alt={`NFT ${tokenId}`}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <Image
                        src={nftImageUrl}
                        alt={`NFT ${tokenId}`}
                        fill
                        className="object-cover"
                        onError={() => setImageError(true)}
                    />
                )}
            </div>
            <div className="p-4">
                <div className="flex justify-between items-center mb-2">
                    <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Token</p>
                        <h3 className="text-lg font-semibold">#{tokenId}</h3>
                    </div>
                    <span className="tag">{formatPrice(price)}</span>
                </div>
                <p className="text-xs text-slate-500 mono" title={contractAddress}>
                    {contractAddress}
                </p>
            </div>
        </div>
    )
}
