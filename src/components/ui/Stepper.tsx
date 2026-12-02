interface StepperProps {
  steps: string[];
  currentStep: number;
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <nav aria-label="Booking progress">
      <ol className="stepper">
        {steps.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isDone = stepNumber < currentStep;
          const cls = isActive
            ? 'step-item active'
            : isDone
            ? 'step-item done'
            : 'step-item';

          return (
            <li
              key={label}
              className={cls}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="step-circle" aria-hidden="true">
                {isDone ? '✓' : stepNumber}
              </span>
              <span>
                <span className="sr-only">Step {stepNumber}: </span>
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
