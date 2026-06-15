import { useState, useEffect } from "react";
import { Download, Smartphone, Monitor, Share, Plus, MoreVertical, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const InstallPage = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(isIOSDevice);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    const installed = () => setIsInstalled(true);
    window.addEventListener("appinstalled", installed);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setDeferredPrompt(null);
  };

  if (isInstalled) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background text-foreground">
        <div className="rounded-full bg-primary/10 p-6 mb-6">
          <Check className="w-16 h-16 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Already Installed! 🎉</h1>
        <p className="text-muted-foreground text-center max-w-md">
          PharmPrep is installed on your device. Open it from your home screen for the best experience.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6 pb-24">
      <div className="max-w-lg mx-auto space-y-8">
        <div className="text-center space-y-3 pt-8">
          <div className="rounded-2xl bg-primary/10 p-4 w-20 h-20 mx-auto flex items-center justify-center">
            <Download className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Install PharmPrep</h1>
          <p className="text-muted-foreground">
            Add PharmPrep to your home screen for instant access, offline study, and a native app experience.
          </p>
        </div>

        {/* Native install button (Android/Desktop Chrome) */}
        {deferredPrompt && (
          <Button onClick={handleInstall} size="lg" className="w-full text-lg gap-2">
            <Download className="w-5 h-5" />
            Install PharmPrep
          </Button>
        )}

        {/* iOS instructions */}
        {isIOS && (
          <Card className="border-primary/20">
            <CardContent className="p-6 space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-primary" /> Install on iPhone/iPad
              </h2>
              <ol className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0">1</span>
                  <span>Tap the <Share className="inline w-4 h-4 mx-1" /> <strong>Share</strong> button in Safari's toolbar</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0">2</span>
                  <span>Scroll down and tap <Plus className="inline w-4 h-4 mx-1" /> <strong>Add to Home Screen</strong></span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0">3</span>
                  <span>Tap <strong>Add</strong> to confirm</span>
                </li>
              </ol>
            </CardContent>
          </Card>
        )}

        {/* Android fallback */}
        {!isIOS && !deferredPrompt && (
          <Card className="border-primary/20">
            <CardContent className="p-6 space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-primary" /> Install on Android
              </h2>
              <ol className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0">1</span>
                  <span>Tap <MoreVertical className="inline w-4 h-4 mx-1" /> the <strong>menu</strong> button in Chrome</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0">2</span>
                  <span>Tap <strong>Install app</strong> or <strong>Add to Home Screen</strong></span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0">3</span>
                  <span>Tap <strong>Install</strong> to confirm</span>
                </li>
              </ol>
            </CardContent>
          </Card>
        )}

        {/* Desktop */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Monitor className="w-5 h-5 text-primary" /> Desktop
            </h2>
            <p className="text-sm text-muted-foreground">
              In Chrome or Edge, click the install icon <Download className="inline w-4 h-4 mx-1" /> in the address bar, or use the browser menu → <strong>Install PharmPrep</strong>.
            </p>
          </CardContent>
        </Card>

        {/* Benefits */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: "⚡", label: "Instant Launch" },
            { icon: "📴", label: "Study Offline" },
            { icon: "📱", label: "Full Screen" },
            { icon: "🔔", label: "Home Screen Icon" },
          ].map((b) => (
            <div key={b.label} className="bg-card rounded-xl p-4 text-center border border-border">
              <span className="text-2xl">{b.icon}</span>
              <p className="text-sm font-medium mt-1">{b.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InstallPage;
