import { app, type BrowserWindow } from "electron"
import { autoUpdater, type UpdateInfo } from "electron-updater"

// Store reference to main window for sending update events
let mainWindow: BrowserWindow | null = null

/**
 * Update event types sent to renderer
 */
export interface UpdateProgressInfo {
    bytesPerSecond: number
    percent: number
    transferred: number
    total: number
}

export interface UpdateStatus {
    status:
        | "checking"
        | "available"
        | "not-available"
        | "downloading"
        | "downloaded"
        | "error"
    info?: UpdateInfo & { currentVersion?: string }
    progress?: UpdateProgressInfo
    error?: string
}

/**
 * Initialize the auto-updater with event handlers
 */
export function initAutoUpdater(window: BrowserWindow): void {
    mainWindow = window

    // Configure auto-updater settings
    autoUpdater.autoDownload = false // Don't auto-download, let user decide
    autoUpdater.autoInstallOnAppQuit = true // Install on quit if downloaded

    autoUpdater.forceDevUpdateConfig = true

    // Enable logging for debugging
    autoUpdater.logger = console
    ;(autoUpdater.logger as typeof console).info("Auto-updater initialized")

    // Event: Checking for updates
    autoUpdater.on("checking-for-update", () => {
        console.log("Checking for update")
        sendUpdateStatus({ status: "checking" })
    })

    // Event: Update available
    autoUpdater.on("update-available", (info: UpdateInfo) => {
        console.log("Update available:", info.version)
        const currentVersion = app.getVersion()
        sendUpdateStatus({
            status: "available",
            info: { ...info, currentVersion },
        })
    })

    // Event: No update available
    autoUpdater.on("update-not-available", (info: UpdateInfo) => {
        console.log("No update available")
        sendUpdateStatus({ status: "not-available", info })
    })

    // Event: Download progress
    autoUpdater.on("download-progress", (progress) => {
        console.log(`Download progress: ${progress.percent.toFixed(1)}%`)
        sendUpdateStatus({
            status: "downloading",
            progress: {
                bytesPerSecond: progress.bytesPerSecond,
                percent: progress.percent,
                transferred: progress.transferred,
                total: progress.total,
            },
        })
    })

    // Event: Update downloaded
    autoUpdater.on("update-downloaded", (info: UpdateInfo) => {
        console.log("Update downloaded:", info.version)
        sendUpdateStatus({ status: "downloaded", info })
    })

    // Event: Error
    autoUpdater.on("error", (error: Error) => {
        console.error("Auto-updater error:", error.message)
        sendUpdateStatus({ status: "error", error: error.message })
    })
}

/**
 * Send update status to renderer process
 */
function sendUpdateStatus(status: UpdateStatus): void {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("update-status", status)
    }
}

/**
 * Check for updates manually
 */
export async function checkForUpdates(): Promise<void> {
    try {
        await autoUpdater.checkForUpdates()
    } catch (error) {
        console.error("Error checking for updates:", error)
        sendUpdateStatus({
            status: "error",
            error: error instanceof Error ? error.message : "Unknown error",
        })
    }
}

/**
 * Download the available update
 */
export async function downloadUpdate(): Promise<void> {
    try {
        await autoUpdater.downloadUpdate()
    } catch (error) {
        console.error("Error downloading update:", error)
        sendUpdateStatus({
            status: "error",
            error: error instanceof Error ? error.message : "Unknown error",
        })
    }
}

/**
 * Quit the app and install the downloaded update
 */
export function quitAndInstall(): void {
    autoUpdater.quitAndInstall()
}
