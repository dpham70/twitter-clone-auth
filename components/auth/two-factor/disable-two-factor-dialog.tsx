"use client"

import type { TwoFactorAuthClient } from "@better-auth-ui/core/plugins/two-factor"
import { useAuth, useAuthPlugin } from "@better-auth-ui/react"
import { useDisableTwoFactor } from "@better-auth-ui/react/plugins/two-factor"
import { ShieldAlert } from "lucide-react"
import { toast } from "react-hot-toast"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { twoFactorPlugin } from "@better-auth-ui/core/plugins/two-factor"
import { useTwoFactorPasswordRequirement } from "@/lib/auth/use-two-factor-password"
import { useAuthForm } from "../auth-form"

export type DisableTwoFactorDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

/**
 * Confirm turning two-factor off.
 *
 * @param open - Whether the dialog is open.
 * @param onOpenChange - Called when the dialog requests an open state change.
 */
export function DisableTwoFactorDialog({
  open,
  onOpenChange,
  onCloseAutoFocus
}: DisableTwoFactorDialogProps) {
  const { authClient, localization } = useAuth<TwoFactorAuthClient>()
  const { localization: twoFactorLocalization } = useAuthPlugin(twoFactorPlugin)
  const { isPending: isResolvingPasswordRequirement, requiresPassword } =
    useTwoFactorPasswordRequirement()

  const { mutateAsync: disableTwoFactor, isPending: isDisabling } =
    useDisableTwoFactor(authClient, {
      onSuccess: () => {
        toast.success(twoFactorLocalization.twoFactorDisabled)
        handleOpenChange(false)
      }
    })

  const isPending = isDisabling || isResolvingPasswordRequirement

  const form = useAuthForm({
    defaultValues: { password: "" },
    onSubmit: async ({ value }) =>
      disableTwoFactor(requiresPassword ? { password: value.password } : {})
  })

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen)
    if (!nextOpen) form.reset()
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        // Keep the result of a running request visible.
        if (!isDisabling) handleOpenChange(nextOpen)
      }}
    >
      <AlertDialogContent
        className="w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <form.AppForm>
          <form.AuthFormRoot className="flex flex-col gap-6">
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                <ShieldAlert />
              </AlertDialogMedia>

              <AlertDialogTitle>
                {twoFactorLocalization.disableTwoFactor}
              </AlertDialogTitle>

              <AlertDialogDescription>
                {requiresPassword
                  ? twoFactorLocalization.passwordConfirmation
                  : twoFactorLocalization.twoFactorDescription}
              </AlertDialogDescription>
            </AlertDialogHeader>

            {requiresPassword && (
              <form.AppField name="password">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor="disable-two-factor-password">
                      {localization.auth.password}
                    </FieldLabel>

                    <Input
                      id="disable-two-factor-password"
                      name={field.name}
                      type="password"
                      autoComplete="current-password"
                      required
                      placeholder={localization.auth.passwordPlaceholder}
                      disabled={isPending}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                      }}
                    />

                    <field.AuthFormFieldError />
                  </Field>
                )}
              </form.AppField>
            )}

            <form.AuthFormServerError />

            <AlertDialogFooter>
              <AlertDialogCancel className="pointer-coarse:h-11" disabled={isPending}>
                {localization.settings.cancel}
              </AlertDialogCancel>

              <form.AuthFormSubmitButton
                isPending={isPending}
                variant="destructive"
                disabled={isPending}
              >
                {twoFactorLocalization.disableTwoFactor}
              </form.AuthFormSubmitButton>
            </AlertDialogFooter>
          </form.AuthFormRoot>
        </form.AppForm>
      </AlertDialogContent>
    </AlertDialog>
  )
}
