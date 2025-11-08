"use client"
import { useMutation } from "@tanstack/react-query";
import { FormEvent, useState } from "react";

type RegisterResponse = {
    id: string;
    email: string;
};

interface RegisterError {
    message: string | string[];
    error: string;
    statusCode: number;
};

const validateEmail = (email: string) => {
    return email
        .toLowerCase()
        // thank you Stack Overflow
        .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );
};

const validatePassword = (password: string) => {
    return password
        .match(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-\\[\];'`~+=/]).{8,}$/
        );
}

const validateConfirmPassword = (password: string, confirmPassword: string) => {
    return password === confirmPassword && password.length;
}

const postRegister = async (registerInfo: {}) => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL!}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerInfo),
    });

    if (!response.ok) {
        throw await response.json() as RegisterError;
    }

    return await response.json() as RegisterResponse;
};

const RegisterPage = () => {
    const { mutate, isError, error, isSuccess, data } = useMutation({
        mutationFn: postRegister,
    });

    const [registerInfo, setRegisterInfo] = useState({
        email: "",
        password: "",
        confirmPassword: "",
        rememberPassword: false,
    });

    const [startValidatingEmail, setStartValidatingEmail] = useState(false);
    const [startValidatingPassword, setStartValidatingPassword] = useState(false);
    const [startValidatingConfirmPassword, setStartValidatingConfirmPassword] = useState(false);

    const onRegisterInfoChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        setRegisterInfo(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        mutate(registerInfo);
    }

    const canSubmit = (): Boolean => {
        return (registerInfo.email.length && validateEmail(registerInfo.email) &&
            registerInfo.password.length >= 8 && validatePassword(registerInfo.password) &&
            registerInfo.confirmPassword === registerInfo.password) as Boolean;
    }

    const getErrorMessage = (error: Error) => {
        if (Array.isArray(error.message)) {
            return (
                <div className="flex flex-col mb-5">
                    {error.message.map((m, i) => (
                        <div key={i}
                            className="text-red-500 mx-4 mb-1 font-bold">
                            {m}
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <div className="flex flex-col mb-5 text-red-500 font-bold">{error.message}</div>
        );
    }

    return (
        <div
            className="mx-10 md:mx-50 lg:mx-80 xl:mx-120 h-7/8 md:h-9/10"
            role="main"
            aria-labelledby="register-heading"
        >
            <form
                className="h-full flex flex-col justify-center pb-15 md:pb-20"
                onSubmit={handleSubmit}
                aria-describedby="register-instructions"
                aria-live="polite"
            >
                <h1 id="register-heading" className="text-4xl font-bold text-center mb-2">
                    Register
                </h1>
                <p id="register-instructions" className="sr-only">
                    Fields marked with an asterisk are required.
                </p>

                <div className="flex flex-col mb-3">
                    <label htmlFor="email" className="font-bold ms-4 mb-1">
                        Email <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        className="outline-2 outline-black/50 px-4 py-1 rounded-lg"
                        placeholder="Your Email"
                        value={registerInfo.email}
                        onChange={onRegisterInfoChange}
                        onBlur={() => setStartValidatingEmail(true)}
                        aria-required="true"
                        aria-invalid={startValidatingEmail && !validateEmail(registerInfo.email)}
                        aria-describedby={
                            startValidatingEmail && !validateEmail(registerInfo.email)
                                ? "email-error"
                                : undefined
                        }
                    />
                    {startValidatingEmail && !validateEmail(registerInfo.email) && (
                        <div
                            id="email-error"
                            className="text-red-500 font-bold italic mx-4 mt-2"
                            role="alert"
                        >
                            Invalid Email format
                        </div>
                    )}
                </div>

                <div className="flex flex-col mb-3">
                    <label htmlFor="password" className="font-bold ms-4 mb-1">
                        Password <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        className="outline-2 outline-black/50 px-4 py-1 rounded-lg"
                        placeholder="Your Password"
                        value={registerInfo.password}
                        onChange={onRegisterInfoChange}
                        onBlur={() => setStartValidatingPassword(true)}
                        aria-required="true"
                        aria-invalid={
                            startValidatingPassword && !validatePassword(registerInfo.password)
                        }
                        aria-describedby={
                            startValidatingPassword && !validatePassword(registerInfo.password)
                                ? "password-error"
                                : undefined
                        }
                    />
                    {startValidatingPassword && !validatePassword(registerInfo.password) && (
                        <div
                            id="password-error"
                            className="text-red-500 font-bold italic mx-4 mt-2"
                            role="alert"
                        >
                            Password should have a minimum length of 8, contain both lower and
                            uppercase letters, be alphanumeric, and contain at least one symbol.
                        </div>
                    )}
                </div>

                <div className="flex flex-col mb-3">
                    <label htmlFor="confirmPassword" className="font-bold ms-4 mb-1">
                        Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        className="outline-2 outline-black/50 px-4 py-1 rounded-lg"
                        placeholder="Confirm your Password"
                        value={registerInfo.confirmPassword}
                        onChange={onRegisterInfoChange}
                        onBlur={() => setStartValidatingConfirmPassword(true)}
                        aria-required="true"
                        aria-invalid={
                            startValidatingConfirmPassword &&
                            !validateConfirmPassword(registerInfo.password, registerInfo.confirmPassword)
                        }
                        aria-describedby={
                            startValidatingConfirmPassword &&
                                !validateConfirmPassword(registerInfo.password, registerInfo.confirmPassword)
                                ? "confirmPassword-error"
                                : undefined
                        }
                    />
                    {startValidatingConfirmPassword &&
                        !validateConfirmPassword(registerInfo.password, registerInfo.confirmPassword) && (
                            <div
                                id="confirmPassword-error"
                                className="text-red-500 font-bold italic mx-4 mt-2"
                                role="alert"
                            >
                                Password does not match
                            </div>
                        )}
                </div>

                <div className="flex mb-3">
                    <input
                        type="checkbox"
                        id="rememberPassword"
                        name="rememberPassword"
                        className="hover:cursor-pointer"
                        checked={registerInfo.rememberPassword}
                        onChange={onRegisterInfoChange}
                        aria-checked={registerInfo.rememberPassword}
                    />
                    <label className="ms-2 hover:cursor-pointer" htmlFor="rememberPassword">
                        Remember Password
                    </label>
                </div>

                {isSuccess && (
                    <div
                        className="text-green-500 font-bold mb-5 mx-4"
                        role="status"
                        aria-live="polite"
                    >
                        Registration Success, your account ID is: {data.id}.
                        <br /> Demo only — your ID would not be shown in production.
                    </div>
                )}

                {isError && (
                    <div role="alert" aria-live="assertive">
                        {getErrorMessage(error)}
                    </div>
                )}

                <button
                    className="bg-blue-500 text-white font-bold px-1 py-2 rounded-xl 
                        hover:cursor-pointer hover:opacity-80 transition-opacity duration-150 ease-in
                        disabled:opacity-30 disabled:hover:cursor-not-allowed"
                    disabled={!canSubmit()}
                    aria-disabled={!canSubmit()}
                >
                    Submit
                </button>
            </form>
        </div>

    );
};

export default RegisterPage;