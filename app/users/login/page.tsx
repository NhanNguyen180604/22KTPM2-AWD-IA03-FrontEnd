"use client"
import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { redirect } from "next/navigation";
import { FormEvent, useState } from "react";

type LoginResponse = {
    id: string;
    access_token: string | undefined;
    message: string;
    errorDetails: string | undefined;
};

const validateEmail = (email: string) => {
    return email
        .toLowerCase()
        // thank you Stack Overflow
        .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );
};

const postLogin = async (loginInfo: {}) => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL!}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginInfo),
    });

    return await response.json() as LoginResponse;
};

const LoginPage = () => {
    const { mutate, isSuccess, data } = useMutation({
        mutationFn: postLogin,
        onSuccess: (response) => {
            localStorage.setItem("access_token", response.access_token ? response.access_token : "");
            localStorage.setItem("user-id", response.access_token ? response.id : "");
            setTimeout(() => redirect('/'), 3000);
        },
    });

    const [loginInfo, setLoginInfo] = useState({
        email: "",
        password: "",
        rememberPassword: false,
    });

    const [startValidatingEmail, setStartValidatingEmail] = useState(false);

    const onLoginInfoChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        setLoginInfo(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        mutate(loginInfo);
    }

    const canSubmit = (): Boolean => {
        return Boolean(loginInfo.email.length && validateEmail(loginInfo.email) && loginInfo.password.length);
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
            className="px-10 md:px-50 lg:px-80 xl:px-120 h-7/8 md:h-9/10"
            role="main"
            aria-labelledby="login-heading"
        >
            <form
                className="h-full flex flex-col justify-center pb-15"
                onSubmit={handleSubmit}
                aria-describedby="login-instructions"
                aria-live="polite"
            >
                <h1 id="login-heading" className="text-4xl font-bold text-center mb-2">
                    Login
                </h1>

                <p id="login-instructions" className="sr-only">
                    Please enter your email and password to log in. Fields are required.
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
                        value={loginInfo.email}
                        onChange={onLoginInfoChange}
                        onBlur={() => setStartValidatingEmail(true)}
                        aria-required="true"
                        aria-invalid={startValidatingEmail && !validateEmail(loginInfo.email)}
                        aria-describedby={
                            startValidatingEmail && !validateEmail(loginInfo.email)
                                ? "email-error"
                                : undefined
                        }
                    />
                    {startValidatingEmail && !validateEmail(loginInfo.email) && (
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
                        value={loginInfo.password}
                        onChange={onLoginInfoChange}
                        aria-required="true"
                        aria-invalid={false}
                    />
                </div>

                <div className="flex mb-3 items-center">
                    <input
                        type="checkbox"
                        id="rememberPassword"
                        name="rememberPassword"
                        className="hover:cursor-pointer"
                        checked={loginInfo.rememberPassword}
                        onChange={onLoginInfoChange}
                        aria-checked={loginInfo.rememberPassword}
                    />
                    <label
                        className="ms-2 hover:cursor-pointer"
                        htmlFor="rememberPassword"
                    >
                        Remember Password
                    </label>
                </div>

                {isSuccess && (
                    <>
                        <div
                            className="text-green-500 font-bold mb-5 mx-4"
                            role="status"
                            aria-live="polite"
                        >
                            Login successfully. Redirecting to Home...
                        </div>

                        <div
                            className="flex justify-center mb-4"
                            aria-live="polite"
                            aria-label={
                                data?.access_token
                                    ? "Login success image"
                                    : "Login failed image"
                            }
                        >
                            {data?.access_token ? (
                                <Image
                                    src="/stand_proud.png"
                                    alt="Stand proud meme image indicating successful login"
                                    width={300}
                                    height={150}
                                    className="w-full h-auto rounded-xl max-w-sm"
                                />
                            ) : (
                                <Image
                                    src="/no_access_token.png"
                                    alt="Error meme image indicating missing access token"
                                    width={150}
                                    height={150}
                                    className="rounded-xl"
                                />
                            )}
                        </div>
                    </>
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

export default LoginPage;