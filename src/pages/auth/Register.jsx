import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AtSign, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { registerUser, clearError } from '../../features/authSlice';
import AuthShell from '../../components/common/AuthShell';
import { AUTH_CHECKLIST } from '../../components/common/authChecklist';
import InlineLoader from '../../components/common/InlineLoader';

const USERNAME_PATTERN = /^[A-Za-z0-9]{3,20}$/;
const USERNAME_RULE = 'Use 3-20 letters or numbers only';
// The server's only password rule (express-validator and the user model): at least 8
// characters. There is no complexity rule and no maximum.
const PASSWORD_MIN_LENGTH = 8;
const FORM_FIELDS = ['name', 'username', 'email', 'password'];

const schema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  // Must match the server's rule (express-validator isAlphanumeric + length 3-20).
  username: z.string().trim().regex(USERNAME_PATTERN, USERNAME_RULE),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { error, token, user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
  });

  const passwordValue = watch('password', '');

  useEffect(() => {
    if (token) {
      navigate(user?.isVerified ? '/dashboard' : '/verify-email', { replace: true });
    }
  }, [token, user, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onSubmit = async ({ name, username, email, password }) => {
    dispatch(clearError());
    setSubmitting(true);
    try {
      const result = await dispatch(
        registerUser({
          name: name.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          password,
        })
      );

      if (registerUser.rejected.match(result)) {
        const marked = new Set();
        (result.meta.fieldErrors || []).forEach(({ field, message }) => {
          if (!FORM_FIELDS.includes(field) || marked.has(field)) return;
          marked.add(field);
          setError(field, { type: 'server', message }, { shouldFocus: marked.size === 1 });
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      kicker="Create account"
      title="Create your KOLski account"
      description="Sign up, verify your email, request virtual cash and start trading at live prices. No real money involved."
      checklist={AUTH_CHECKLIST}
      formSubtitle="All fields are required."
      footerText="Already have an account?"
      footerLinkTo="/login"
      footerLinkLabel="Sign in"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="auth-form-stack">
        <div className="mb-3">
          <label className="form-label">Full name</label>
          <div className={`auth-input-wrap ${errors.name ? 'has-error' : ''}`}>
            <User size={18} className="auth-input-icon" />
            <input
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              placeholder="John Doe"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
          </div>
          {errors.name && <p className="error-text">{errors.name.message}</p>}
        </div>

        <div className="mb-3">
          <label className="form-label">Username</label>
          <div className={`auth-input-wrap ${errors.username ? 'has-error' : ''}`}>
            <AtSign size={18} className="auth-input-icon" />
            <input
              type="text"
              className={`form-control ${errors.username ? 'is-invalid' : ''}`}
              placeholder="johndoe"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              {...register('username')}
            />
          </div>
          {!errors.username ? (
            <p className="auth-helper-text">{USERNAME_RULE}.</p>
          ) : null}
          {errors.username && <p className="error-text">{errors.username.message}</p>}
        </div>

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

        <div className="mb-3">
          <label className="form-label">Password</label>
          <div className={`auth-input-wrap ${errors.password ? 'has-error' : ''}`}>
            <Lock size={18} className="auth-input-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              placeholder="••••••••"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
            <button
              type="button"
              className="auth-visibility-btn"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="error-text">{errors.password.message}</p>}
          <div className="auth-password-hint">
            <span className={passwordValue.length >= PASSWORD_MIN_LENGTH ? 'is-met' : ''}>
              At least {PASSWORD_MIN_LENGTH} characters
            </span>
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label">Confirm password</label>
          <div className={`auth-input-wrap ${errors.confirmPassword ? 'has-error' : ''}`}>
            <Lock size={18} className="auth-input-icon" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
              placeholder="••••••••"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register('confirmPassword')}
            />
            <button
              type="button"
              className="auth-visibility-btn"
              onClick={() => setShowConfirmPassword((value) => !value)}
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && <p className="error-text">{errors.confirmPassword.message}</p>}
        </div>

        <button
          type="submit"
          className="btn btn-primary w-100 py-2 premium-auth-btn"
          disabled={submitting}
        >
          {submitting ? <InlineLoader label="Creating account..." /> : 'Create Account'}
        </button>
      </form>
    </AuthShell>
  );
} 