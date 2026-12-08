import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { clearError, requestPasswordResetOtp } from '../../features/authSlice';
import AuthShell from '../../components/common/AuthShell';
import InlineLoader from '../../components/common/InlineLoader';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email'),
});

const forgotSteps = [
  'We email you a 6-digit code',
  'Enter it on the next page',
  'Choose a new password',
];

export default function ForgotPassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { error, token } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
  });

  useEffect(() => {
    if (token) navigate('/dashboard', { replace: true });
  }, [token, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onSubmit = async ({ email }) => {
    dispatch(clearError());
    const normalizedEmail = email.trim().toLowerCase();
    setSubmitting(true);
    try {
      const payload = await dispatch(
        requestPasswordResetOtp({ email: normalizedEmail })
      ).unwrap();

      toast.success(payload?.message || 'Reset code sent. Check your email.');
      navigate('/reset-password', { state: { email: normalizedEmail } });
    } catch {
      // handled via slice error state and toast
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      kicker="Recover access"
      title="Forgot your password?"
      description="Enter the email you signed up with and we will send you a code to reset your password."
      checklist={forgotSteps}
      formSubtitle="We will email you a reset code."
      footerText="Remembered your password?"
      footerLinkTo="/login"
      footerLinkLabel="Log in"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="auth-form-stack">
        <div className="mb-3">
          <label className="form-label">Email address</label>
          <div className={`auth-input-wrap ${errors.email ? 'has-error' : ''}`}>
            <Mail size={18} className="auth-input-icon" />
            <input
              type="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
          </div>
          {errors.email && <p className="error-text">{errors.email.message}</p>}
        </div>

        <button
          type="submit"
          className="btn btn-primary w-100 py-2 premium-auth-btn"
          disabled={submitting}
        >
          {submitting ? <InlineLoader label="Sending code..." /> : 'Send reset code'}
        </button>

        <p className="auth-inline-note">
          Already have a code?{' '}
          <Link to="/reset-password" className="auth-inline-link">
            Go to reset page
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
