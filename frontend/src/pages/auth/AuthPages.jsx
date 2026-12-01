import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Code2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../services/marketplaceApi';
import { Button, Card, Input, Select } from '../../components/ui/primitives';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid email is required'),
    mobile: z.string().min(8, 'Valid mobile number is required'),
    collegeName: z.string().min(2, 'College name is required'),
    course: z.string().min(2, 'Course is required'),
    academicYear: z.string().min(1, 'Academic year is required'),
    password: z
      .string()
      .min(8, 'Min 8 characters')
      .regex(/[A-Z]/, 'Include 1 uppercase letter')
      .regex(/[0-9]/, 'Include 1 number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function AuthWrapper({ title, subtitle, children }) {
  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[#F8FAFC]">
      <Card className="w-full max-w-md p-7 sm:p-8 shadow-elevated">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="h-9 w-9 rounded-xl bg-[#14213D] text-white flex items-center justify-center">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#14213D]">{title}</h1>
            <p className="text-xs text-[#64748B]">{subtitle}</p>
          </div>
        </div>
        {children}
      </Card>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    setBusy(true);
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.fullName}`);
      navigate(user.roleType === 'ADMIN' ? '/admin' : '/student');
    } catch (err) {
      toast.error('Login failed', err.response?.data?.message || 'Invalid credentials');
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (email, password) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <AuthWrapper title="Sign In" subtitle="Access your TechX ProjectHub Student or Admin Portal">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Email Address" type="email" placeholder="you@college.edu.in" error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />

        <div className="flex items-center justify-end">
          <Link to="/forgot-password" className="text-xs font-semibold text-[#2563EB] hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" className="w-full" disabled={busy}>
          {busy ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      <div className="mt-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2">
        <p className="text-[11px] font-bold uppercase text-[#64748B]">Seeded Demo Accounts</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fillDemo('aarav.patel@student.edu.in', 'Student@123456')}
          >
            Fill Demo Student
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fillDemo('admin@techxprojecthub.in', 'Admin@123456')}
          >
            Fill Demo Super Admin
          </Button>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-[#64748B]">
        New to TechX ProjectHub?{' '}
        <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
          Create Student Account
        </Link>
      </p>
    </AuthWrapper>
  );
}

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { course: 'B.Tech / BE Computer Engineering', academicYear: 'Final Year' },
  });

  const onSubmit = async (values) => {
    setBusy(true);
    try {
      await registerUser(values);
      toast.success('Account created!', 'Welcome to TechX ProjectHub.');
      navigate('/student');
    } catch (err) {
      toast.error('Registration failed', err.response?.data?.message || 'Check your input fields');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10 bg-[#F8FAFC]">
      <Card className="w-full max-w-xl p-7 sm:p-8 shadow-elevated">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-[#14213D]">Create Student Account</h1>
          <p className="text-xs text-[#64748B] mt-1">Register to purchase software projects, download deliverables, and book consultations.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Email Address" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Mobile Number" placeholder="+91 98790 12345" error={errors.mobile?.message} {...register('mobile')} />
            <Input label="College Name" placeholder="e.g. LD College of Engineering" error={errors.collegeName?.message} {...register('collegeName')} />
            <Select label="Course" error={errors.course?.message} {...register('course')}>
              <option value="BCA">BCA</option>
              <option value="MCA">MCA</option>
              <option value="B.Tech / BE Computer Engineering">B.Tech / BE Computer Engineering</option>
              <option value="Diploma Computer Engineering">Diploma Computer Engineering</option>
              <option value="B.Sc IT">B.Sc IT</option>
              <option value="Other">Other College Course</option>
            </Select>
            <Select label="Academic Year" error={errors.academicYear?.message} {...register('academicYear')}>
              <option value="First Year">First Year</option>
              <option value="Second Year">Second Year</option>
              <option value="Third Year">Third Year</option>
              <option value="Final Year">Final Year</option>
            </Select>
            <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />
            <Input label="Confirm Password" type="password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          </div>
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>
            {busy ? 'Creating Account...' : 'Create Student Account'}
          </Button>
        </form>
        <p className="mt-5 text-center text-xs text-[#64748B]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}

export function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await authApi.forgotPassword(email);
      toast.success('Reset link sent', res.message);
      if (res.data?.resetPreviewUrl) setPreviewUrl(res.data.resetPreviewUrl);
    } catch (err) {
      toast.error('Request failed', err.response?.data?.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthWrapper title="Forgot Password" subtitle="We'll send you a secure reset link">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Registered Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" variant="primary" className="w-full" disabled={busy}>
          {busy ? 'Sending...' : 'Send Reset Link'}
        </Button>
      </form>
      {previewUrl && (
        <div className="mt-4 rounded-xl bg-[#EFF6FF] p-3 text-xs text-[#1E3A8A] break-all">
          Dev preview link: <a href={previewUrl} className="underline font-semibold">{previewUrl}</a>
        </div>
      )}
    </AuthWrapper>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const toast = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authApi.resetPassword({ token, password, confirmPassword });
      toast.success('Password updated!', 'Please sign in with your new password.');
      navigate('/login');
    } catch (err) {
      toast.error('Reset failed', err.response?.data?.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthWrapper title="Reset Password" subtitle="Choose a strong new password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="New Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Input label="Confirm Password" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        <Button type="submit" variant="primary" className="w-full" disabled={busy}>
          {busy ? 'Updating...' : 'Reset Password'}
        </Button>
      </form>
    </AuthWrapper>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    if (!token) {
      setStatus('missing');
      return;
    }
    authApi
      .verifyEmail(token)
      .then(() => setStatus('verified'))
      .catch(() => setStatus('failed'));
  }, [token]);

  return (
    <AuthWrapper title="Email Verification" subtitle="Verifying your student email address">
      {status === 'verifying' && <p className="text-sm text-[#64748B]">Verifying token...</p>}
      {status === 'verified' && (
        <div className="text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-[#16A34A] mx-auto" />
          <p className="text-sm font-semibold text-[#0F172A]">Your email has been verified!</p>
          <Link to="/login"><Button variant="primary" className="w-full">Continue to Login</Button></Link>
        </div>
      )}
      {(status === 'failed' || status === 'missing') && (
        <p className="text-sm text-[#DC2626]">Invalid or expired verification link.</p>
      )}
    </AuthWrapper>
  );
}
