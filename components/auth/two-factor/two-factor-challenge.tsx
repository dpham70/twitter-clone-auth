"use client"

import { authQueryKeys, validateStringLength } from "@better-auth-ui/core"
import type { TwoFactorAuthClient } from "@better-auth-ui/core/plugins/two-factor"
import { useAuth, useAuthPlugin, useSession } from "@better-auth-ui/react"
import {
  useSendTwoFactorOtp,
  useVerifyBackupCode,
  useVerifyTotp,
  useVerifyTwoFactorOtp
} from "@better-auth-ui/react/plugins/two-factor"
import { useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  clearTwoFactorMethods,
  readTwoFactorMethods,
  type TwoFactorMethod
} from "@/lib/auth/two-factor-methods"
import { twoFactorPlugin } from "@better-auth-ui/core/plugins/two-factor"
import {
  RESEND_COOLDOWN_SECONDS,
  useResendCooldown
} from "@/lib/auth/use-resend-cooldown"
import { cn } from "@/lib/utils"
import { runAuthFormAction, submitAuthForm, useAuthForm } from "../auth-form"
import { OtpField } from "../otp-field"
import { useIsHydrated } from "../use-is-hydrated"

/** Challenge surfaces the view can render, in the order they are offered. */
type ChallengeMethod = TwoFactorMethod | "backup"

export type TwoFactorChallengeProps = {
  className?: string
  /** Whether the server can send codes by email. */
  canEmailCodes: boolean
}

/**
 * Second-factor challenge that finishes a pending sign-in.
 *
 * Better Auth answers a password sign-in with `twoFactorRedirect` instead of
 * a session, and the shared sign-in continuation sends the browser here with
 * the enabled methods in session storage. Verifying is what creates the
 * session, after which the original `redirectTo` is resumed.
 *
 * @param className - Additional CSS classes applied to the card.
 * @param canEmailCodes - Whether the server can send codes by email.
 */
export function TwoFactorChallenge({
  className,
  canEmailCodes
}: TwoFactorChallengeProps) {
  const {
    authClient,
    basePaths,
    localization,
    navigate,
    redirectTo,
    viewPaths
  } = useAuth<TwoFactorAuthClient>()
  const {
    backupCodes: backupCodesEnabled,
    codeLength,
    localization: twoFactorLocalization,
    trustDevice: trustDeviceEnabled
  } = useAuthPlugin(twoFactorPlugin)

  const twoFactorClient = authClient
  const session = useSession(authClient)
  const queryClient = useQueryClient()
  const isHydrated = useIsHydrated()

  const methods = useMemo<TwoFactorMethod[]>(() => {
    const configured: TwoFactorMethod[] = canEmailCodes
      ? ["totp", "otp"]
      : ["totp"]
    return isHydrated ? readTwoFactorMethods(configured) : configured
  }, [isHydrated, canEmailCodes])
  const [chosenMethod, setMethod] = useState<ChallengeMethod | null>(null)
  const method = chosenMethod ?? methods[0] ?? "totp"
  const [otpRequested, setOtpRequested] = useState(false)
  const { cooldown, isCoolingDown, startCooldown } = useResendCooldown()

  const onVerified = async () => {
    clearTwoFactorMethods()
    await queryClient.invalidateQueries({
      queryKey: authQueryKeys.listSessions(session.data?.user.id)
    })
    navigate({ to: redirectTo })
  }

  const { mutateAsync: sendTwoFactorOtp, isPending: isSendingOtp } =
    useSendTwoFactorOtp(twoFactorClient, {
      onSuccess: () => {
        setOtpRequested(true)
        startCooldown(RESEND_COOLDOWN_SECONDS)
      }
    })

  const { mutateAsync: verifyTotp, isPending: isVerifyingTotp } = useVerifyTotp(
    twoFactorClient,
    {
      onError: () => {
        form.setFieldValue("code", "")
      },
      onSuccess: onVerified
    }
  )

  const { mutateAsync: verifyTwoFactorOtp, isPending: isVerifyingOtp } =
    useVerifyTwoFactorOtp(twoFactorClient, {
      onError: () => {
        form.setFieldValue("code", "")
      },
      onSuccess: onVerified
    })

  const { mutateAsync: verifyBackupCode, isPending: isVerifyingBackupCode } =
    useVerifyBackupCode(twoFactorClient, { onSuccess: onVerified })

  const isPending =
    isSendingOtp || isVerifyingTotp || isVerifyingOtp || isVerifyingBackupCode
  const needsOtpRequest = method === "otp" && !otpRequested

  const form = useAuthForm({
    defaultValues: { backupCode: "", code: "", trustDevice: false },
    onSubmit: async ({ value }) => {
      const trust = trustDeviceEnabled ? { trustDevice: value.trustDevice } : {}
      if (method === "backup") {
        await verifyBackupCode({ code: value.backupCode.trim(), ...trust })
        return
      }
      await verifyCode(value.code)
    }
  })

  const switchMethod = (next: ChallengeMethod) => {
    form.setFieldValue("code", "")
    form.setFieldValue("backupCode", "")
    setMethod(next)
  }

  const verifyCode = async (completedCode: string) => {
    if (
      isPending ||
      needsOtpRequest ||
      method === "backup" ||
      completedCode.length !== codeLength
    ) {
      return
    }

    const trust = trustDeviceEnabled
      ? { trustDevice: form.state.values.trustDevice }
      : {}

    if (method === "otp") {
      await verifyTwoFactorOtp({ code: completedCode, ...trust })
      return
    }

    await verifyTotp({ code: completedCode, ...trust })
  }

  const description =
    method === "backup"
      ? twoFactorLocalization.backupCodeDescription
      : method === "otp"
        ? twoFactorLocalization.emailedCodeDescription
        : twoFactorLocalization.authenticatorCodeDescription

  const alternatives: { key: ChallengeMethod; label: string }[] = [
    ...(method !== "totp" && methods.includes("totp")
      ? [
          {
            key: "totp" as const,
            label: twoFactorLocalization.useAuthenticator
          }
        ]
      : []),
    ...(method !== "otp" && methods.includes("otp")
      ? [{ key: "otp" as const, label: twoFactorLocalization.useEmailedCode }]
      : []),
    ...(method !== "backup" && backupCodesEnabled
      ? [{ key: "backup" as const, label: twoFactorLocalization.useBackupCode }]
      : [])
  ]

  return (
    <Card className={cn("w-full max-w-sm", className)}>
      <CardHeader>
        <CardTitle className="text-xl">
          {twoFactorLocalization.twoFactor}
        </CardTitle>

        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent>
        <form.AppForm>
          <form.AuthFormRoot>
            <FieldGroup>
              {method === "backup" ? (
                <form.AppField
                  name="backupCode"
                  validators={{
                    onChange: ({ value }) =>
                      validateStringLength(value, {
                        requiredMessage: localization.auth.fieldRequired,
                        trim: true
                      })
                  }}
                >
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor="backupCode">
                        {twoFactorLocalization.backupCode}
                      </FieldLabel>

                      <Input
                        id="backupCode"
                        name={field.name}
                        autoComplete="one-time-code"
                        required
                        disabled={isPending}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) => {
                          field.handleChange(event.target.value)
                        }}
                      />
                    </Field>
                  )}
                </form.AppField>
              ) : (
                <form.AppField name="code">
                  {(field) => (
                    <OtpField
                      disabled={isPending || needsOtpRequest}
                      label={
                        method === "otp"
                          ? twoFactorLocalization.emailedCode
                          : twoFactorLocalization.authenticatorCode
                      }
                      length={codeLength}
                      name={field.name}
                      value={field.state.value}
                      onChange={field.handleChange}
                      onComplete={() => void submitAuthForm(form)}
                    />
                  )}
                </form.AppField>
              )}

              {trustDeviceEnabled && (
                <form.AppField name="trustDevice">
                  {(field) => (
                    <Field orientation="horizontal" className="pointer-coarse:min-h-11">
                      <Checkbox
                        id="trustDevice"
                        className="after:-inset-3.5"
                        name={field.name}
                        checked={field.state.value}
                        disabled={isPending}
                        onCheckedChange={(checked) => {
                          field.handleChange(
                            typeof checked === "boolean" && checked
                          )
                        }}
                      />

                      <FieldLabel
                        htmlFor="trustDevice"
                        className="font-normal pointer-coarse:min-h-11"
                      >
                        {twoFactorLocalization.trustDevice}
                      </FieldLabel>
                    </Field>
                  )}
                </form.AppField>
              )}

              <form.AuthFormServerError />

              <div className="flex flex-col gap-3">
                {needsOtpRequest ? (
                  <Button
                    type="button"
                    className="pointer-coarse:h-11"
                    disabled={isSendingOtp}
                    onClick={() =>
                      void runAuthFormAction(form, () => sendTwoFactorOtp())
                    }
                  >
                    {isSendingOtp && <Spinner />}

                    {twoFactorLocalization.sendEmailCode}
                  </Button>
                ) : (
                  <form.Subscribe selector={(state) => state.values.code}>
                    {(code) => (
                      <form.AuthFormSubmitButton
                        isPending={isPending}
                        disabled={
                          isPending ||
                          (method !== "backup" && code.length !== codeLength)
                        }
                      >
                        {twoFactorLocalization.verify}
                      </form.AuthFormSubmitButton>
                    )}
                  </form.Subscribe>
                )}

                {method === "otp" && otpRequested && (
                  <Button
                    type="button"
                    variant="outline"
                    className="pointer-coarse:h-11"
                    disabled={isPending || isCoolingDown}
                    onClick={() =>
                      void runAuthFormAction(form, () => sendTwoFactorOtp())
                    }
                  >
                    {isCoolingDown
                      ? localization.auth.resendIn.replace(
                          "{{seconds}}",
                          String(cooldown)
                        )
                      : localization.auth.resend}
                  </Button>
                )}

                {alternatives.map((alternative) => (
                  <Button
                    type="button"
                    variant="ghost"
                    className="pointer-coarse:h-11"
                    key={alternative.key}
                    disabled={isPending}
                    onClick={() => {
                      switchMethod(alternative.key)
                    }}
                  >
                    {alternative.label}
                  </Button>
                ))}
              </div>
            </FieldGroup>
          </form.AuthFormRoot>
        </form.AppForm>

        <div className="flex flex-col gap-3 items-center w-full mt-4">
          <FieldDescription className="text-center">
            <Link
              href={`${basePaths.auth}/${viewPaths.auth.signIn}`}
              className="underline underline-offset-4 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
            >
              {twoFactorLocalization.backToSignIn}
            </Link>
          </FieldDescription>
        </div>
      </CardContent>
    </Card>
  )
}
