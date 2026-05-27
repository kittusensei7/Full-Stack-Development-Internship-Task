"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { RegisterSchema, RegisterInput } from "@/lib/validators";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Mail, Lock, User, AlertCircle, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    setErrorMsg("");
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || "Something went wrong. Please try again.");
      }

      toast.success("Account created successfully! Logging you in...");

      // Automatically sign in the user after successful registration
      const loginResult = await signIn("credentials", {
        redirect: false,
        email: data.email,
        password: data.password,
      });

      if (loginResult?.error) {
        router.push("/login");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to register.");
      toast.error(err.message || "Failed to register.");
    }
  };

  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl: "/" });
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-grow flex flex-col justify-center items-center">
      {/* Background blurs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-secondary/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md">
        <div className="text-center mb-8 space-y-2">
          <h1 className="text-3xl font-heading font-extrabold text-foreground">
            Create an Account
          </h1>
          <p className="text-sm text-muted-foreground">
            Join the She Can Connect Portal today.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <GlassCard className="bg-card/45 p-8 border-primary/10 shadow-xl" hoverEffect={false}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* 1. Name */}
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-semibold text-foreground/90 flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                <span>Full Name</span>
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter your name"
                className={`w-full px-4 py-3 rounded-xl border bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                  errors.name ? "border-destructive focus:ring-destructive/30" : "border-primary/15"
                }`}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* 2. Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-semibold text-foreground/90 flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <span>Email Address</span>
              </label>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                className={`w-full px-4 py-3 rounded-xl border bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                  errors.email ? "border-destructive focus:ring-destructive/30" : "border-primary/15"
                }`}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* 3. Password */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-semibold text-foreground/90 flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <span>Password</span>
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className={`w-full px-4 py-3 rounded-xl border bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                  errors.password ? "border-destructive focus:ring-destructive/30" : "border-primary/15"
                }`}
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-base gap-2 mt-2"
              isLoading={isSubmitting}
            >
              Sign Up
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          {/* Social Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-primary/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          {/* Google Login Option */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full h-12 flex items-center justify-center gap-3 px-4 py-2 border border-primary/10 rounded-xl bg-background hover:bg-primary/5 transition-all text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M5.266 9.765A7.077 7.077 0 0112 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745 1.055 14.99 0 12 0 7.354 0 3.373 2.69 1.418 6.618l3.848 3.147z"
              />
              <path
                fill="#4285F4"
                d="M16.04 15.34a7.07 7.07 0 01-4.04 1.25 7.077 7.077 0 01-6.734-4.856l-3.848 3.147C3.373 21.31 7.354 24 12 24c3.082 0 5.927-1.01 8.163-2.782l-4.123-5.878z"
              />
              <path
                fill="#34A853"
                d="M12 24c4.646 0 8.627-2.69 10.582-6.618l-3.848-3.147A7.077 7.077 0 0112 19.091c-1.69 0-3.218-.6-4.418-1.582l-3.51 3.51C6.255 22.945 9.01 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M23.582 6.618C21.627 2.69 17.646 0 13 0c-3.082 0-5.927 1.01-8.163 2.782l4.123 5.878A7.07 7.07 0 0113 7.41c1.5 0 2.85.47 3.96 1.265l3.51-3.51C21.36 4.31 22.615 5.39 23.582 6.618z"
              />
            </svg>
            <span>Register with Google</span>
          </button>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Log In
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
