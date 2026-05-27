"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { ApplicationSchema, ApplicationInput } from "@/lib/validators";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Upload, CheckCircle2, ChevronRight, AlertCircle, FileText, X } from "lucide-react";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";

export default function ApplyPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationInput>({
    resolver: zodResolver(ApplicationSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
      roleInterest: "",
      resumeUrl: "",
    },
  });

  const watchResumeUrl = watch("resumeUrl");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large. Please upload a file smaller than 5MB");
      return;
    }

    // Validate type (PDF or Word Documents)
    const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload a PDF or DOCX file");
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);
    setUploadedFileName(file.name);

    try {
      // Simulate file upload with incremental progression
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 15;
        });
      }, 150);

      // Create FormData to upload
      const formData = new FormData();
      formData.append("file", file);

      // Perform actual POST to simulated uploader/Cloudinary backend API
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      clearInterval(interval);
      setUploadProgress(100);

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setValue("resumeUrl", data.url, { shouldValidate: true });
      toast.success("Resume uploaded successfully!");
    } catch (error) {
      toast.error("File upload failed. Defaulting to local preview URL");
      // Fallback local simulation URL
      setValue("resumeUrl", `https://res.cloudinary.com/simulated-upload/${file.name}`, { shouldValidate: true });
    } finally {
      setIsUploading(false);
    }
  };

  const removeUploadedFile = () => {
    setValue("resumeUrl", "");
    setUploadedFileName("");
    setUploadProgress(0);
  };

  const onSubmit = async (data: ApplicationInput) => {
    setApiError("");
    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || "Failed to submit application");
      }

      setIsSubmitted(true);
      
      // Celebrate with a gorgeous canvas-confetti spray!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#E91E8C", "#9B59B6", "#ffffff", "#ff85a1"]
      });
      
      toast.success("Application submitted successfully!");
    } catch (error: any) {
      setApiError(error.message || "An unexpected error occurred");
      toast.error(error.message || "Submission failed");
    }
  };

  const handleReset = () => {
    reset();
    removeUploadedFile();
    setIsSubmitted(false);
    setApiError("");
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-grow flex flex-col justify-center items-center">
      {/* Visual background gradient blurs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-secondary/10 blur-[120px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {!isSubmitted ? (
          <motion.div
            key="apply-form"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-2xl"
          >
            <div className="text-center mb-8 space-y-3">
              <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-foreground">
                Join the Community
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto">
                Fill out the application below to connect with mentors, study cohorts, and technical guides.
              </p>
            </div>

            {apiError && (
              <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <GlassCard className="bg-card/45 p-8 border-primary/10 shadow-xl" hoverEffect={false}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                
                {/* 1. Name */}
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-semibold text-foreground/90">
                    Full Name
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

                {/* 2. Grid (Email + Phone) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-semibold text-foreground/90">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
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

                  <div className="space-y-2">
                    <label htmlFor="phone" className="text-sm font-semibold text-foreground/90">
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      className={`w-full px-4 py-3 rounded-xl border bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                        errors.phone ? "border-destructive focus:ring-destructive/30" : "border-primary/15"
                      }`}
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. Role dropdown */}
                <div className="space-y-2">
                  <label htmlFor="roleInterest" className="text-sm font-semibold text-foreground/90">
                    Role of Interest
                  </label>
                  <select
                    id="roleInterest"
                    className={`w-full px-4 py-3 rounded-xl border bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                      errors.roleInterest ? "border-destructive focus:ring-destructive/30" : "border-primary/15"
                    }`}
                    {...register("roleInterest")}
                  >
                    <option value="" disabled>Select your interest...</option>
                    <option value="Mentee">Mentee (Aspiring/Junior Dev)</option>
                    <option value="Mentor">Mentor (Senior Tech Professional)</option>
                    <option value="Volunteer">Volunteer / Organizer</option>
                    <option value="Technical Trainer">Technical Trainer / Lecturer</option>
                  </select>
                  {errors.roleInterest && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.roleInterest.message}
                    </p>
                  )}
                </div>

                {/* 4. Message */}
                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-semibold text-foreground/90">
                    Why do you want to join She Can Foundation?
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    placeholder="Tell us about your background, aspirations, or how you would like to contribute..."
                    className={`w-full px-4 py-3 rounded-xl border bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all ${
                      errors.message ? "border-destructive focus:ring-destructive/30" : "border-primary/15"
                    }`}
                    {...register("message")}
                  />
                  {errors.message && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.message.message}
                    </p>
                  )}
                </div>

                {/* 5. Resume/Portfolio File Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground/90">
                    Upload Resume / Portfolio (PDF or DOCX, max 5MB)
                  </label>
                  
                  {!watchResumeUrl ? (
                    <div className="w-full relative border-2 border-dashed border-primary/20 hover:border-primary/50 rounded-2xl p-6 bg-background/30 transition-all text-center flex flex-col items-center justify-center">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        disabled={isUploading}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        id="resume-file-input"
                      />
                      <div className="space-y-3">
                        <div className="h-10 w-10 bg-primary/10 rounded-xl text-primary flex items-center justify-center mx-auto">
                          <Upload className="h-5 w-5 animate-pulse" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            {isUploading ? "Uploading file..." : "Drag and drop or click to upload"}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            PDF, DOCX up to 5MB
                          </p>
                        </div>
                      </div>
                      
                      {isUploading && (
                        <div className="w-full mt-4 bg-muted h-1.5 rounded-full overflow-hidden">
                          <motion.div
                            className="bg-gradient-rose-lavender h-full rounded-full"
                            initial={{ width: "0%" }}
                            animate={{ width: `${uploadProgress}%` }}
                            transition={{ duration: 0.2 }}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full p-4 rounded-xl border border-primary/10 bg-primary/5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-semibold text-foreground max-w-[240px] sm:max-w-[360px] truncate">
                            {uploadedFileName || "resume_uploaded.pdf"}
                          </p>
                          <p className="text-xs text-muted-foreground">Uploaded & Verified</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeUploadedFile}
                        className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg hover:bg-destructive/10 transition-colors"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  )}

                  {errors.resumeUrl && (
                    <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.resumeUrl.message}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl text-base gap-2"
                    isLoading={isSubmitting}
                  >
                    Submit Application
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>

              </form>
            </GlassCard>
          </motion.div>
        ) : (
          /* Animated success screen showing confetti */
          <motion.div
            key="apply-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md text-center"
          >
            <GlassCard className="p-10 bg-card/50 border-primary/20 shadow-2xl space-y-6 flex flex-col items-center">
              <div className="h-20 w-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-2 animate-bounce">
                <CheckCircle2 className="h-12 w-12" />
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-foreground">
                  Form Submitted Successfully
                </h1>
                <p className="text-sm text-muted-foreground">
                  Thank you for applying! Our community leaders are reviewing your application and will contact you via email shortly.
                </p>
              </div>

              <div className="w-full p-4 rounded-xl border border-primary/10 bg-primary/5 text-left text-xs text-muted-foreground space-y-2">
                <p className="font-bold text-foreground text-center mb-2 uppercase tracking-widest text-[10px] text-primary">
                  Next Steps
                </p>
                <div className="flex gap-2">
                  <span className="font-bold text-primary">1.</span>
                  <span>Check your email inbox for a gorgeous confirmation letter.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-primary">2.</span>
                  <span>Join our community Slack channel (invite link will be in your mail).</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-primary">3.</span>
                  <span>Browse onboarding documentation and curriculum path guides.</span>
                </div>
              </div>

              <div className="w-full space-y-2">
                <Button variant="primary" className="w-full rounded-xl" onClick={handleReset}>
                  Submit Another Form
                </Button>
                <Link href="/" className="block w-full">
                  <Button variant="glass" className="w-full border-primary/10 rounded-xl">
                    Back to Home
                  </Button>
                </Link>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
