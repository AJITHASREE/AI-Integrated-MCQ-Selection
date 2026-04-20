import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPassword() {
  const [step, setStep] = useState<"phone" | "otp" | "reset">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [foundEmail, setFoundEmail] = useState("");

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const registered = JSON.parse(localStorage.getItem("mcq_registered") || "[]");
    const user = registered.find((u: any) => u.phone === phone);
    if (!user) {
      setError("No account found with this phone number");
      return;
    }
    setFoundEmail(user.email);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    toast.success(`OTP sent: ${code}`, { description: "In production, this would be sent via SMS" });
    setStep("otp");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (otp !== generatedOtp) {
      setError("Invalid OTP. Please try again.");
      return;
    }
    setStep("reset");
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (newPassword !== confirmPassword) { setError("Passwords do not match"); return; }

    const registered = JSON.parse(localStorage.getItem("mcq_registered") || "[]");
    const idx = registered.findIndex((u: any) => u.phone === phone);
    if (idx >= 0) {
      registered[idx].password = newPassword;
      localStorage.setItem("mcq_registered", JSON.stringify(registered));
      toast.success("Password reset successfully! You can now sign in.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-hero p-4">
      <Card className="w-full max-w-md border-border/50 bg-card shadow-lg">
        <CardHeader className="text-center">
          <Link to="/" className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </Link>
          <CardTitle className="text-2xl">Forgot Password</CardTitle>
          <CardDescription>
            {step === "phone" && "Enter your registered phone number to receive an OTP"}
            {step === "otp" && "Enter the OTP sent to your phone"}
            {step === "reset" && "Set your new password"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          {step === "phone" && (
            <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 9876543210" required />
              </div>
              <Button type="submit" className="bg-gradient-primary text-primary-foreground hover:opacity-90">Send OTP</Button>
              <p className="text-center text-sm text-muted-foreground">
                <Link to="/login" className="font-medium text-primary hover:underline">Back to Sign In</Link>
              </p>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">OTP sent for account: <span className="font-medium text-foreground">{foundEmail}</span></p>
              <div className="space-y-2">
                <Label htmlFor="otp">Enter OTP</Label>
                <Input id="otp" type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" maxLength={6} required />
              </div>
              <Button type="submit" className="bg-gradient-primary text-primary-foreground hover:opacity-90">Verify OTP</Button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
              <div className="flex items-center gap-2 rounded-lg bg-success/10 p-3 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" /> OTP verified successfully
              </div>
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Confirm Password</Label>
                <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>
              <Button type="submit" className="bg-gradient-primary text-primary-foreground hover:opacity-90">Reset Password</Button>
              <p className="text-center text-sm text-muted-foreground">
                <Link to="/login" className="font-medium text-primary hover:underline">Back to Sign In</Link>
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
