import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { applyFieldErrors } from '@/core/api/errors';
import { enumOptions, METAL_TYPES, PURITIES, PURITIES_BY_METAL } from '@/core/types/enums';
import { Button, Input, Modal, Select, Textarea } from '@/core/ui';
import { toLocalDateTime } from '@/core/utils/format';
import { useApiMutation } from '@/core/utils/useApiMutation';
import { createMetalRate, metalRateKeys } from '../api';

/**
 * Form values are what the inputs hold (strings); the zod schema converts and validates them.
 * Rules mirror the backend: positive rate with max 2 decimals, purity must match the metal,
 * remarks <= 255 chars, effective date optional (empty = now, never in the past).
 */
const schema = z
  .object({
    metalType: z.enum(METAL_TYPES, { error: 'Select a metal' }),
    purity: z.enum(PURITIES, { error: 'Select a purity' }),
    ratePerGram: z.coerce
      .number<string>({ error: 'Enter the rate per gram' })
      .positive('Rate per gram must be greater than zero')
      .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, 'Up to 2 decimals'),
    effectiveFrom: z.string().optional(),
    remarks: z.string().trim().max(255, 'Remarks must not exceed 255 characters').optional(),
  })
  .refine((v) => PURITIES_BY_METAL[v.metalType].includes(v.purity), {
    path: ['purity'],
    message: 'This purity does not match the metal',
  })
  .refine((v) => !v.effectiveFrom || new Date(v.effectiveFrom) >= new Date(Date.now() - 5 * 60_000), {
    path: ['effectiveFrom'],
    message: 'Effective date cannot be in the past',
  });

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export function AddRateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: { metalType: 'GOLD', purity: 'K22', ratePerGram: '', effectiveFrom: '', remarks: '' },
  });

  const metalType = useWatch({ control, name: 'metalType' });
  const purityOptions = enumOptions(metalType ? PURITIES_BY_METAL[metalType] : PURITIES);

  const close = () => {
    reset();
    onClose();
  };

  const addRate = useApiMutation(createMetalRate, {
    successMessage: (rate) => `Rate saved: ${rate.metalType} ${rate.purity}`,
    invalidate: [metalRateKeys.all],
    onSuccess: close,
    // useApiMutation already toasts the server message; this also puts field errors under the inputs.
    // Keys that are not form fields (applyFieldErrors returns false) rely on that toast.
    onError: (error) => applyFieldErrors(error, setError, getValues()),
  });

  const onSubmit = (values: FormOutput) => {
    addRate.mutate({
      metalType: values.metalType,
      purity: values.purity,
      ratePerGram: values.ratePerGram,
      effectiveFrom: toLocalDateTime(values.effectiveFrom),
      remarks: values.remarks || undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add metal rate"
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={addRate.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="add-rate-form" loading={addRate.isPending}>
            Save rate
          </Button>
        </>
      }
    >
      <form id="add-rate-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Metal"
            required
            options={enumOptions(METAL_TYPES)}
            error={errors.metalType?.message}
            {...register('metalType', {
              // Pick the first valid purity when the metal changes.
              onChange: (e) => {
                const purities = PURITIES_BY_METAL[e.target.value as keyof typeof PURITIES_BY_METAL];
                if (purities) setValue('purity', purities[purities.length > 1 ? 1 : 0]);
              },
            })}
          />
          <Select
            label="Purity"
            required
            options={purityOptions}
            error={errors.purity?.message}
            {...register('purity')}
          />
        </div>
        <Input
          label="Rate per gram (₹)"
          required
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="e.g. 7250.00"
          error={errors.ratePerGram?.message}
          {...register('ratePerGram')}
        />
        <Input
          label="Effective from"
          type="datetime-local"
          hint="Leave empty to apply the rate now. A future time schedules the rate."
          error={errors.effectiveFrom?.message}
          {...register('effectiveFrom')}
        />
        <Textarea label="Remarks" maxLength={255} error={errors.remarks?.message} {...register('remarks')} />
      </form>
    </Modal>
  );
}
