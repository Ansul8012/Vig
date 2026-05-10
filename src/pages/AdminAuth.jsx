import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, QrCode, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import QRScanner from '@/components/QRScanner';
import useAuthStore from '@/store/authStore';
import { toast } from 'sonner';
import { z } from 'zod';

const adminSignupSchema = z.object({
  staffId: z.string().min(3, 'Min 3 characters'),
  fullName: z.string().min(2, 'Min 2 characters').regex(/^[a-zA-Z\s.]+$/, 'Letters only'),
  department: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
});

const AdminAuth = () => {
  const navigate = useNavigate();
  const { adminSignup, adminLogin } = useAuthStore();

  const [showLoginQR, setShowLoginQR] = useState(false);

  // POST /api/auth/admin/login { qrId }
  const handleLoginQR = async (qrId) => {
    setShowLoginQR(false);
    const result = await adminLogin({ qrId });
    if (result.success) { toast.success('Welcome back, Admin!'); navigate('/admin'); }
    else toast.error(result.error || 'Login failed');
  };

  const [signupStep, setSignupStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ staffId: '', fullName: '', department: '', email: '' });
  const [signupQrId, setSignupQrId] = useState('');
  const [showSignupQR, setShowSignupQR] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validateSignup = () => {
    const result = adminSignupSchema.safeParse(form);
    if (!result.success) {
      const f = {};
      result.error.errors.forEach((err) => { f[err.path[0]] = err.message; });
      setErrors(f);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSignupSubmit = (e) => { e.preventDefault(); if (validateSignup()) setSignupStep(2); };

  const finalizeSignup = async (qrId) => {
    const result = await adminSignup({ ...form, qrId });
    if (result.success) { toast.success('Admin account created!'); navigate('/admin'); }
    else { toast.error(result.error || 'Signup failed'); setSignupStep(1); }
  };

  const handleSignupQR = (qrId) => {
    setShowSignupQR(false);
    setSignupQrId(qrId);
    toast.success('QR captured. Confirm to create your account.');
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 pt-20">
      <div className="pointer-events-none absolute left-1/3 top-1/4 h-80 w-80 rounded-full bg-purple-500/5 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/3 h-80 w-80 rounded-full bg-primary/5 blur-[100px]" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10">
            <Shield className="h-7 w-7 text-purple-400" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Admin Portal</h1>
          <p className="text-sm text-muted-foreground">Sign in or sign up using your admin ID card QR</p>
        </div>

        <div className="glass-card p-6">
          <Tabs defaultValue="login">
            <TabsList className="mb-4 grid w-full grid-cols-2 bg-muted/50">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup" onClick={() => { setSignupStep(1); setSignupQrId(''); }}>Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <div className="space-y-4 py-2 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10">
                  <QrCode className="h-8 w-8 text-purple-400" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Scan your admin ID card QR to log in. No password required.
                </p>
                <Button onClick={() => setShowLoginQR(true)} className="w-full bg-primary text-primary-foreground">
                  <QrCode className="mr-2 h-4 w-4" /> Scan ID Card QR & Login
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="signup">
              <AnimatePresence mode="wait">
                {signupStep === 1 ? (
                  <motion.form key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleSignupSubmit} className="space-y-3">
                    {[
                      { name: 'staffId', label: 'Staff ID', placeholder: 'e.g., ADM2024001' },
                      { name: 'fullName', label: 'Full Name', placeholder: 'Dr. Jane Smith' },
                      { name: 'department', label: 'Department', placeholder: 'Library Sciences' },
                      { name: 'email', label: 'Email', placeholder: 'admin@geu.ac.in', type: 'email' },
                    ].map((field) => (
                      <div key={field.name}>
                        <Label className="text-sm text-muted-foreground">{field.label}</Label>
                        <Input name={field.name} type={field.type || 'text'} value={form[field.name]} onChange={handleChange} placeholder={field.placeholder} className="mt-1 bg-muted/30 border-border/50" />
                        {errors[field.name] && <p className="mt-1 text-xs text-destructive">{errors[field.name]}</p>}
                      </div>
                    ))}
                    <Button type="submit" className="w-full bg-primary text-primary-foreground">
                      Next: Scan ID Card <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.form>
                ) : (
                  <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="py-4 text-center">
                    <Button variant="ghost" onClick={() => setSignupStep(1)} className="mb-2 text-sm text-muted-foreground">
                      <ArrowLeft className="mr-1 h-4 w-4" /> Back to form
                    </Button>
                    <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10">
                      <QrCode className="h-8 w-8 text-purple-400" />
                    </div>
                    {signupQrId ? (
                      <>
                        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs text-success">
                          <CheckCircle2 className="h-3.5 w-3.5" /> QR captured
                        </div>
                        <p className="mb-1 text-sm text-muted-foreground">QR ID</p>
                        <p className="mb-4 break-all rounded-lg bg-muted/40 p-2 text-xs text-foreground">{signupQrId}</p>
                        <div className="flex flex-col gap-2">
                          <Button onClick={() => finalizeSignup(signupQrId)} className="bg-primary text-primary-foreground">
                            Create Admin Account
                          </Button>
                          <Button variant="ghost" onClick={() => { setSignupQrId(''); setShowSignupQR(true); }}>
                            Re-scan QR
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="mb-4 text-sm text-muted-foreground">Scan your admin ID card QR to register.</p>
                        <Button onClick={() => setShowSignupQR(true)} className="bg-primary text-primary-foreground">
                          <QrCode className="mr-2 h-4 w-4" /> Open QR Scanner
                        </Button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </TabsContent>
          </Tabs>
        </div>
      </motion.div>

      <AnimatePresence>
        {showLoginQR && (
          <QRScanner onScan={handleLoginQR} onClose={() => setShowLoginQR(false)} title="Admin Login" description="Scan the QR on your admin ID card" />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSignupQR && (
          <QRScanner onScan={handleSignupQR} onClose={() => setShowSignupQR(false)} title="Register Admin ID Card" description="Scan the QR printed on your admin ID" />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminAuth;
