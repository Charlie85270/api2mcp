"use client";

import { cn } from "@/lib/utils";
import type { Step } from "@/types";

const steps: { number: Step; label: string }[] = [
  { number: 1, label: "Import Spec" },
  { number: 2, label: "Select Endpoints" },
  { number: 3, label: "Configure" },
  { number: 4, label: "Preview & Download" },
];

interface StepperProps {
  currentStep: Step;
  onStepClick: (step: Step) => void;
  maxReachableStep: Step;
}

export function Stepper({ currentStep, onStepClick, maxReachableStep }: StepperProps) {
  return (
    <nav className="flex items-center justify-center gap-2 py-6">
      {steps.map((step, i) => {
        const isActive = currentStep === step.number;
        const isCompleted = currentStep > step.number;
        const isClickable = step.number <= maxReachableStep;

        return (
          <div key={step.number} className="flex items-center gap-2">
            <button
              onClick={() => isClickable && onStepClick(step.number)}
              disabled={!isClickable}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isActive && "bg-primary text-primary-foreground",
                isCompleted && "bg-primary/10 text-primary hover:bg-primary/20",
                !isActive && !isCompleted && isClickable && "bg-muted text-muted-foreground hover:bg-muted/80",
                !isClickable && "cursor-not-allowed bg-muted/50 text-muted-foreground/50"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                  isActive && "bg-primary-foreground text-primary",
                  isCompleted && "bg-primary text-primary-foreground",
                  !isActive && !isCompleted && "bg-muted-foreground/20 text-muted-foreground"
                )}
              >
                {isCompleted ? "✓" : step.number}
              </span>
              <span className="hidden sm:inline">{step.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "h-px w-8 sm:w-12",
                  currentStep > step.number ? "bg-primary" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}
