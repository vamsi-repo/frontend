import React from 'react'
import { CheckIcon } from '@heroicons/react/24/solid'

interface Step {
  id: number
  title: string
  description: string
  icon: React.ElementType
}

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
  onStepClick?: (step: number) => void
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  onStepClick
}) => {
  return (
    <nav aria-label="Progress">
      <ol className="border border-gray-300 rounded-md divide-y divide-gray-300 md:flex md:divide-y-0">
        {steps.map((step, stepIdx) => (
          <li key={step.id} className="relative md:flex-1 md:flex">
            <div
              className={`group flex items-center w-full ${
                onStepClick && stepIdx < currentStep - 1 
                  ? 'cursor-pointer' 
                  : ''
              }`}
              onClick={() => onStepClick && stepIdx < currentStep - 1 && onStepClick(step.id)}
            >
              <div className="px-6 py-4 flex items-center text-sm font-medium">
                <div
                  className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full ${
                    stepIdx < currentStep - 1
                      ? 'bg-primary-600'
                      : stepIdx === currentStep - 1
                      ? 'bg-primary-600'
                      : 'bg-gray-300'
                  }`}
                >
                  {stepIdx < currentStep - 1 ? (
                    <CheckIcon className="w-6 h-6 text-white" />
                  ) : (
                    <step.icon
                      className={`w-6 h-6 ${
                        stepIdx === currentStep - 1
                          ? 'text-white'
                          : 'text-gray-500'
                      }`}
                    />
                  )}
                </div>
                <div className="ml-4 min-w-0">
                  <div
                    className={`text-sm font-medium ${
                      stepIdx < currentStep - 1
                        ? 'text-primary-600'
                        : stepIdx === currentStep - 1
                        ? 'text-primary-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-sm text-gray-500">
                    {step.description}
                  </div>
                </div>
              </div>

              {stepIdx !== steps.length - 1 ? (
                <>
                  {/* Arrow separator for lg screens and up */}
                  <div className="hidden md:block absolute top-0 right-0 h-full w-5" aria-hidden="true">
                    <svg
                      className="h-full w-full text-gray-300"
                      viewBox="0 0 22 80"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="m0 72 8 8 8-8V8l-8-8-8 8v64z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                </>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default StepIndicator
