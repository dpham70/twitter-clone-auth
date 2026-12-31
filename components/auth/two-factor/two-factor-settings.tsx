"use client"

import { useAuth, useAuthPlugin, useSession } from "@better-auth-ui/react"
import { ShieldCheck } from "lucide-react"
import { type MouseEvent, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { twoFactorPlugin } from "@better-auth-ui/core/plugins/two-factor"
import { cn } from "@/lib/utils"
import { DisableTwoFactorDialog } from "./disable-two-factor-dialog"
import { EnableTwoFactorDialog } from "./enable-two-factor-dialog"
import { RegenerateBackupCodesDialog } from "./regenerate-backup-codes-dialog"

export type TwoFactorSettingsProps = {
  className?: string
}

/**
 * Security-settings card for enrolling in and managing two-factor auth.
 *
 * Reads `user.twoFactorEnabled` from the session — the field the Better Auth
 * two-factor plugin adds — so the card reflects enrollment without an extra
 * request.
 *
 * @param className - Additional CSS classes applied to the card.
 */
export function TwoFactorSettings({ className }: TwoFactorSettingsProps) {
  const { authClient } = useAuth()
  const {
    backupCodes: backupCodesEnabled,
    localization: twoFactorLocalization
  } = useAuthPlugin(twoFactorPlugin)

  const { data: session, isPending } = useSession(authClient)
  const user = session?.user
  const isEnabled = Boolean(
    user && "twoFactorEnabled" in user && user.twoFactorEnabled
  )

  const [enableOpen, setEnableOpen] = useState(false)
  const [disableOpen, setDisableOpen] = useState(false)
  const [regenerateOpen, setRegenerateOpen] = useState(false)

  // The dialogs open from state, so focus has to be sent back by hand.
  const launcherRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const rememberLauncher = (event: MouseEvent<HTMLButtonElement>) => {
    launcherRef.current = event.currentTarget
  }

  const restoreFocus = (event: Event) => {
    event.preventDefault()
    // The launcher is gone once two-factor has been turned on or off.
    const launcher = launcherRef.current
    const target = launcher?.isConnected ? launcher : headingRef.current
    target?.focus()
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-sm font-semibold outline-none"
        >
          {twoFactorLocalization.twoFactor}
        </h2>

        {isEnabled && (
          <Button
            className="shrink-0 pointer-coarse:h-11"
            size="sm"
            variant="destructive"
            onClick={(event) => {
              rememberLauncher(event)
              setDisableOpen(true)
            }}
          >
            {twoFactorLocalization.disableTwoFactor}
          </Button>
        )}
      </div>

      {!isPending && !isEnabled ? (
        <Card className="p-0">
          <CardContent className="p-0">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ShieldCheck />
                </EmptyMedia>
                <EmptyTitle>
                  {twoFactorLocalization.twoFactorDisabled}
                </EmptyTitle>
                <EmptyDescription>
                  {twoFactorLocalization.twoFactorDescription}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  className="pointer-coarse:h-11"
                  size="sm"
                  onClick={(event) => {
                    rememberLauncher(event)
                    setEnableOpen(true)
                  }}
                >
                  {twoFactorLocalization.enableTwoFactor}
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {isPending ? (
              <Skeleton className="h-5 w-48" />
            ) : (
              <p className="text-sm font-medium">
                {twoFactorLocalization.twoFactorEnabled}
              </p>
            )}

            <p className="text-muted-foreground text-sm">
              {twoFactorLocalization.twoFactorDescription}
            </p>

            {isEnabled && backupCodesEnabled && (
              <Button
                className="self-start pointer-coarse:h-11"
                size="sm"
                variant="outline"
                onClick={(event) => {
                  rememberLauncher(event)
                  setRegenerateOpen(true)
                }}
              >
                {twoFactorLocalization.regenerateBackupCodes}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <EnableTwoFactorDialog
        open={enableOpen}
        onOpenChange={setEnableOpen}
        onCloseAutoFocus={restoreFocus}
      />
      <DisableTwoFactorDialog
        open={disableOpen}
        onOpenChange={setDisableOpen}
        onCloseAutoFocus={restoreFocus}
      />
      <RegenerateBackupCodesDialog
        open={regenerateOpen}
        onOpenChange={setRegenerateOpen}
        onCloseAutoFocus={restoreFocus}
      />
    </div>
  )
}
