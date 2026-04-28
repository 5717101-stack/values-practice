import { useI18n } from '../i18n/context';
import { useValuesStore } from '../store/useValuesStore';
import { ReflectionQuestion } from '../components/ReflectionQuestion';
import { StepNavigation } from '../components/StepNavigation';
import { ValuesReference } from '../components/ValuesReference';

interface ReflectionStepProps {
  stepKey: 'experience' | 'valuesInAction' | 'decisionMaking' | 'translateToAction' | 'closing';
}

export function ReflectionStep({ stepKey }: ReflectionStepProps) {
  const { t } = useI18n();
  const { reflections, setReflection } = useValuesStore();

  const config = t.steps[stepKey];
  const answers = reflections[stepKey] || {};

  const allAnswered = config.questions.every((_, i) => answers[i]?.trim());

  return (
    <div className="step-transition mx-auto max-w-xl">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-warm-600">{config.title}</h2>
      </div>

      <ValuesReference />

      <div className="space-y-4">
        {config.questions.map((question, index) => (
          <ReflectionQuestion
            key={`${stepKey}-${index}`}
            question={question}
            value={answers[index] || ''}
            onChange={(text) => setReflection(stepKey, index, text)}
            index={index}
          />
        ))}
      </div>

      <StepNavigation canProceed={allAnswered} />
    </div>
  );
}
