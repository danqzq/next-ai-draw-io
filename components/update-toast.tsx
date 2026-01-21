"use client"

import { Download, Loader2, RefreshCw, X } from "lucide-react"
import type React from "react"
import { useCallback, useEffect, useRef } from "react"
import { toast } from "sonner"
import { useDictionary } from "@/hooks/use-dictionary"
import { formatMessage } from "@/lib/i18n/utils"

interface UpdateStatus {
    status:
        | "checking"
        | "available"
        | "not-available"
        | "downloading"
        | "downloaded"
        | "error"
    info?: {
        version?: string
        currentVersion?: string
    }
    progress?: {
        percent: number
    }
    error?: string
}

// Shared toast wrapper component
function ToastWrapper({
    children,
    onDismiss,
    showClose = true,
}: {
    children: React.ReactNode
    onDismiss?: () => void
    showClose?: boolean
}) {
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape" && onDismiss) {
            e.preventDefault()
            onDismiss()
        }
    }

    return (
        <div
            role="alert"
            aria-live="polite"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="relative w-[360px] overflow-hidden rounded-xl border border-border/50 bg-card p-4 shadow-soft animate-message-in"
        >
            {showClose && onDismiss && (
                <button
                    onClick={onDismiss}
                    className="absolute right-2 top-2 p-1.5 rounded-full text-muted-foreground/60 hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="Dismiss"
                >
                    <X className="w-4 h-4" />
                </button>
            )}
            {children}
        </div>
    )
}

function CheckingToast() {
    const dict = useDictionary()

    return (
        <ToastWrapper showClose={false}>
            <div className="flex items-center gap-2.5">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
                </div>
                <span className="text-sm text-foreground">
                    {dict.update.checking}
                </span>
            </div>
        </ToastWrapper>
    )
}

function DownloadingToast({ percent }: { percent: number }) {
    const dict = useDictionary()

    return (
        <ToastWrapper showClose={false}>
            <div className="flex items-center gap-2.5 mb-2">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Download className="w-4 h-4 text-blue-500" />
                </div>
                <span className="text-sm text-foreground">
                    {formatMessage(dict.update.downloading, { percent })}
                </span>
            </div>
            <div className="ml-10.5 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${percent}%` }}
                />
            </div>
        </ToastWrapper>
    )
}

function UpdateAvailableToast({
    version,
    onDownload,
    onDismiss,
}: {
    version: string
    onDownload: () => void
    onDismiss: () => void
}) {
    const dict = useDictionary()
    const t = dict.update

    return (
        <ToastWrapper onDismiss={onDismiss}>
            <div className="flex items-center gap-2.5 mb-3 pr-6">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Download
                        className="w-4 h-4 text-blue-500"
                        strokeWidth={2}
                    />
                </div>
                <h3 className="font-semibold text-foreground text-sm">
                    {formatMessage(t.available, { version })}
                </h3>
            </div>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => {
                        onDownload()
                        onDismiss()
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                    <Download className="w-3.5 h-3.5" />
                    {t.download}
                </button>
                <button
                    type="button"
                    onClick={onDismiss}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
                >
                    {t.later}
                </button>
            </div>
        </ToastWrapper>
    )
}

function UpdateReadyToast({
    version,
    onRestart,
    onDismiss,
}: {
    version: string
    onRestart: () => void
    onDismiss: () => void
}) {
    const dict = useDictionary()
    const t = dict.update

    return (
        <ToastWrapper onDismiss={onDismiss}>
            <div className="flex items-center gap-2.5 mb-3 pr-6">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <RefreshCw
                        className="w-4 h-4 text-green-500"
                        strokeWidth={2}
                    />
                </div>
                <h3 className="font-semibold text-foreground text-sm">
                    {formatMessage(t.downloaded, { version })}
                </h3>
            </div>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => {
                        onRestart()
                        onDismiss()
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors"
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t.restartNow}
                </button>
                <button
                    type="button"
                    onClick={onDismiss}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
                >
                    {t.later}
                </button>
            </div>
        </ToastWrapper>
    )
}

export function UpdateToast() {
    const dict = useDictionary()
    const t = dict.update
    const downloadingToastId = useRef<string | number | null>(null)

    const handleDownload = useCallback(() => {
        window.electronAPI?.downloadUpdate?.()
    }, [])

    const handleRestart = useCallback(() => {
        window.electronAPI?.quitAndInstall?.()
    }, [])

    const dismissDownloadingToast = useCallback(() => {
        if (downloadingToastId.current) {
            toast.dismiss(downloadingToastId.current)
            downloadingToastId.current = null
        }
    }, [])

    const handleUpdateStatus = useCallback(
        (status: UpdateStatus) => {
            const version = status.info?.version || ""

            switch (status.status) {
                case "checking":
                    toast.custom(() => <CheckingToast />, {
                        id: "update-checking",
                        duration: 15000,
                    })
                    break
                case "available":
                    toast.dismiss("update-checking")
                    toast.custom(
                        (id) => (
                            <UpdateAvailableToast
                                version={version}
                                onDownload={handleDownload}
                                onDismiss={() => toast.dismiss(id)}
                            />
                        ),
                        { id: "update-available", duration: Infinity },
                    )
                    break
                case "not-available":
                    toast.dismiss("update-checking")
                    toast.success(formatMessage(t.upToDate, { version }), {
                        id: "update-not-available",
                        duration: 4000,
                    })
                    break
                case "downloading": {
                    const percent = Math.round(status.progress?.percent || 0)
                    const toastId =
                        downloadingToastId.current || "update-downloading"
                    toast.custom(() => <DownloadingToast percent={percent} />, {
                        id: toastId,
                        duration: Infinity,
                    })
                    downloadingToastId.current = toastId
                    break
                }
                case "downloaded":
                    dismissDownloadingToast()
                    toast.custom(
                        (id) => (
                            <UpdateReadyToast
                                version={version}
                                onRestart={handleRestart}
                                onDismiss={() => toast.dismiss(id)}
                            />
                        ),
                        { id: "update-downloaded", duration: Infinity },
                    )
                    break
                case "error":
                    toast.dismiss("update-checking")
                    dismissDownloadingToast()
                    toast.error(
                        formatMessage(t.error, {
                            error: status.error || "Unknown error",
                        }),
                        { id: "update-error", duration: 5000 },
                    )
                    break
            }
        },
        [t, handleDownload, handleRestart, dismissDownloadingToast],
    )

    useEffect(() => {
        if (
            typeof window === "undefined" ||
            !window.electronAPI?.onUpdateStatus
        ) {
            return
        }

        const cleanup = window.electronAPI.onUpdateStatus(handleUpdateStatus)
        return () => cleanup?.()
    }, [handleUpdateStatus])

    return null
}
