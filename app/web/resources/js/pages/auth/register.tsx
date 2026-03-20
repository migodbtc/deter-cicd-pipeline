import { Form, Head } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    BadgeCheck,
    CheckCircle2,
    LockKeyhole,
    Mail,
    Shield,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';
import { store } from '@/routes/register';

export default function Register() {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [feedback, setFeedback] = useState<{
        type: 'error' | 'success';
        message: string;
    } | null>(null);

    return (
        <AuthLayout
            title="Create an account"
            description="Set up your account in three quick steps"
        >
            <Head title="Register" />
            <Form
                action={store()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-6"
                onError={(formErrors) => {
                    if (formErrors.name || formErrors.email) {
                        setStep(1);
                    } else if (
                        formErrors.password ||
                        formErrors.password_confirmation
                    ) {
                        setStep(2);
                    } else {
                        setStep(3);
                    }

                    setFeedback({
                        type: 'error',
                        message: 'Registration failed. Please review the highlighted fields.',
                    });
                }}
                onSuccess={() => {
                    setFeedback({
                        type: 'success',
                        message: 'Account created successfully. Redirecting...',
                    });
                }}
            >
                {({ processing, errors }) => (
                    <>
                        {feedback && (
                            <div
                                className={`rounded-lg border px-3 py-2 text-sm ${
                                    feedback.type === 'error'
                                        ? 'border-[#BF1D1D]/45 bg-[#692121]/35 text-[#FFF4D7]'
                                        : 'border-[#F5BB78]/45 bg-[#684006]/30 text-[#FFF4D7]'
                                }`}
                            >
                                <span className="inline-flex items-center gap-2">
                                    {feedback.type === 'error' ? (
                                        <AlertTriangle
                                            className="h-4 w-4 text-[#F5BB78]"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <CheckCircle2
                                            className="h-4 w-4 text-[#F5BB78]"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {feedback.message}
                                </span>
                            </div>
                        )}

                        <div className="text-xs text-[#E4BEB9]">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <BadgeCheck
                                        className="h-4 w-4 text-[#F5BB78]"
                                        aria-hidden="true"
                                    />
                                    <span className="uppercase tracking-[0.12em]">
                                        Step {step} of 3
                                    </span>
                                </div>
                                <span>
                                    {step === 1
                                        ? 'Identity'
                                        : step === 2
                                          ? 'Credentials'
                                          : 'Compliance'}
                                </span>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded bg-[#353436]/80">
                                <div
                                    className="h-full rounded bg-[#F5BB78] transition-all duration-300"
                                    style={{ width: `${(step / 3) * 100}%` }}
                                />
                            </div>
                        </div>

                        <div className="grid gap-6">
                            <div className={step === 1 ? 'grid gap-6' : 'hidden'}>
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="name"
                                        className="inline-flex items-center gap-2"
                                    >
                                        <UserRound
                                            className="h-4 w-4 text-[#F5BB78]"
                                            aria-hidden="true"
                                        />
                                        Name
                                    </Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="name"
                                        name="name"
                                        placeholder="Full name"
                                    />
                                    <InputError message={errors.name} className="mt-2" />
                                </div>

                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="email"
                                        className="inline-flex items-center gap-2"
                                    >
                                        <Mail
                                            className="h-4 w-4 text-[#F5BB78]"
                                            aria-hidden="true"
                                        />
                                        Email address
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        required
                                        tabIndex={2}
                                        autoComplete="email"
                                        name="email"
                                        placeholder="email@example.com"
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <Button
                                    type="button"
                                    className="mt-2 w-full"
                                    tabIndex={3}
                                    onClick={() => {
                                        setFeedback(null);
                                        setStep(2);
                                    }}
                                >
                                    Continue to credentials
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className={step === 2 ? 'grid gap-6' : 'hidden'}>
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="password"
                                        className="inline-flex items-center gap-2"
                                    >
                                        <LockKeyhole
                                            className="h-4 w-4 text-[#F5BB78]"
                                            aria-hidden="true"
                                        />
                                        Password
                                    </Label>
                                    <PasswordInput
                                        id="password"
                                        required
                                        tabIndex={4}
                                        autoComplete="new-password"
                                        name="password"
                                        placeholder="Password"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="password_confirmation"
                                        className="inline-flex items-center gap-2"
                                    >
                                        <Shield
                                            className="h-4 w-4 text-[#F5BB78]"
                                            aria-hidden="true"
                                        />
                                        Confirm password
                                    </Label>
                                    <PasswordInput
                                        id="password_confirmation"
                                        required
                                        tabIndex={5}
                                        autoComplete="new-password"
                                        name="password_confirmation"
                                        placeholder="Confirm password"
                                    />
                                    <InputError message={errors.password_confirmation} />
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="mt-1 w-full border-[#E4BEB9]/40 bg-transparent text-[#F5BB78] hover:bg-[#F5BB78]/10 hover:text-[#FFF4D7]"
                                        tabIndex={6}
                                        onClick={() => {
                                            setFeedback(null);
                                            setStep(1);
                                        }}
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back
                                    </Button>

                                    <Button
                                        type="button"
                                        className="mt-1 w-full"
                                        tabIndex={7}
                                        onClick={() => {
                                            setFeedback(null);
                                            setStep(3);
                                        }}
                                    >
                                        Tickboxes
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className={step === 3 ? 'grid gap-6' : 'hidden'}>
                                <div className="space-y-3">
                                    <p className="text-xs uppercase tracking-[0.12em] text-[#E4BEB9]">
                                        Compliance and Security
                                    </p>
                                    <div className="flex items-start space-x-3">
                                        <Checkbox
                                            id="terms"
                                            name="terms"
                                            required
                                            className="mt-0.5 border-[#F5BB78]/60 bg-[#1F1F22]/45 data-[state=checked]:border-[#F5BB78] data-[state=checked]:bg-transparent data-[state=checked]:text-[#F5BB78]"
                                            tabIndex={8}
                                        />
                                        <Label
                                            htmlFor="terms"
                                            className="text-sm leading-6 text-[#E4BEB9]"
                                        >
                                            I agree to the Terms and Conditions.
                                        </Label>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <Checkbox
                                            id="privacy"
                                            name="privacy"
                                            required
                                            className="mt-0.5 border-[#F5BB78]/60 bg-[#1F1F22]/45 data-[state=checked]:border-[#F5BB78] data-[state=checked]:bg-transparent data-[state=checked]:text-[#F5BB78]"
                                            tabIndex={9}
                                        />
                                        <Label
                                            htmlFor="privacy"
                                            className="text-sm leading-6 text-[#E4BEB9]"
                                        >
                                            I acknowledge the Privacy Policy and data processing terms.
                                        </Label>
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="mt-1 w-full border-[#E4BEB9]/40 bg-transparent text-[#F5BB78] hover:bg-[#F5BB78]/10 hover:text-[#FFF4D7]"
                                        tabIndex={10}
                                        onClick={() => {
                                            setFeedback(null);
                                            setStep(2);
                                        }}
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back
                                    </Button>

                                    <Button
                                        type="submit"
                                        className="mt-1 w-full"
                                        tabIndex={11}
                                        data-test="register-user-button"
                                    >
                                        {processing && <Spinner />}
                                        Create account
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="text-center text-sm text-muted-foreground">
                            Already have an account?{' '}
                            <TextLink href={login()} tabIndex={12}>
                                Log in
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
