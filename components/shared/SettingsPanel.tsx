"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi, notificationsApi, usersApi } from "@/lib/api";
import { useAuth } from "@/lib/auth/context";
import { messageFor } from "@/lib/errors";
import { useToast } from "@/components/ui/Toast";
import { Card, Field, Input } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/bits";
import { IconBell } from "@/components/ui/icons";
import { getPushPermissionState, subscribeToPush, unsubscribeFromPush } from "@/lib/push";

export function SettingsPanel() {
  const { logout } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">("default");
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [jobAlerts, setJobAlerts] = useState(true);
  const [messageAlerts, setMessageAlerts] = useState(true);
  const [verificationAlerts, setVerificationAlerts] = useState(true);
  const [marketingAlerts, setMarketingAlerts] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) setPushPermission(getPushPermissionState());
      try {
        const prefs = await notificationsApi.preferences();
        if (!mounted) return;
        setNotificationsEnabled(prefs.in_app_enabled);
        setPushEnabled(prefs.push_enabled);
      } catch {
        // Keep defaults; settings page should still be usable.
      } finally {
        if (mounted) setPrefsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  async function changePassword() {
    if (pw.next.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (pw.next !== pw.confirm) {
      toast.error("New passwords don't match.");
      return;
    }
    setPwBusy(true);
    try {
      await authApi.changePassword(pw.current, pw.next);
      toast.success("Password updated.");
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error(messageFor(err));
    } finally {
      setPwBusy(false);
    }
  }

  async function toggleInApp(enabled: boolean) {
    setNotificationsEnabled(enabled);
    try {
      await notificationsApi.updatePreferences({ inAppEnabled: enabled });
      toast.success(enabled ? "In-app notifications enabled." : "In-app notifications disabled.");
    } catch (err) {
      setNotificationsEnabled(!enabled);
      toast.error(messageFor(err));
    }
  }

  async function togglePush(enabled: boolean) {
    setPushBusy(true);
    try {
      if (enabled) {
        const result = await subscribeToPush();
        setPushPermission(getPushPermissionState());
        if (!result.ok) {
          toast.error(result.reason);
          return;
        }
        await notificationsApi.updatePreferences({ pushEnabled: true });
        setPushEnabled(true);
        toast.success("Background push notifications enabled.");
      } else {
        await unsubscribeFromPush();
        await notificationsApi.updatePreferences({ pushEnabled: false });
        setPushEnabled(false);
        toast.success("Background push notifications disabled on this device.");
      }
    } catch (err) {
      toast.error(messageFor(err));
    } finally {
      setPushBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" subtitle="Manage your account." />

      {/* Change password */}
      <Card className="p-5">
        <h2 className="text-base font-semibold text-ink">Change password</h2>
        <div className="mt-4 space-y-4">
          <Field label="Current password">
            <Input type="password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} autoComplete="current-password" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New password" hint="At least 8 characters.">
              <Input type="password" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} autoComplete="new-password" />
            </Field>
            <Field label="Confirm new password">
              <Input type="password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} autoComplete="new-password" />
            </Field>
          </div>
          <div className="flex justify-end">
            <Button onClick={changePassword} loading={pwBusy} disabled={!pw.current || !pw.next}>
              Update password
            </Button>
          </div>
        </div>
      </Card>

      {/* Notification preferences */}
      <Card className="mt-6 p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-ink">Notifications</h2>
          <p className="mt-1 text-sm text-muted">
            Manage in-app and background push notifications. Background push requires browser
            permission and works on supported browsers, including installed PWAs.
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-line">
            <div>
              <p className="text-sm text-ink">In-app notifications</p>
              <p className="text-xs text-muted">Show updates in your Deevi notification feed.</p>
            </div>
            <Toggle
              checked={notificationsEnabled}
              onChange={toggleInApp}
              label="In-app notifications"
              disabled={prefsLoading}
            />
          </div>
          <div className="flex items-center justify-between py-2 border-b border-line">
            <div>
              <p className="text-sm text-ink">Background push notifications</p>
              <p className="text-xs text-muted">
                Receive alerts when Deevi is closed, in background, or your phone is locked.
              </p>
              {pushPermission === "denied" && (
                <p className="mt-1 text-xs text-danger-600">
                  Browser permission is denied. Enable notifications in browser/site settings, then try again.
                </p>
              )}
              {pushPermission === "unsupported" && (
                <p className="mt-1 text-xs text-muted">
                  This browser does not support Web Push notifications.
                </p>
              )}
            </div>
            <Toggle
              checked={pushEnabled}
              onChange={togglePush}
              label="Background push notifications"
              disabled={prefsLoading || pushBusy || pushPermission === "unsupported"}
            />
          </div>
        </div>
        <p className="mt-3 text-xs text-muted">
          <IconBell size={14} className="mr-1 inline" /> Important account and job updates may still appear in-app.
        </p>
      </Card>

      {/* Danger zone */}
      <Card className="mt-6 border-danger-600/20 p-5">
        <h2 className="text-base font-semibold text-ink">Deactivate account</h2>
        <p className="mt-1 text-sm text-muted">
          Your account will be deactivated and you&apos;ll be signed out. Contact support if you
          want it restored.
        </p>
        <div className="mt-4">
          <Button variant="danger" onClick={() => setDeactivate(true)}>Deactivate my account</Button>
        </div>
      </Card>

      <ConfirmDialog
        open={deactivate}
        onClose={() => setDeactivate(false)}
        title="Deactivate your account?"
        message="You'll be signed out immediately. This can only be undone by contacting support."
        confirmLabel="Deactivate"
        danger
        withReason
        reasonLabel="Reason (optional)"
        onConfirm={async (reason) => {
          try {
            await usersApi.deactivate(reason);
            await logout();
            router.replace("/login");
          } catch (err) {
            toast.error(messageFor(err));
          }
        }}
      />
    </div>
  );
}
