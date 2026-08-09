import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { toast } from "react-hot-toast";
import { User, Mail, Save, Loader2, Camera } from "lucide-react";

export default function Settings() {
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setEmail(data.user.email ?? "");
        setDisplayName(
          data.user.user_metadata?.display_name ||
            data.user.user_metadata?.full_name ||
            ""
        );
        setAvatarUrl(data.user.user_metadata?.avatar_url || "");
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      data: {
        display_name: displayName.trim() || null,
        avatar_url: avatarUrl.trim() || null,
      },
    });

    if (error) {
      toast.error("Couldn't save your profile. Please try again.");
    } else {
      toast.success("Profile updated successfully!");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Settings
        </h2>
        <p className="mt-1 text-sm text-foreground/60">
          Manage your profile and preferences
        </p>
      </div>

      {/* Profile card */}
      <div className="rounded-xl border border-border bg-white shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <h3 className="font-heading font-semibold text-foreground">
            Profile
          </h3>
        </div>

        <div className="p-6 space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="h-16 w-16 rounded-full object-cover border-2 border-border"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 border-2 border-border">
                  <Camera className="h-6 w-6 text-primary/60" />
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Profile Picture
              </p>
              <p className="text-xs text-foreground/50 mt-0.5">
                Paste an image URL to set your avatar
              </p>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="mt-2 w-full max-w-xs rounded-lg border border-border bg-white px-3 py-1.5 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
              />
            </div>
          </div>

          {/* Display name */}
          <div className="space-y-1.5">
            <label
              htmlFor="display-name"
              className="text-sm font-medium text-foreground flex items-center gap-2"
            >
              <User className="h-4 w-4 text-foreground/40" />
              Display Name
            </label>
            <input
              id="display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
            />
          </div>

          {/* Email (read-only) */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <Mail className="h-4 w-4 text-foreground/40" />
              Email
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm text-foreground/60 cursor-not-allowed"
            />
            <p className="text-xs text-foreground/40">
              Email address cannot be changed here
            </p>
          </div>

          {/* Save */}
          <div className="pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-xl border border-destructive/30 bg-white shadow-sm">
        <div className="border-b border-destructive/20 px-6 py-4">
          <h3 className="font-heading font-semibold text-destructive">
            Account
          </h3>
        </div>
        <div className="p-6">
          <p className="text-sm text-foreground/60">
            Your account is managed via Supabase Auth. To change your password or
            manage authentication settings, please visit your account settings.
          </p>
        </div>
      </div>
    </div>
  );
}
